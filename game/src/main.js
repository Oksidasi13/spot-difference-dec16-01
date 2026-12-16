// Boot and main loop for "Senja Spot": wires the HUD, the state machine,
// input and renderer together, and stages deterministic screenshot scenes
// when the page is opened with a ?shot= parameter.

import { LEVELS } from './scenes.js';
import { SpotGame } from './game-state.js';
import { SoundKit } from './audio.js';
import { Input } from './input.js';
import { drawFrame, VIEW_W, VIEW_H } from './render.js';

const canvas = document.getElementById('stage');
canvas.width = VIEW_W;
canvas.height = VIEW_H;
const g = canvas.getContext('2d');

const sound = new SoundKit();
const game = new SpotGame(sound);

const el = (id) => document.getElementById(id);
const hud = {
  levelName: el('level-name'),
  remaining: el('remaining'),
  timer: el('timer'),
  timerBar: el('timer-bar-fill'),
  score: el('score'),
  combo: el('combo'),
  hintBtn: el('hint-btn'),
  pauseBtn: el('pause-btn'),
  soundBtn: el('sound-btn'),
  nextBtn: el('next-btn'),
  titleCard: el('title-card'),
  brief: el('brief'),
  levelPills: [...document.querySelectorAll('.level-pill')],
};

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

let hudCache = '';
function refreshHud() {
  const key = [
    game.levelIndex, game.remaining, Math.ceil(game.timeLeft), game.score,
    game.combo, game.hintsLeft, game.phase, game.unlocked, sound.muted,
  ].join('|');
  hud.timerBar.style.width = `${(game.timeLeft / game.level.seconds) * 100}%`;
  hud.timerBar.classList.toggle('urgent', game.timeLeft <= 30 && game.phase === 'playing');
  if (key === hudCache) return;
  hudCache = key;
  hud.levelName.textContent = `Level ${game.levelIndex + 1} · ${game.level.name}`;
  hud.remaining.innerHTML = `<strong>${game.remaining}</strong> left`;
  hud.remaining.classList.toggle('done', game.remaining === 0);
  hud.timer.textContent = fmtTime(game.timeLeft);
  hud.timer.classList.toggle('urgent', game.timeLeft <= 30 && game.phase === 'playing');
  hud.score.textContent = `Score ${game.score}`;
  hud.combo.textContent = game.combo >= 2 ? `Combo ×${game.combo}` : '';
  hud.hintBtn.textContent = `Hint (${game.hintsLeft})`;
  hud.hintBtn.disabled = game.hintsLeft <= 0 || game.phase !== 'playing';
  hud.pauseBtn.textContent = game.phase === 'paused' ? 'Resume' : 'Pause';
  hud.soundBtn.textContent = sound.muted ? 'Sound off' : 'Sound on';
  hud.nextBtn.hidden = game.phase !== 'won' || game.levelIndex >= LEVELS.length - 1;
  hud.brief.textContent = game.level.brief;
  hud.titleCard.hidden = game.phase !== 'title';
  hud.levelPills.forEach((pill, i) => {
    pill.classList.toggle('active', i === game.levelIndex);
    pill.classList.toggle('locked', i >= game.unlocked);
    pill.textContent = i >= game.unlocked ? `🔒 ${i + 1}` : `${i + 1} · ${LEVELS[i].diffs.length}`;
  });
}

function action(name) {
  sound.ensure();
  if (name === 'play') {
    game.startLevel(game.levelIndex);
    sound.click();
  } else if (name === 'hint') {
    game.useHint();
  } else if (name === 'pause') {
    game.togglePause();
    sound.click();
  } else if (name === 'mute') {
    sound.muted = !sound.muted;
  } else if (name === 'restart') {
    game.startLevel(game.levelIndex);
    sound.click();
  } else if (name === 'next') {
    if (game.phase === 'won' && game.levelIndex < LEVELS.length - 1) {
      game.startLevel(game.levelIndex + 1);
      sound.click();
    }
  } else if (name.startsWith('level')) {
    const index = Number(name.slice(5)) - 1;
    if (index < game.unlocked) {
      game.startLevel(index);
      sound.click();
    }
  }
  refreshHud();
}

const input = new Input(canvas, game, { onAction: action });
hud.hintBtn.addEventListener('click', () => action('hint'));
hud.pauseBtn.addEventListener('click', () => action('pause'));
hud.soundBtn.addEventListener('click', () => action('mute'));
hud.nextBtn.addEventListener('click', () => action('next'));
el('play-btn').addEventListener('click', () => action('play'));
el('restart-btn').addEventListener('click', () => action('restart'));
hud.levelPills.forEach((pill, i) => {
  pill.addEventListener('click', () => action(`level${i + 1}`));
});

// Screenshot staging (?shot=cover|market|harbor|win): real game states with
// markers on found differences and several still hiding.
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'cover') game.stageShot(0, 3, 104);
else if (shot === 'market') game.stageShot(1, 4, 121);
else if (shot === 'harbor') game.stageShot(2, 5, 138);
else if (shot === 'win') {
  game.stageShot(0, LEVELS[0].diffs.length, 63);
  game.phase = 'won';
  game.stars = 3;
  game.timeBonus = 315;
  game.bestCombo = 7;
  game.score = 1400;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  game.tick(dt);
  drawFrame(g, game, input.pointer, now / 1000);
  refreshHud();
  requestAnimationFrame(frame);
}
refreshHud();
requestAnimationFrame(frame);
