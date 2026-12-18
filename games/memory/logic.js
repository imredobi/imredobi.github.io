// Memory Match: pure game logic. No DOM access, so it can be tested on its own.
// Loaded as a classic script (not a module) so index.html works from file://.
(function (global) {
  'use strict';

  const DIFFICULTIES = {
    easy: { label: 'Easy', cols: 4, rows: 4 },
    medium: { label: 'Medium', cols: 6, rows: 4 },
    hard: { label: 'Hard', cols: 6, rows: 6 },
  };

  // Distinct shapes and colors, so no two faces are easy to confuse.
  const EMOJI = [
    '🍎', '🍌', '🍇', '🍉', '🥕', '🌽', '🍄', '🌵', '🌻', '🍕',
    '🐶', '🐱', '🐸', '🐧', '🐼', '🐢', '🐙', '🦋', '🐝', '🦄',
    '🚀', '🚗', '⚽', '🎸', '🎈', '🔑', '⏰', '🎁', '⭐', '🔥',
  ];

  const PLAYERS = 2;
  const FLIP_BACK_MS = 1000;

  function shuffle(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function cardCount(difficulty) {
    const d = DIFFICULTIES[difficulty];
    if (!d) throw new Error('Unknown difficulty: ' + difficulty);
    return d.cols * d.rows;
  }

  // A shuffled list of faces in which every face appears exactly twice.
  function createDeck(difficulty, rng = Math.random) {
    const faces = shuffle(EMOJI, rng).slice(0, cardCount(difficulty) / 2);
    return shuffle(faces.concat(faces), rng);
  }

  // status: 'playing' | 'mismatch' (two unequal cards showing) | 'over'
  // lastResult: null | 'match' | 'miss' (outcome of the latest pair)
  function createGame(difficulty = 'easy', starter = 0, rng = Math.random) {
    if (starter !== 0 && starter !== 1) throw new Error('Unknown player: ' + starter);
    return {
      difficulty,
      starter,
      current: starter,
      cards: createDeck(difficulty, rng).map(face => ({ face, state: 'down', matchedBy: null })),
      open: [],
      scores: [0, 0],
      flips: 0,
      status: 'playing',
      lastResult: null,
      winner: null,
    };
  }

  function decideWinner(scores) {
    if (scores[0] > scores[1]) return 0;
    if (scores[1] > scores[0]) return 1;
    return 'draw';
  }

  // Returns a new game state. Flips that the rules don't allow return the same object.
  function flipCard(game, index) {
    if (game.status !== 'playing') return game;
    const card = game.cards[index];
    if (!card || card.state !== 'down') return game;

    const cards = game.cards.slice();
    cards[index] = { ...card, state: 'up' };
    const open = game.open.concat(index);
    const flips = game.flips + 1;
    if (open.length < 2) return { ...game, cards, open, flips, lastResult: null };

    const [a, b] = open;
    if (cards[a].face !== cards[b].face) {
      return { ...game, cards, open, flips, status: 'mismatch', lastResult: 'miss' };
    }

    cards[a] = { ...cards[a], state: 'matched', matchedBy: game.current };
    cards[b] = { ...cards[b], state: 'matched', matchedBy: game.current };
    const scores = game.scores.slice();
    scores[game.current]++;
    const done = cards.every(c => c.state === 'matched');
    return {
      ...game, cards, open: [], flips, scores, lastResult: 'match',
      status: done ? 'over' : 'playing',
      winner: done ? decideWinner(scores) : null,
    };
  }

  // After a miss: turn both cards face down and pass the turn.
  function resolveMismatch(game) {
    if (game.status !== 'mismatch') return game;
    const cards = game.cards.slice();
    for (const i of game.open) cards[i] = { ...cards[i], state: 'down' };
    return { ...game, cards, open: [], current: 1 - game.current, status: 'playing' };
  }

  // True when abandoning the game would lose something.
  function hasProgress(game) {
    return game.status !== 'over' && game.flips > 0;
  }

  const nextStarter = starter => 1 - starter;

  const createTally = () => ({ wins: [0, 0], draws: 0 });

  function recordResult(tally, winner) {
    if (winner === 'draw') return { ...tally, draws: tally.draws + 1 };
    if (winner !== 0 && winner !== 1) throw new Error('Unknown winner: ' + winner);
    const wins = tally.wins.slice();
    wins[winner]++;
    return { ...tally, wins };
  }

  global.MemoryMatch = {
    DIFFICULTIES, EMOJI, PLAYERS, FLIP_BACK_MS,
    shuffle, cardCount, createDeck, createGame, flipCard, resolveMismatch,
    decideWinner, hasProgress, nextStarter, createTally, recordResult,
  };
})(typeof window !== 'undefined' ? window : globalThis);
