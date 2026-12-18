// Memory Match: rendering and input. All rules live in logic.js (window.MemoryMatch).
{
  const MM = window.MemoryMatch;
  const $ = id => document.getElementById(id);
  const gridEl = $('grid');
  const messageEl = $('message');
  const modeLabelEl = $('mode-label');
  const tallyEl = $('tally');
  const newGameBtn = $('new-game');
  const playAgainBtn = $('play-again');
  const nameInputs = [$('name0'), $('name1')];
  const playerEls = [$('player0'), $('player1')];
  const scoreEls = [$('score0'), $('score1')];
  const pairsEls = [$('pairs0'), $('pairs1')];

  let game = null;
  let tally = MM.createTally();
  let starter = 0;
  let flipBackTimer = null;
  let cardEls = [];

  const selectedDifficulty = () => document.querySelector('input[name=difficulty]:checked').value;
  const name = p => nameInputs[p].value.trim() || `Player ${p + 1}`;
  const describe = d => `${MM.DIFFICULTIES[d].label} (${MM.cardCount(d)} cards)`;

  function buildBoard() {
    const { cols, rows } = MM.DIFFICULTIES[game.difficulty];
    gridEl.style.setProperty('--cols', cols);
    gridEl.style.setProperty('--rows', rows);
    gridEl.innerHTML = game.cards.map((card, i) =>
      `<button type="button" class="card" data-index="${i}">` +
      `<span class="inner" aria-hidden="true"><span class="face back"></span><span class="face front">${card.face}</span></span>` +
      `</button>`).join('');
    cardEls = Array.from(gridEl.children);
  }

  function renderCards() {
    game.cards.forEach((card, i) => {
      const el = cardEls[i];
      el.classList.toggle('up', card.state !== 'down');
      el.classList.toggle('matched', card.state === 'matched');
      el.classList.toggle('by0', card.matchedBy === 0);
      el.classList.toggle('by1', card.matchedBy === 1);
      let label = `Card ${i + 1}, face down`;
      if (card.state === 'up') label = `Card ${i + 1}, ${card.face}, face up`;
      if (card.state === 'matched') label = `Card ${i + 1}, ${card.face}, matched by ${name(card.matchedBy)}`;
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-disabled', String(card.state !== 'down' || game.status !== 'playing'));
    });
    gridEl.classList.toggle('busy', game.status === 'mismatch');
  }

  function renderPlayers() {
    for (let p = 0; p < MM.PLAYERS; p++) {
      const active = game.status !== 'over' && game.current === p;
      playerEls[p].classList.toggle('active', active);
      playerEls[p].classList.toggle('winner', game.status === 'over' && game.winner === p);
      scoreEls[p].textContent = game.scores[p];
      pairsEls[p].textContent = game.scores[p] === 1 ? 'pair' : 'pairs';
    }
    tallyEl.innerHTML = `Wins this visit: <b class="t0"></b> ${tally.wins[0]} · Draws ${tally.draws} · <b class="t1"></b> ${tally.wins[1]}`;
    tallyEl.querySelector('.t0').textContent = name(0);
    tallyEl.querySelector('.t1').textContent = name(1);
  }

  function messageText() {
    const who = name(game.current);
    if (game.status === 'over') {
      const [a, b] = game.scores;
      if (game.winner === 'draw') return `Draw, ${a} to ${b}!`;
      const w = game.winner;
      return `${name(w)} wins, ${game.scores[w]} to ${game.scores[1 - w]}!`;
    }
    if (game.status === 'mismatch') return `No match. ${name(1 - game.current)} is next.`;
    if (game.lastResult === 'match') return `Match! ${who} goes again.`;
    if (game.flips === 0) return `${who} starts. Flip two cards.`;
    if (game.open.length === 1) return `${who}, pick a second card.`;
    return `${who}'s turn.`;
  }

  function renderStatus() {
    messageEl.textContent = messageText();
    messageEl.className = 'message ' + game.status + (game.status === 'over' ? ' w' + game.winner : '');
    playAgainBtn.hidden = game.status !== 'over';

    const next = selectedDifficulty();
    modeLabelEl.innerHTML = `This game: <b>${describe(game.difficulty)}</b>` +
      (next !== game.difficulty ? ` · ${MM.DIFFICULTIES[next].label} starts with the next new game` : '');
  }

  function render() {
    renderCards();
    renderPlayers();
    renderStatus();
  }

  function startGame() {
    clearTimeout(flipBackTimer);
    if (game) starter = MM.nextStarter(starter);
    game = MM.createGame(selectedDifficulty(), starter);
    buildBoard();
    render();
  }

  function flip(index) {
    const before = game;
    game = MM.flipCard(game, index);
    if (game === before) return;
    if (game.status === 'over') tally = MM.recordResult(tally, game.winner);
    if (game.status === 'mismatch') {
      flipBackTimer = setTimeout(() => {
        game = MM.resolveMismatch(game);
        render();
      }, MM.FLIP_BACK_MS);
    }
    render();
    if (game.status === 'over') playAgainBtn.focus();
  }

  gridEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-index]');
    if (btn) flip(Number(btn.dataset.index));
  });

  newGameBtn.addEventListener('click', () => {
    if (MM.hasProgress(game) && !confirm('Abandon the current game and start a new one?')) return;
    startGame();
  });
  playAgainBtn.addEventListener('click', startGame);
  nameInputs.forEach(input => input.addEventListener('input', render));
  document.querySelectorAll('input[name=difficulty]').forEach(r => r.addEventListener('change', renderStatus));

  startGame();
}
