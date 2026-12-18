// Color Code: pure game logic. No DOM access, so it can be tested on its own.
// Loaded as a classic script (not a module) so index.html works from file://.
(function (global) {
  'use strict';

  const COLORS = [
    { id: 'red', letter: 'R', name: 'Red' },
    { id: 'green', letter: 'G', name: 'Green' },
    { id: 'blue', letter: 'B', name: 'Blue' },
    { id: 'yellow', letter: 'Y', name: 'Yellow' },
    { id: 'orange', letter: 'O', name: 'Orange' },
    { id: 'purple', letter: 'P', name: 'Purple' },
  ];
  const COLOR_IDS = COLORS.map(c => c.id);
  const CODE_LENGTH = 4;
  const MAX_GUESSES = 10;
  const MODES = ['normal', 'hard'];

  function randomIndex(rng, n) {
    return Math.floor(rng() * n);
  }

  // Normal: 4 distinct colors. Hard: colors may repeat.
  function generateSecret(mode, rng = Math.random) {
    if (mode === 'hard') {
      return Array.from({ length: CODE_LENGTH }, () => COLOR_IDS[randomIndex(rng, COLOR_IDS.length)]);
    }
    const pool = COLOR_IDS.slice();
    for (let i = 0; i < CODE_LENGTH; i++) {
      const j = i + randomIndex(rng, pool.length - i);
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, CODE_LENGTH);
  }

  // white = right color in the right place
  // black = right color in the wrong place; no secret peg is counted twice
  function scoreGuess(secret, guess) {
    let white = 0;
    const secretLeft = {};
    const guessLeft = {};
    for (let i = 0; i < CODE_LENGTH; i++) {
      if (secret[i] === guess[i]) {
        white++;
      } else {
        secretLeft[secret[i]] = (secretLeft[secret[i]] || 0) + 1;
        guessLeft[guess[i]] = (guessLeft[guess[i]] || 0) + 1;
      }
    }
    let black = 0;
    for (const color in guessLeft) {
      black += Math.min(guessLeft[color], secretLeft[color] || 0);
    }
    return { white, black };
  }

  function isValidGuess(guess, mode) {
    if (!Array.isArray(guess) || guess.length !== CODE_LENGTH) return false;
    if (!guess.every(c => COLOR_IDS.includes(c))) return false;
    if (mode !== 'hard' && new Set(guess).size !== CODE_LENGTH) return false;
    return true;
  }

  function createGame(mode = 'normal', rng = Math.random) {
    if (!MODES.includes(mode)) throw new Error('Unknown mode: ' + mode);
    return { mode, secret: generateSecret(mode, rng), guesses: [], status: 'playing' };
  }

  // Returns a new game state; the old one is left untouched.
  function submitGuess(game, guess) {
    if (game.status !== 'playing') throw new Error('Game is over');
    if (!isValidGuess(guess, game.mode)) throw new Error('Invalid guess');
    const result = scoreGuess(game.secret, guess);
    const guesses = game.guesses.concat([{ guess: guess.slice(), ...result }]);
    let status = 'playing';
    if (result.white === CODE_LENGTH) status = 'won';
    else if (guesses.length >= MAX_GUESSES) status = 'lost';
    return { ...game, guesses, status };
  }

  global.ColorCode = {
    COLORS, COLOR_IDS, CODE_LENGTH, MAX_GUESSES, MODES,
    generateSecret, scoreGuess, isValidGuess, createGame, submitGuess,
  };
})(typeof window !== 'undefined' ? window : globalThis);
