// Color Code: rendering and input. All rules live in logic.js (window.ColorCode).
{
  const CC = window.ColorCode;
  const $ = id => document.getElementById(id);
  const rowsEl = $('rows');
  const secretEl = $('secret');
  const paletteEl = $('palette');
  const checkBtn = $('check');
  const messageEl = $('message');
  const modeLabelEl = $('mode-label');
  const newGameBtn = $('new-game');

  const colorById = Object.fromEntries(CC.COLORS.map(c => [c.id, c]));
  const MODE_TEXT = {
    normal: 'Normal <span>(each color used once)</span>',
    hard: 'Hard <span>(colors can repeat)</span>',
  };

  let game;
  let current; // the guess being built: array of color ids or null

  const emptyGuess = () => Array(CC.CODE_LENGTH).fill(null);
  const selectedMode = () => document.querySelector('input[name=mode]:checked').value;
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 'es'}`;

  function peg(id) {
    const c = colorById[id];
    return `<span class="peg c-${id}" role="img" aria-label="${c.name}">${c.letter}</span>`;
  }
  const hole = () => '<span class="peg hole" aria-hidden="true"></span>';

  function marks(white, black) {
    const list = [];
    for (let i = 0; i < CC.CODE_LENGTH; i++) {
      list.push(i < white ? 'white' : i < white + black ? 'black' : '');
    }
    const label = white + black === 0 ? 'No matches' : `${white} white, ${black} black`;
    return `<div class="marks" role="img" aria-label="${label}">${list.map(k => `<span class="mark ${k}"></span>`).join('')}</div>`;
  }

  function activeSlots() {
    return current.map((id, i) => id
      ? `<button type="button" class="peg c-${id}" data-slot="${i}" aria-label="Slot ${i + 1}: ${colorById[id].name}, click to clear">${colorById[id].letter}</button>`
      : `<span class="peg hole" role="img" aria-label="Slot ${i + 1}: empty"></span>`).join('');
  }

  function renderSecret() {
    const pegs = game.status === 'playing'
      ? Array(CC.CODE_LENGTH).fill('<span class="peg hidden" aria-hidden="true">?</span>').join('')
      : game.secret.map(peg).join('');
    secretEl.setAttribute('aria-label', game.status === 'playing' ? 'Hidden code' : 'The code');
    secretEl.innerHTML = `<span class="num">Code</span><div class="slots">${pegs}</div><span></span>`;
  }

  function renderRows() {
    const html = [];
    for (let i = 0; i < CC.MAX_GUESSES; i++) {
      const done = game.guesses[i];
      const active = !done && i === game.guesses.length && game.status === 'playing';
      let slots, fb;
      if (done) {
        slots = done.guess.map(peg).join('');
        fb = marks(done.white, done.black);
      } else {
        slots = active ? activeSlots() : Array(CC.CODE_LENGTH).fill(hole()).join('');
        fb = marks(0, 0).replace('aria-label="No matches"', 'aria-hidden="true"');
      }
      html.push(`<li class="row${active ? ' active' : ''}" aria-label="Guess ${i + 1}"><span class="num">${i + 1}</span><div class="slots">${slots}</div>${fb}</li>`);
    }
    rowsEl.innerHTML = html.join('');
  }

  function renderPalette() {
    const playing = game.status === 'playing';
    paletteEl.innerHTML = CC.COLORS.map(c => {
      const used = game.mode === 'normal' && current.includes(c.id);
      const off = !playing || used;
      return `<button type="button" class="peg c-${c.id}" data-color="${c.id}" aria-label="${c.name}"${off ? ' disabled' : ''}>${c.letter}</button>`;
    }).join('');
  }

  function renderStatus() {
    const n = game.guesses.length;
    messageEl.className = 'message ' + game.status;
    if (game.status === 'won') messageEl.textContent = `Solved in ${plural(n, 'guess')}!`;
    else if (game.status === 'lost') messageEl.textContent = 'Out of guesses. The code is shown at the top.';
    else messageEl.textContent = `Guess ${n + 1} of ${CC.MAX_GUESSES}`;

    checkBtn.disabled = game.status !== 'playing' || current.includes(null);

    const next = selectedMode();
    modeLabelEl.innerHTML = `This game: <b>${MODE_TEXT[game.mode]}</b>` +
      (next !== game.mode ? ` · ${next === 'hard' ? 'Hard' : 'Normal'} starts with the next new game` : '');
  }

  function render() {
    renderSecret();
    renderRows();
    renderPalette();
    renderStatus();
  }

  function newGame() {
    game = CC.createGame(selectedMode());
    current = emptyGuess();
    render();
  }

  paletteEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-color]');
    if (!btn || btn.disabled || game.status !== 'playing') return;
    const slot = current.indexOf(null);
    if (slot === -1) return;
    current[slot] = btn.dataset.color;
    render();
  });

  rowsEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-slot]');
    if (!btn) return;
    current[Number(btn.dataset.slot)] = null;
    render();
  });

  checkBtn.addEventListener('click', () => {
    if (!CC.isValidGuess(current, game.mode) || game.status !== 'playing') return;
    game = CC.submitGuess(game, current);
    current = emptyGuess();
    render();
    const next = rowsEl.querySelector('.row.active') || secretEl;
    next.scrollIntoView({ block: 'nearest' });
  });

  newGameBtn.addEventListener('click', newGame);
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', renderStatus));

  newGame();
}
