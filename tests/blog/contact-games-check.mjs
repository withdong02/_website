import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

function gameFixture(file, className) {
  const elements = new Map();
  const stoppedTimers = [];
  const callbacks = [];
  const element = id => {
    if (!elements.has(id)) elements.set(id, { classList: new Set() });
    return elements.get(id);
  };
  const source = readFileSync(new URL(`../../blog/assets/games/${file}`, import.meta.url), 'utf8');
  const Game = runInNewContext(`${source}\n${className}`, {
    document: { addEventListener() {}, getElementById: element, querySelector: element },
    clearInterval: timer => stoppedTimers.push(timer),
    setTimeout: callback => callbacks.push(callback),
  });
  return { game: Object.create(Game.prototype), element, stoppedTimers, callbacks };
}

test('Minesweeper stops after a loss and only shows the reward after a win', () => {
  const mouseClick = { preventDefault() {} };
  for (const hitMine of [true, false]) {
    const { game, element, stoppedTimers, callbacks } = gameFixture('minesweeper.js', 'MinesweeperGame');
    Object.assign(game, {
      rows: 1, cols: 2, totalMines: 1, gameState: 'playing',
      gameBoard: [[{ isMine: true }, { isMine: false, neighborMines: 1 }]],
      revealedCells: 0, flaggedCells: 0, startTime: 1, timer: 42,
    });
    game.handleLeftClick(mouseClick, 0, hitMine ? 0 : 1);
    assert.equal(game.gameState, hitMine ? 'lost' : 'won');
    assert.deepEqual(stoppedTimers, [42]);
    assert.equal(element('wechat-code').src, undefined);
    assert.equal(callbacks.length, hitMine ? 0 : 1);
    if (!hitMine) {
      callbacks[0]();
      assert.equal(element('wechat-code').src, 'wechat.jpg');
      assert.equal(element('wechat-link').href, 'wechat.jpg');
      assert.ok(element('success-modal').classList.has('show'));
    }
  }
});

test('Spider Solitaire stops the timer and shows an email link after the eighth completed suit', () => {
  const { game, element, stoppedTimers } = gameFixture('spider-solitaire.js', 'SpiderSolitaire');
  const sequence = Array.from({ length: 13 }, (_, index) => ({ rank: 13 - index, suit: 'spades', faceUp: true }));
  Object.assign(game, {
    completedCount: 6, foundation: [], columns: [[...sequence]], timerInterval: 42,
    renderColumns() {}, renderFoundation() {}, renderStockPile() {},
  });
  game.checkSequences();
  assert.equal(game.completedCount, 7);
  assert.equal(element('win-email').href, undefined);
  assert.deepEqual(stoppedTimers, []);
  game.columns[0] = [...sequence];
  game.checkSequences();
  assert.equal(game.completedCount, 8);
  assert.deepEqual(stoppedTimers, [42]);
  assert.match(element('win-email').href, /^mailto:.+@.+$/);
  assert.ok(element('winModal').classList.has('show'));
});
