/* 서체 연습 · Font Practice v0.1
 * 의존성 없는 단일 페이지 프로토타입 (canvas + localStorage)
 */
'use strict';

/* =========================================================
 * 1. 데이터 — 서체 / 연습 글자 / 획순
 * =======================================================*/

const FONTS = [
  { id: 'd2coding',    name: 'D2 Coding',   stack: '"D2 Coding", "Nanum Gothic Coding", monospace',        weight: 400, tag: '코딩 · 각진 네모' },
  { id: 'nanumgothic', name: '나눔고딕',     stack: '"Nanum Gothic", "Apple SD Gothic Neo", sans-serif',     weight: 400, tag: '인쇄체 · 기본' },
  { id: 'nanumcoding', name: '나눔고딕코딩', stack: '"Nanum Gothic Coding", "D2 Coding", monospace',        weight: 400, tag: '코딩 · 고정폭' },
  { id: 'pretendard',  name: '프리텐다드',   stack: '"Pretendard Variable", Pretendard, "Apple SD Gothic Neo", sans-serif', weight: 500, tag: 'UI · 현대적' },
  { id: 'blackhan',    name: '검은고딕',     stack: '"Black Han Sans", "Nanum Gothic", sans-serif',          weight: 400, tag: '굵은 제목' },
  { id: 'dohyeon',     name: '도현',        stack: '"Do Hyeon", "Black Han Sans", sans-serif',             weight: 400, tag: '각진 디스플레이' },
  { id: 'nanumpen',    name: '나눔손글씨 펜', stack: '"Nanum Pen Script", "Gaegu", cursive',                weight: 400, tag: '손글씨 · 흘림' },
  { id: 'gaegu',       name: '개구',        stack: '"Gaegu", "Nanum Pen Script", cursive',                   weight: 400, tag: '손글씨 · 둥근' }
];

const CONTENT = {
  jamo: [
    'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
    'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅛ', 'ㅜ', 'ㅠ', 'ㅡ', 'ㅣ'
  ],
  word: [
    '서체', '연습', '연습장', '오르빗', '디자인', '글씨', '한글', '노트북', '코드', '네모',
    '균형', '중심', '획순', '가방', '하늘', '사과', '마우스', '스마트폰', '폰트', '원고지',
    '컴퓨터', '각진', '손글씨', '연필', '종이'
  ],
  sentence: [
    '글씨는 균형이다',
    '천천히 또박또박',
    '각진 네모가 좋아',
    '오늘도 한 장씩',
    '획순을 지켜서',
    '연습은 매일매일'
  ]
};

/* 획순 데이터: 각 획의 중심선을 글자 잉크 영역 기준 0~1 좌표로.
 * circle: {cx, cy, rx, ry} — ㅇ처럼 닫힌 곡선 한 획. */
const STROKES = {
  /* 자음 */
  'ㄱ': [[[0.04, 0.10], [0.96, 0.10], [0.94, 0.96]]],
  'ㄲ': [[[0.02, 0.08], [0.44, 0.08], [0.44, 0.96]], [[0.54, 0.08], [0.96, 0.08], [0.96, 0.96]]],
  'ㄴ': [[[0.08, 0.04], [0.08, 0.94], [0.96, 0.94]]],
  'ㄷ': [[[0.92, 0.10], [0.10, 0.10], [0.10, 0.92], [0.94, 0.92]]],
  'ㄸ': [[[0.44, 0.08], [0.04, 0.08], [0.04, 0.94], [0.44, 0.94]], [[0.96, 0.08], [0.56, 0.08], [0.56, 0.94], [0.96, 0.94]]],
  'ㄹ': [[[0.05, 0.08], [0.94, 0.08], [0.94, 0.46]], [[0.94, 0.46], [0.10, 0.46], [0.10, 0.90]], [[0.10, 0.90], [0.96, 0.90]]],
  'ㅁ': [[[0.14, 0.10], [0.14, 0.92]], [[0.14, 0.10], [0.88, 0.10], [0.88, 0.92]], [[0.14, 0.92], [0.88, 0.92]]],
  'ㅂ': [[[0.14, 0.06], [0.14, 0.94]], [[0.86, 0.06], [0.86, 0.94]], [[0.14, 0.50], [0.86, 0.50]], [[0.14, 0.94], [0.86, 0.94]]],
  'ㅃ': [[[0.04, 0.06], [0.04, 0.94]], [[0.36, 0.06], [0.36, 0.94]], [[0.04, 0.50], [0.36, 0.50]], [[0.04, 0.94], [0.36, 0.94]],
        [[0.64, 0.06], [0.64, 0.94]], [[0.96, 0.06], [0.96, 0.94]], [[0.64, 0.50], [0.96, 0.50]], [[0.64, 0.94], [0.96, 0.94]]],
  'ㅅ': [[[0.50, 0.04], [0.16, 0.94]], [[0.50, 0.04], [0.84, 0.94]]],
  'ㅆ': [[[0.28, 0.04], [0.05, 0.94]], [[0.28, 0.04], [0.50, 0.94]], [[0.74, 0.04], [0.52, 0.94]], [[0.74, 0.04], [0.96, 0.94]]],
  'ㅇ': [{ circle: [0.50, 0.52, 0.42, 0.44] }],
  'ㅈ': [[[0.06, 0.12], [0.94, 0.12]], [[0.50, 0.12], [0.14, 0.96]], [[0.50, 0.12], [0.86, 0.96]]],
  'ㅉ': [[[0.03, 0.12], [0.47, 0.12]], [[0.25, 0.12], [0.07, 0.96]], [[0.25, 0.12], [0.43, 0.96]],
        [[0.53, 0.12], [0.97, 0.12]], [[0.75, 0.12], [0.57, 0.96]], [[0.75, 0.12], [0.93, 0.96]]],
  'ㅊ': [[[0.50, 0.00], [0.50, 0.08]], [[0.08, 0.24], [0.92, 0.24]], [[0.50, 0.24], [0.16, 0.98]], [[0.50, 0.24], [0.84, 0.98]]],
  'ㅋ': [[[0.10, 0.12], [0.90, 0.12], [0.90, 0.94]], [[0.10, 0.54], [0.90, 0.54]]],
  'ㅌ': [[[0.92, 0.10], [0.12, 0.10], [0.12, 0.94], [0.92, 0.94]], [[0.12, 0.52], [0.92, 0.52]]],
  'ㅍ': [[[0.08, 0.06], [0.92, 0.06]], [[0.26, 0.06], [0.26, 0.94]], [[0.74, 0.06], [0.74, 0.94]], [[0.10, 0.94], [0.90, 0.94]]],
  'ㅎ': [[[0.50, 0.00], [0.50, 0.07]], [[0.18, 0.26], [0.82, 0.26]], [{ circle: [0.50, 0.68, 0.36, 0.27] }]],

  /* 모음 */
  'ㅏ': [[[0.56, 0.04], [0.56, 0.96]], [[0.56, 0.42], [0.92, 0.42]]],
  'ㅐ': [[[0.34, 0.04], [0.34, 0.96]], [[0.34, 0.42], [0.64, 0.42]], [[0.78, 0.02], [0.78, 0.98]]],
  'ㅑ': [[[0.42, 0.04], [0.42, 0.96]], [[0.42, 0.32], [0.86, 0.32]], [[0.42, 0.62], [0.86, 0.62]]],
  'ㅒ': [[[0.24, 0.04], [0.24, 0.96]], [[0.24, 0.32], [0.54, 0.32]], [[0.24, 0.62], [0.54, 0.62]], [[0.78, 0.02], [0.78, 0.98]]],
  'ㅓ': [[[0.48, 0.04], [0.48, 0.96]], [[0.08, 0.42], [0.48, 0.42]]],
  'ㅔ': [[[0.40, 0.04], [0.40, 0.96]], [[0.10, 0.42], [0.40, 0.42]], [[0.72, 0.02], [0.72, 0.98]]],
  'ㅕ': [[[0.58, 0.04], [0.58, 0.96]], [[0.12, 0.32], [0.58, 0.32]], [[0.12, 0.62], [0.58, 0.62]]],
  'ㅖ': [[[0.44, 0.04], [0.44, 0.96]], [[0.10, 0.32], [0.44, 0.32]], [[0.10, 0.62], [0.44, 0.62]], [[0.76, 0.02], [0.76, 0.98]]],
  'ㅗ': [[[0.50, 0.00], [0.50, 0.90]], [[0.06, 0.90], [0.94, 0.90]]],
  'ㅛ': [[[0.32, 0.00], [0.32, 0.90]], [[0.68, 0.00], [0.68, 0.90]], [[0.06, 0.90], [0.94, 0.90]]],
  'ㅜ': [[[0.04, 0.08], [0.96, 0.08]], [[0.50, 0.08], [0.50, 1.00]]],
  'ㅠ': [[[0.04, 0.08], [0.96, 0.08]], [[0.30, 0.08], [0.30, 1.00]], [[0.70, 0.08], [0.70, 1.00]]],
  'ㅡ': [[[0.04, 0.52], [0.96, 0.52]]],
  'ㅣ': [[[0.50, 0.02], [0.50, 0.98]]]
};

const STROKE_NOTE = '획순 데이터는 자모 33자에 들어 있어요. 단어·문장에서는 가이드의 중심선과 무게중심 점을 힌트로 써 보세요.';

/* =========================================================
 * 2. 상수 / 상태
 * =======================================================*/

const STORAGE_KEY = 'fontPractice.v1';
const CELL = 380;               // 셀 하나의 내부 픽셀 크기
const INK_RGB = '26,30,38';
const ACCENT = 'rgba(47,111,107,';
const GUIDE_RGB = '51,88,126';

const state = {
  mode: 'jamo',
  fontId: 'd2coding',
  grid: 'manuscript',
  index: 0,
  pen: 'pen',
  width: 9,
  inkAlpha: 1,
  guideAlpha: 0.24,
  hint: false,
  hintStep: 0,
  strokes: [],
  undoStack: [],
  compare: false,
  records: [],
  fontOk: {},
  drawing: null
};

const canvasSize = { W: 0, H: 0 };
let cells = [];

/* =========================================================
 * 3. DOM
 * =======================================================*/

const $ = (sel) => document.querySelector(sel);

const el = {
  modeSeg: $('#modeSeg'),
  fontChips: $('#fontChips'),
  fontHint: $('#fontHint'),
  itemIndex: $('#itemIndex'),
  itemText: $('#itemText'),
  prevBtn: $('#prevBtn'),
  nextBtn: $('#nextBtn'),
  paperWrap: $('#paperWrap'),
  guideCanvas: $('#guideCanvas'),
  inkCanvas: $('#inkCanvas'),
  paperEmpty: $('#paperEmpty'),
  legend: $('#legend'),
  gridSeg: $('#gridSeg'),
  penBtn: $('#penBtn'),
  eraserBtn: $('#eraserBtn'),
  undoBtn: $('#undoBtn'),
  clearBtn: $('#clearBtn'),
  hintBtn: $('#hintBtn'),
  widthRange: $('#widthRange'),
  widthOut: $('#widthOut'),
  inkAlphaRange: $('#inkAlphaRange'),
  inkAlphaOut: $('#inkAlphaOut'),
  guideAlphaRange: $('#guideAlphaRange'),
  guideAlphaOut: $('#guideAlphaOut'),
  gradeBtn: $('#gradeBtn'),
  againBtn: $('#againBtn'),
  strokePanel: $('#strokePanel'),
  strokeStrip: $('#strokeStrip'),
  strokeHintText: $('#strokeHintText'),
  resultCard: $('#resultCard'),
  scoreRing: $('#scoreRing'),
  scoreNum: $('#scoreNum'),
  verdictTitle: $('#verdictTitle'),
  verdictText: $('#verdictText'),
  itemBest: $('#itemBest'),
  barRecall: $('#barRecall'),
  valRecall: $('#valRecall'),
  barPrecision: $('#barPrecision'),
  valPrecision: $('#valPrecision'),
  barCenter: $('#barCenter'),
  valCenter: $('#valCenter'),
  statAttempts: $('#statAttempts'),
  statAvg: $('#statAvg'),
  statBest: $('#statBest'),
  statToday: $('#statToday'),
  historyList: $('#historyList'),
  historyEmpty: $('#historyEmpty'),
  resetBtn: $('#resetBtn'),
  helpBtn: $('#helpBtn'),
  helpDialog: $('#helpDialog')
};

const gctx = el.guideCanvas.getContext('2d');
const inkCtx = el.inkCanvas.getContext('2d');

const glyphCanvas = document.createElement('canvas');
const glyphCtx = glyphCanvas.getContext('2d', { willReadFrequently: true });

/* =========================================================
 * 4. 작은 도우미
 * =======================================================*/

const currentFont = () => FONTS.find((f) => f.id === state.fontId) || FONTS[0];
const currentText = () => CONTENT[state.mode][state.index];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function fontSpec(font, px, weight) {
  return `${weight || font.weight} ${px}px ${font.stack}`;
}

function sameDay(ts, date = new Date()) {
  const d = new Date(ts);
  return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth() && d.getDate() === date.getDate();
}

function hhmm(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/* 저장 ---------------------------------------------------- */

function saveStore() {
  try {
    const prefs = {
      mode: state.mode, fontId: state.fontId, grid: state.grid,
      width: state.width, inkAlpha: state.inkAlpha, guideAlpha: state.guideAlpha
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ v: 1, prefs, records: state.records.slice(-400) }));
  } catch (e) { /* 저장 공간이 없거나 파일 모드: 무시 */ }
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (Array.isArray(data.records)) {
      state.records = data.records.filter((r) => r && typeof r.score === 'number');
    }
    const p = data.prefs || {};
    if (p.mode && CONTENT[p.mode]) state.mode = p.mode;
    if (p.fontId && FONTS.some((f) => f.id === p.fontId)) state.fontId = p.fontId;
    if (p.grid) state.grid = p.grid;
    if (typeof p.width === 'number') state.width = clamp(p.width, 2, 26);
    if (typeof p.inkAlpha === 'number') state.inkAlpha = clamp(p.inkAlpha, 0.25, 1);
    if (typeof p.guideAlpha === 'number') state.guideAlpha = clamp(p.guideAlpha, 0, 0.7);
  } catch (e) { /* 무시 */ }
}

/* =========================================================
 * 5. 글자판(캔버스) 배치
 * =======================================================*/

function layoutText(text) {
  const chars = Array.from(text);
  const n = chars.length;
  let cols = 1, rows = 1;
  if (n <= 1) { cols = 1; rows = 1; }
  else if (n === 2) { cols = 2; rows = 1; }
  else if (n <= 4) { cols = 2; rows = 2; }
  else if (n <= 6) { cols = 3; rows = 2; }
  else if (n <= 9) { cols = 3; rows = 3; }
  else { cols = 4; rows = Math.ceil(n / 4); }
  return { chars, cols, rows };
}

function setupCanvases() {
  const { chars, cols, rows } = layoutText(currentText());
  canvasSize.W = cols * CELL;
  canvasSize.H = rows * CELL;

  [el.guideCanvas, el.inkCanvas].forEach((c) => {
    c.width = canvasSize.W;
    c.height = canvasSize.H;
  });
  glyphCanvas.width = canvasSize.W;
  glyphCanvas.height = canvasSize.H;

  cells = chars.map((ch, i) => ({
    ch,
    x: (i % cols) * CELL,
    y: Math.floor(i / cols) * CELL,
    w: CELL,
    h: CELL,
    ink: null,
    center: null
  }));
}

/* =========================================================
 * 6. 가이드 렌더링
 * =======================================================*/

function drawPaperBg(ctx) {
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, canvasSize.W, canvasSize.H);
}

function drawGrid(ctx, cell, style) {
  if (style === 'none') return;
  const { x, y, w, h } = cell;
  ctx.save();

  if (style === 'grid') {
    ctx.strokeStyle = 'rgba(70,82,104,0.13)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(x + 0.8, y + 0.8, w - 1.6, h - 1.6);

    ctx.strokeStyle = 'rgba(70,82,104,0.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    for (let i = 1; i < 4; i++) {
      const d = (i * w) / 4;
      ctx.moveTo(x + d, y);
      ctx.lineTo(x + d, y + h);
      ctx.moveTo(x, y + d);
      ctx.lineTo(x + w, y + d);
    }
    ctx.stroke();

    ctx.setLineDash([10, 12]);
    ctx.strokeStyle = 'rgba(70,82,104,0.16)';
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
  } else if (style === 'manuscript') {
    ctx.strokeStyle = 'rgba(176,138,102,0.40)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

    ctx.setLineDash([14, 13]);
    ctx.strokeStyle = 'rgba(176,138,102,0.30)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y + 8);
    ctx.lineTo(x + w / 2, y + h - 8);
    ctx.moveTo(x + 8, y + h / 2);
    ctx.lineTo(x + w - 8, y + h / 2);
    ctx.stroke();
  } else if (style === 'quad') {
    ctx.strokeStyle = 'rgba(70,82,104,0.18)';
    ctx.lineWidth = 1.8;
    ctx.strokeRect(x + 0.9, y + 0.9, w - 1.8, h - 1.8);

    ctx.strokeStyle = 'rgba(70,82,104,0.22)';
    ctx.lineWidth = 15;
    ctx.globalAlpha = 0.05;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y + h);
    ctx.moveTo(x, y + h / 2);
    ctx.lineTo(x + w, y + h / 2);
    ctx.stroke();
  }
  ctx.restore();
}

/* 글자 하나를 셀 가운데(잉크 박스 기준)에 그리고, 잉크 박스를 돌려준다. */
function drawGlyph(ctx, ch, cell, font, color) {
  let px = cell.h * 0.66;
  let m = measureGlyph(ctx, ch, px, font);

  const maxW = cell.w * 0.80;
  const maxH = cell.h * 0.80;
  const scale = Math.min(1, maxW / Math.max(m.w, 1), maxH / Math.max(m.h, 1));
  if (scale < 1) {
    px *= scale;
    m = measureGlyph(ctx, ch, px, font);
  }

  const left = cell.x + (cell.w - m.w) / 2;
  const top = cell.y + (cell.h - m.h) / 2;

  ctx.save();
  ctx.font = fontSpec(font, px);
  ctx.fillStyle = color;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(ch, left + m.left, top + m.asc);
  ctx.restore();

  return { x: left, y: top, w: m.w, h: m.h, px };
}

function measureGlyph(ctx, ch, px, font) {
  ctx.font = fontSpec(font, px);
  const m = ctx.measureText(ch);
  const left = m.actualBoundingBoxLeft || 0;
  const right = m.actualBoundingBoxRight || px * 0.5;
  const asc = m.actualBoundingBoxAscent || px * 0.7;
  const desc = m.actualBoundingBoxDescent || 0;
  return { left, right, asc, desc, w: left + right, h: asc + desc };
}

/* 글자 무게중심 계산(저해상도 다운샘플) */
function computeCenters() {
  const small = document.createElement('canvas');
  const k = 100 / CELL;
  small.width = Math.round(canvasSize.W * k);
  small.height = Math.round(canvasSize.H * k);
  const sctx = small.getContext('2d', { willReadFrequently: true });
  sctx.drawImage(glyphCanvas, 0, 0, small.width, small.height);
  const data = sctx.getImageData(0, 0, small.width, small.height).data;
  const cw = Math.round(CELL * k);

  cells.forEach((cell) => {
    const x0 = Math.round(cell.x * k), y0 = Math.round(cell.y * k);
    let sx = 0, sy = 0, n = 0;
    for (let y = 0; y < cw; y++) {
      for (let x = 0; x < cw; x++) {
        const i = ((y0 + y) * small.width + (x0 + x)) * 4 + 3;
        if (data[i] > 90) { sx += x; sy += y; n++; }
      }
    }
    cell.center = n ? { x: cell.x + (sx / n) / k, y: cell.y + (sy / n) / k } : null;
  });
}

function guideColor() {
  return state.compare
    ? `rgba(47,111,107,${Math.max(state.guideAlpha, 0.42)})`
    : `rgba(${GUIDE_RGB},${state.guideAlpha})`;
}

function renderGuide() {
  const font = currentFont();
  const { W, H } = canvasSize;

  gctx.setTransform(1, 0, 0, 1, 0, 0);
  gctx.clearRect(0, 0, W, H);
  drawPaperBg(gctx);

  cells.forEach((cell) => drawGrid(gctx, cell, state.grid));

  // 채점용 마스크(격자 없이 글자만)
  glyphCtx.setTransform(1, 0, 0, 1, 0, 0);
  glyphCtx.clearRect(0, 0, W, H);

  cells.forEach((cell) => {
    if (!cell.ch.trim()) { cell.ink = null; cell.center = null; return; }
    cell.ink = drawGlyph(gctx, cell.ch, cell, font, guideColor());
    drawGlyph(glyphCtx, cell.ch, cell, font, '#000');
  });

  computeCenters();

  // 균형 힌트: 셀 중심 + 글자 무게중심
  cells.forEach((cell) => {
    if (!cell.ink) return;
    const cx = cell.x + cell.w / 2, cy = cell.y + cell.h / 2;
    gctx.save();
    gctx.strokeStyle = 'rgba(47,111,107,0.26)';
    gctx.lineWidth = 1.6;
    gctx.setLineDash([7, 9]);
    gctx.beginPath();
    gctx.moveTo(cx, cy - 14); gctx.lineTo(cx, cy + 14);
    gctx.moveTo(cx - 14, cy); gctx.lineTo(cx + 14, cy);
    gctx.stroke();
    gctx.setLineDash([]);

    if (cell.center) {
      gctx.fillStyle = 'rgba(47,111,107,0.42)';
      gctx.beginPath();
      gctx.arc(cell.center.x, cell.center.y, 4.5, 0, Math.PI * 2);
      gctx.fill();
    }
    gctx.restore();
  });

  // 획순 힌트
  if (state.hint) {
    cells.forEach((cell) => {
      const strokes = STROKES[cell.ch];
      if (!strokes || !cell.ink) return;
      drawStrokeHint(gctx, cell, strokes, state.hintStep);
    });
  }

  // 바깥 테두리
  gctx.strokeStyle = 'rgba(70,82,104,0.10)';
  gctx.lineWidth = 2;
  gctx.strokeRect(1, 1, W - 2, H - 2);
}

/* ---------- 획순 힌트 ---------- */

function mapStroke(cell, st) {
  const box = cell.ink;
  if (st.circle) {
    const [cx, cy, rx, ry] = st.circle;
    return { circle: [box.x + cx * box.w, box.y + cy * box.h, rx * box.w, ry * box.h] };
  }
  return { pts: st.map(([u, v]) => [box.x + u * box.w, box.y + v * box.h]) };
}

function pathStroke(ctx, mapped) {
  ctx.beginPath();
  if (mapped.circle) {
    const [cx, cy, rx, ry] = mapped.circle;
    ctx.ellipse(cx, cy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 - Math.PI * 2, true);
  } else {
    const p = mapped.pts;
    ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1]);
  }
}

function startPoint(mapped) {
  if (mapped.circle) {
    const [cx, cy, rx, ry] = mapped.circle;
    return [cx, cy - ry];
  }
  return mapped.pts[0];
}

function endDirection(mapped) {
  if (mapped.circle) {
    const [cx, cy, rx, ry] = mapped.circle;
    return { x: cx - rx, y: cy, dx: 0, dy: 1 };  // 반시계 방향 시작점 기준 접선
  }
  const p = mapped.pts;
  const a = p[p.length - 2] || p[0];
  const b = p[p.length - 1];
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  return { x: b[0], y: b[1], dx: dx / len, dy: dy / len };
}

function drawBadge(ctx, x, y, n, active) {
  const r = CELL * 0.037;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = active ? 'rgba(47,111,107,0.95)' : 'rgba(47,111,107,0.35)';
  ctx.fill();
  ctx.fillStyle = '#fffdf8';
  ctx.font = `700 ${Math.round(r * 1.25)}px -apple-system, "Apple SD Gothic Neo", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(n), x, y + r * 0.06);
  ctx.restore();
}

function drawArrowHead(ctx, x, y, dx, dy, size, color) {
  const px = -dy, py = dx;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + dx * size, y + dy * size);
  ctx.lineTo(x - dx * size * 0.35 + px * size * 0.62, y - dy * size * 0.35 + py * size * 0.62);
  ctx.lineTo(x - dx * size * 0.35 - px * size * 0.62, y - dy * size * 0.35 - py * size * 0.62);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawStrokeHint(ctx, cell, strokes, current) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  strokes.forEach((st, i) => {
    const active = i === current;
    const mapped = mapStroke(cell, st);

    ctx.strokeStyle = active ? 'rgba(47,111,107,0.92)' : 'rgba(47,111,107,0.26)';
    ctx.lineWidth = active ? Math.max(5, CELL * 0.015) : Math.max(2.4, CELL * 0.008);
    ctx.setLineDash(active ? [] : [CELL * 0.034, CELL * 0.03]);
    pathStroke(ctx, mapped);
    ctx.stroke();
    ctx.setLineDash([]);

    const [sx, sy] = startPoint(mapped);
    drawBadge(ctx, sx, sy, i + 1, active);

    if (active) {
      const end = endDirection(mapped);
      drawArrowHead(ctx, end.x, end.y, end.dx, end.dy, CELL * 0.035, 'rgba(47,111,107,0.95)');
    }
  });

  ctx.restore();
}

/* ---------- 획순 미리보기(한 획씩 나타나는 썸네일) ---------- */

function renderStrokeStrip() {
  const ch = currentText();
  const strokes = STROKES[ch];
  el.strokeStrip.innerHTML = '';

  if (!strokes) {
    el.strokeHintText.textContent = '이 글자의 획순 데이터는 아직 없어요';
    return;
  }

  state.hintStep = Math.min(state.hintStep, strokes.length - 1);
  el.strokeHintText.textContent = `${strokes.length}획 · 번호 순서대로`;

  strokes.forEach((_, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'stroke-step';
    btn.setAttribute('aria-current', i === state.hintStep ? 'true' : 'false');
    btn.setAttribute('aria-label', `${i + 1}획까지`);

    const cv = document.createElement('canvas');
    cv.width = 124;
    cv.height = 124;
    btn.appendChild(cv);
    drawStripThumb(cv, ch, i);

    const no = document.createElement('span');
    no.className = 'step-no';
    no.textContent = String(i + 1);
    btn.appendChild(no);

    btn.addEventListener('click', () => {
      state.hintStep = i;
      renderGuide();
      renderStrokeStrip();
    });

    el.strokeStrip.appendChild(btn);
  });
}

function drawStripThumb(cv, ch, upto) {
  const ctx = cv.getContext('2d');
  const S = cv.width;
  const font = currentFont();
  const cell = { x: 0, y: 0, w: S, h: S };

  ctx.clearRect(0, 0, S, S);
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, S, S);

  ctx.strokeStyle = 'rgba(176,138,102,0.3)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0.8, 0.8, S - 1.6, S - 1.6);

  // 글자를 임시 캔버스에 그린 뒤 획 마스크로 잘라낸다
  const tmp = document.createElement('canvas');
  tmp.width = tmp.height = S;
  const tctx = tmp.getContext('2d');
  const ink = drawGlyph(tctx, ch, cell, font, 'rgba(30,36,46,0.92)');

  const mask = document.createElement('canvas');
  mask.width = mask.height = S;
  const mctx = mask.getContext('2d');
  mctx.strokeStyle = '#fff';
  mctx.fillStyle = '#fff';
  mctx.lineCap = 'round';
  mctx.lineJoin = 'round';
  mctx.lineWidth = S * 0.15;
  STROKES[ch].slice(0, upto + 1).forEach((st) => {
    const mapped = mapStroke({ ink }, st);
    if (mapped.circle) {
      const [cx, cy, rx, ry] = mapped.circle;
      mctx.beginPath();
      mctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      mctx.stroke();
    } else {
      mctx.beginPath();
      mctx.moveTo(mapped.pts[0][0], mapped.pts[0][1]);
      for (let i = 1; i < mapped.pts.length; i++) mctx.lineTo(mapped.pts[i][0], mapped.pts[i][1]);
      mctx.stroke();
    }
  });

  tctx.globalCompositeOperation = 'destination-in';
  tctx.drawImage(mask, 0, 0);
  tctx.globalCompositeOperation = 'source-over';

  ctx.drawImage(tmp, 0, 0);

  // 방금 더한 획의 시작점 표시
  const mapped = mapStroke({ ink }, STROKES[ch][upto]);
  const [sx, sy] = startPoint(mapped);
  ctx.beginPath();
  ctx.arc(sx, sy, S * 0.045, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(47,111,107,0.9)';
  ctx.fill();
}

/* =========================================================
 * 7. 필기(잉크)
 * =======================================================*/

function paintStroke(ctx, s) {
  if (!s.pts.length) return;
  ctx.save();
  ctx.globalCompositeOperation = s.eraser ? 'destination-out' : 'source-over';
  ctx.strokeStyle = s.eraser ? 'rgba(0,0,0,1)' : `rgba(${INK_RGB},${s.alpha})`;
  ctx.fillStyle = ctx.strokeStyle;
  ctx.lineWidth = s.width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const p = s.pts;
  if (p.length === 1) {
    ctx.beginPath();
    ctx.arc(p[0].x, p[0].y, s.width / 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(p[0].x, p[0].y);
    if (p.length === 2) {
      ctx.lineTo(p[1].x, p[1].y);
    } else {
      for (let i = 1; i < p.length - 1; i++) {
        const mx = (p[i].x + p[i + 1].x) / 2;
        const my = (p[i].y + p[i + 1].y) / 2;
        ctx.quadraticCurveTo(p[i].x, p[i].y, mx, my);
      }
      ctx.lineTo(p[p.length - 1].x, p[p.length - 1].y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function renderInk() {
  inkCtx.setTransform(1, 0, 0, 1, 0, 0);
  inkCtx.clearRect(0, 0, canvasSize.W, canvasSize.H);
  state.strokes.forEach((s) => paintStroke(inkCtx, s));
}

function inkIsEmpty() {
  return state.strokes.length === 0;
}

function snapshot() {
  state.undoStack.push(state.strokes.slice());
  if (state.undoStack.length > 30) state.undoStack.shift();
}

function clearInk(pushUndo = true) {
  if (pushUndo && !inkIsEmpty()) snapshot();
  state.strokes = [];
  renderInk();
  el.paperEmpty.classList.remove('gone');
  hideResult();
}

function undo() {
  if (!state.undoStack.length) return;
  state.strokes = state.undoStack.pop();
  renderInk();
  if (inkIsEmpty()) el.paperEmpty.classList.remove('gone');
  hideResult();
}

function pointFrom(e) {
  const rect = el.inkCanvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * canvasSize.W;
  const y = ((e.clientY - rect.top) / rect.height) * canvasSize.H;
  return { x, y };
}

function beginStroke(e) {
  if (state.drawing) return;
  el.inkCanvas.setPointerCapture(e.pointerId);

  const pressure = e.pointerType === 'pen' && e.pressure > 0 ? e.pressure : 0.5;
  let width = state.width;
  if (e.pointerType === 'pen') width *= 0.7 + pressure * 0.9;

  snapshot();
  const stroke = {
    pts: [pointFrom(e)],
    width: state.pen === 'eraser' ? Math.max(width * 2.6, 18) : width,
    alpha: state.inkAlpha,
    eraser: state.pen === 'eraser',
    pointerType: e.pointerType
  };
  state.strokes.push(stroke);
  state.drawing = { stroke, last: stroke.pts[0] };
  el.paperEmpty.classList.add('gone');
  paintStroke(inkCtx, stroke);
}

function moveStroke(e) {
  if (!state.drawing) return;
  const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
  const stroke = state.drawing.stroke;
  let changed = false;

  events.forEach((ev) => {
    const p = pointFrom(ev);
    const last = stroke.pts[stroke.pts.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) < 1.2) return;
    stroke.pts.push(p);
    changed = true;
  });

  if (!changed) return;

  // 진행 중인 획만 다시 그린다(이전 획은 그대로)
  const p = stroke.pts;
  inkCtx.save();
  inkCtx.globalCompositeOperation = stroke.eraser ? 'destination-out' : 'source-over';
  inkCtx.strokeStyle = stroke.eraser ? 'rgba(0,0,0,1)' : `rgba(${INK_RGB},${stroke.alpha})`;
  inkCtx.lineWidth = stroke.width;
  inkCtx.lineCap = 'round';
  inkCtx.lineJoin = 'round';
  inkCtx.beginPath();
  const start = Math.max(0, p.length - 3);
  inkCtx.moveTo(p[start].x, p[start].y);
  for (let i = start + 1; i < p.length; i++) inkCtx.lineTo(p[i].x, p[i].y);
  inkCtx.stroke();
  inkCtx.restore();
}

function endStroke(e) {
  if (!state.drawing) return;
  const stroke = state.drawing.stroke;
  state.drawing = null;
  try { el.inkCanvas.releasePointerCapture(e.pointerId); } catch (err) { /* noop */ }

  if (stroke.pts.length > 2) {
    // 손떨림 완화를 위해 전체 획을 부드럽게 다시 그린다
    const others = state.strokes.filter((s) => s !== stroke);
    state.strokes = others;
    inkCtx.clearRect(0, 0, canvasSize.W, canvasSize.H);
    others.forEach((s) => paintStroke(inkCtx, s));
    paintStroke(inkCtx, stroke);
    state.strokes = others.concat(stroke);
  }
  hideResult();
}

/* =========================================================
 * 8. 채점
 * =======================================================*/

function dilate(src, w, h, r) {
  const out = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!src[y * w + x]) continue;
      const y0 = Math.max(0, y - r), y1 = Math.min(h - 1, y + r);
      const x0 = Math.max(0, x - r), x1 = Math.min(w - 1, x + r);
      for (let yy = y0; yy <= y1; yy++) {
        const row = yy * w;
        for (let xx = x0; xx <= x1; xx++) out[row + xx] = 1;
      }
    }
  }
  return out;
}

function analyze() {
  const W = canvasSize.W, H = canvasSize.H;
  const STEP = 4;
  const gw = Math.ceil(W / STEP), gh = Math.ceil(H / STEP);
  const gData = glyphCtx.getImageData(0, 0, W, H).data;
  const kData = inkCtx.getImageData(0, 0, W, H).data;

  const G = new Uint8Array(gw * gh);
  const D = new Uint8Array(gw * gh);

  for (let y = 0; y < gh; y++) {
    const py = Math.min(H - 1, y * STEP) * W;
    for (let x = 0; x < gw; x++) {
      const px = Math.min(W - 1, x * STEP);
      const i = (py + px) * 4 + 3;
      const gi = y * gw + x;
      if (gData[i] > 100) G[gi] = 1;
      if (kData[i] > 26) D[gi] = 1;
    }
  }

  const r = Math.max(1, Math.round((CELL * 0.02) / STEP));
  let totalG = 0, totalD = 0;
  let sumRecall = 0, sumPrecision = 0, sumCenter = 0;

  cells.forEach((cell) => {
    if (!cell.ink) return;
    const gx0 = Math.max(0, Math.floor(cell.x / STEP));
    const gy0 = Math.max(0, Math.floor(cell.y / STEP));
    const gx1 = Math.min(gw, Math.ceil((cell.x + cell.w) / STEP));
    const gy1 = Math.min(gh, Math.ceil((cell.y + cell.h) / STEP));
    const cw = gx1 - gx0, chh = gy1 - gy0;
    if (cw <= 0 || chh <= 0) return;

    const lg = new Uint8Array(cw * chh);
    const ld = new Uint8Array(cw * chh);
    let gCount = 0, dCount = 0, sgx = 0, sgy = 0, sdx = 0, sdy = 0;

    for (let y = 0; y < chh; y++) {
      for (let x = 0; x < cw; x++) {
        const idx = (gy0 + y) * gw + (gx0 + x);
        const li = y * cw + x;
        if (G[idx]) { lg[li] = 1; gCount++; sgx += x; sgy += y; }
        if (D[idx]) { ld[li] = 1; dCount++; sdx += x; sdy += y; }
      }
    }
    if (gCount < 6) return;

    const lgD = dilate(lg, cw, chh, r);
    const ldD = dilate(ld, cw, chh, r);

    let covered = 0, inside = 0;
    for (let i = 0; i < lg.length; i++) {
      if (lg[i] && ldD[i]) covered++;
      if (ld[i] && lgD[i]) inside++;
    }

    const recall = covered / gCount;
    const precision = dCount ? inside / dCount : 0;

    let centerScore = 0;
    if (dCount) {
      const cgx = (gx0 + sgx / gCount) * STEP;
      const cgy = (gy0 + sgy / gCount) * STEP;
      const cdx = (gx0 + sdx / dCount) * STEP;
      const cdy = (gy0 + sdy / dCount) * STEP;
      const dist = Math.hypot(cgx - cdx, cgy - cdy);
      centerScore = clamp(1 - dist / (cell.w * 0.22), 0, 1);
    }

    totalG += gCount;
    totalD += dCount;
    sumRecall += recall * gCount;
    sumPrecision += precision * gCount;
    sumCenter += centerScore * gCount;
  });

  if (!totalG) {
    return { score: 0, recall: 0, precision: 0, center: 0, inkRatio: 0, empty: true };
  }

  const R = sumRecall / totalG;
  const P = sumPrecision / totalG;
  const C = sumCenter / totalG;
  const inkRatio = totalG ? totalD / totalG : 0;

  let score = 100 * (0.40 * R + 0.35 * P + 0.25 * C);

  // 거의 그리지 않았으면 점수를 낮춘다
  if (inkRatio < 0.25) score *= clamp(inkRatio / 0.25, 0.12, 1);
  // 과하게 덧칠했으면 살짝 감점
  if (inkRatio > 2.2) score *= 0.92;

  return {
    score: Math.round(clamp(score, 0, 100)),
    recall: Math.round(R * 100),
    precision: Math.round(P * 100),
    center: Math.round(C * 100),
    inkRatio
  };
}

/* =========================================================
 * 9. 결과 표시 / 기록
 * =======================================================*/

function verdictFor(score, m) {
  const weak = [
    { key: 'recall', label: '완성도', text: '가이드 획을 조금 덜 따라갔어. 투명 글자 위를 끝까지 천천히 지나가 보자.' },
    { key: 'precision', label: '일치도', text: '선이 가이드 밖으로 많이 나갔어. 획을 조금 굵게, 가이드 안쪽으로 붙여 봐.' },
    { key: 'center', label: '균형', text: '글자의 무게중심이 한쪽으로 치우쳤어. 중심선과 청록 점을 기준으로 다시 잡아 봐.' }
  ];
  const worst = weak.slice().sort((a, b) => (m[a.key] ?? 0) - (m[b.key] ?? 0))[0];

  if (score >= 92) return { title: '거의 똑같아', text: '획 위치와 굵기가 가이드에 잘 붙었어. 이 글자는 통과!' };
  if (score >= 80) return { title: '아주 좋아', text: `전체 균형이 안정적이야. ${worst.label}만 조금 더 다듬으면 90점대.` };
  if (score >= 65) return { title: '좋아, 거의 다 왔어', text: worst.text };
  if (score >= 45) return { title: '조금 더', text: worst.text };
  return { title: '다시 천천히', text: '가이드 글자를 반투명으로 두고, 획 번호 순서대로 한 획씩 따라가 보자.' };
}

function showResult(result) {
  const m = result;
  state.compare = true;
  state.lastResult = result;

  el.resultCard.hidden = false;
  el.legend.hidden = false;
  el.againBtn.hidden = false;

  el.scoreNum.textContent = String(m.score);
  el.scoreRing.style.setProperty('--p', String(m.score));

  const v = verdictFor(m.score, m);
  el.verdictTitle.textContent = v.title;
  el.verdictText.textContent = v.text;

  const setBar = (bar, val, value) => {
    bar.style.width = `${value}%`;
    bar.classList.toggle('low', value < 60);
    val.textContent = String(value);
  };
  setBar(el.barRecall, el.valRecall, m.recall);
  setBar(el.barPrecision, el.valPrecision, m.precision);
  setBar(el.barCenter, el.valCenter, m.center);

  const sameItem = state.records.filter((rec) => rec.mode === state.mode && rec.item === currentText());
  const best = sameItem.reduce((acc, rec) => Math.max(acc, rec.score), 0);
  if (best > 0) {
    el.itemBest.hidden = false;
    el.itemBest.textContent = `이 글자 최고 ${best}점`;
  } else {
    el.itemBest.hidden = true;
  }

  renderGuide();
}

function hideResult() {
  el.resultCard.hidden = true;
  el.legend.hidden = true;
  el.againBtn.hidden = true;
  if (state.compare) {
    state.compare = false;
    renderGuide();
  }
}

function saveRecord(result) {
  state.records.push({
    t: Date.now(),
    mode: state.mode,
    font: state.fontId,
    item: currentText(),
    score: result.score,
    recall: result.recall,
    precision: result.precision,
    center: result.center
  });
  if (state.records.length > 400) state.records = state.records.slice(-400);
  saveStore();
  renderStats();
  renderHistory();
}

function renderStats() {
  const recs = state.records;
  el.statAttempts.textContent = String(recs.length);

  if (!recs.length) {
    el.statAvg.textContent = '–';
    el.statBest.textContent = '–';
    el.statToday.textContent = '0';
    return;
  }
  const sum = recs.reduce((a, r) => a + r.score, 0);
  el.statAvg.textContent = String(Math.round(sum / recs.length));
  el.statBest.textContent = String(recs.reduce((a, r) => Math.max(a, r.score), 0));
  el.statToday.textContent = String(recs.filter((r) => sameDay(r.t)).length);
}

function renderHistory() {
  const recs = state.records.slice(-8).reverse();
  el.historyList.innerHTML = '';
  el.historyEmpty.hidden = recs.length > 0;

  recs.forEach((rec) => {
    const font = FONTS.find((f) => f.id === rec.font);
    const li = document.createElement('li');

    const ch = document.createElement('span');
    ch.className = 'h-char';
    ch.textContent = rec.item;
    if (font) ch.style.fontFamily = font.stack;

    const meta = document.createElement('span');
    meta.className = 'h-meta';
    meta.textContent = font ? font.name : '';

    const score = document.createElement('span');
    score.className = 'h-score' + (rec.score < 60 ? ' low' : '');
    score.textContent = String(rec.score);

    const time = document.createElement('span');
    time.className = 'h-time';
    time.textContent = sameDay(rec.t) ? hhmm(rec.t) : `${new Date(rec.t).getMonth() + 1}/${new Date(rec.t).getDate()}`;

    li.append(ch, meta, score, time);
    el.historyList.appendChild(li);
  });
}

/* =========================================================
 * 10. 화면 상태 갱신
 * =======================================================*/

function renderFontChips() {
  el.fontChips.innerHTML = '';
  FONTS.forEach((font) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip';
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', font.id === state.fontId ? 'true' : 'false');
    btn.dataset.font = font.id;

    const name = document.createElement('span');
    name.className = 'chip-name';
    name.style.fontFamily = font.stack;
    name.style.fontWeight = String(font.weight);
    name.textContent = font.name;

    const tag = document.createElement('span');
    tag.className = 'chip-tag';
    tag.textContent = font.tag;

    btn.append(name, tag);
    btn.addEventListener('click', () => selectFont(font.id));
    el.fontChips.appendChild(btn);
  });
}

function updateFontChipStates() {
  el.fontChips.querySelectorAll('.chip').forEach((chip) => {
    const id = chip.dataset.font;
    chip.setAttribute('aria-checked', id === state.fontId ? 'true' : 'false');
    chip.classList.toggle('missing', state.fontOk[id] === false);
  });
}

function updateModeUI() {
  el.modeSeg.querySelectorAll('button').forEach((b) => {
    b.setAttribute('aria-selected', b.dataset.mode === state.mode ? 'true' : 'false');
  });
}

function updateGridUI() {
  el.gridSeg.querySelectorAll('button').forEach((b) => {
    b.classList.toggle('active', b.dataset.grid === state.grid);
  });
}

function updateToolUI() {
  el.penBtn.classList.toggle('active', state.pen === 'pen');
  el.penBtn.setAttribute('aria-pressed', state.pen === 'pen' ? 'true' : 'false');
  el.eraserBtn.classList.toggle('active', state.pen === 'eraser');
  el.eraserBtn.setAttribute('aria-pressed', state.pen === 'eraser' ? 'true' : 'false');
  el.hintBtn.setAttribute('aria-pressed', state.hint ? 'true' : 'false');
  el.hintBtn.classList.toggle('active', state.hint);

  el.widthRange.value = String(state.width);
  el.widthOut.textContent = String(state.width);
  el.inkAlphaRange.value = String(Math.round(state.inkAlpha * 100));
  el.inkAlphaOut.textContent = `${Math.round(state.inkAlpha * 100)}%`;
  el.guideAlphaRange.value = String(Math.round(state.guideAlpha * 100));
  el.guideAlphaOut.textContent = `${Math.round(state.guideAlpha * 100)}%`;
}

function updateHeader() {
  const list = CONTENT[state.mode];
  el.itemIndex.textContent = `${state.index + 1} / ${list.length}`;
  el.itemText.textContent = currentText();
  const font = currentFont();
  const ok = state.fontOk[font.id];
  el.fontHint.textContent = ok === false
    ? `${font.name} 로드 실패 — 대체 서체로 표시됩니다`
    : `${font.name} · ${font.tag}`;
}

async function selectFont(id) {
  if (id === state.fontId) return;
  state.fontId = id;
  state.hintStep = 0;
  state.strokes = [];
  state.undoStack = [];
  state.compare = false;
  updateFontChipStates();
  updateHeader();
  await ensureFont(currentFont());
  updateFontChipStates();
  updateHeader();
  hideResult();
  el.paperEmpty.classList.remove('gone');
  setupCanvases();
  renderGuide();
  renderInk();
  if (state.hint) renderStrokeStrip();
  saveStore();
}

function setItem(index) {
  const list = CONTENT[state.mode];
  state.index = ((index % list.length) + list.length) % list.length;
  state.strokes = [];
  state.undoStack = [];
  state.compare = false;
  state.hintStep = 0;
  hideResult();
  el.paperEmpty.classList.remove('gone');
  setupCanvases();
  renderGuide();
  renderInk();
  if (state.hint) renderStrokeStrip();
  updateHeader();
  saveStore();
}

/* =========================================================
 * 11. 이벤트
 * =======================================================*/

function bindEvents() {
  // 모드
  el.modeSeg.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-mode]');
    if (!btn) return;
    const mode = btn.dataset.mode;
    if (mode === state.mode) return;
    state.mode = mode;
    state.index = 0;
    updateModeUI();
    setItem(0);
    state.compare = false;
    state.strokes = [];
    renderInk();
    renderGuide();
  });

  // 가이드라인
  el.gridSeg.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-grid]');
    if (!btn) return;
    state.grid = btn.dataset.grid;
    updateGridUI();
    renderGuide();
    saveStore();
  });

  // 도구
  el.penBtn.addEventListener('click', () => { state.pen = 'pen'; updateToolUI(); });
  el.eraserBtn.addEventListener('click', () => { state.pen = 'eraser'; updateToolUI(); });
  el.undoBtn.addEventListener('click', undo);
  el.clearBtn.addEventListener('click', () => clearInk(true));

  el.hintBtn.addEventListener('click', () => {
    state.hint = !state.hint;
    state.hintStep = 0;
    updateToolUI();
    el.strokePanel.hidden = !state.hint;
    renderGuide();
    if (state.hint) renderStrokeStrip();
    saveStore();
  });

  // 슬라이더
  el.widthRange.addEventListener('input', () => {
    state.width = Number(el.widthRange.value);
    el.widthOut.textContent = String(state.width);
    saveStore();
  });
  el.inkAlphaRange.addEventListener('input', () => {
    state.inkAlpha = Number(el.inkAlphaRange.value) / 100;
    el.inkAlphaOut.textContent = `${el.inkAlphaRange.value}%`;
    saveStore();
  });
  el.guideAlphaRange.addEventListener('input', () => {
    state.guideAlpha = Number(el.guideAlphaRange.value) / 100;
    el.guideAlphaOut.textContent = `${el.guideAlphaRange.value}%`;
    renderGuide();
    saveStore();
  });

  // 이동
  el.prevBtn.addEventListener('click', () => setItem(state.index - 1));
  el.nextBtn.addEventListener('click', () => setItem(state.index + 1));

  // 채점
  el.gradeBtn.addEventListener('click', () => {
    if (inkIsEmpty()) {
      el.paperEmpty.classList.remove('gone');
      el.paperEmpty.classList.add('alert');
      el.paperEmpty.textContent = '먼저 가이드 위를 따라 써 보세요';
      setTimeout(() => {
        el.paperEmpty.classList.remove('alert');
        el.paperEmpty.textContent = '가이드 위를 손가락·마우스·애플펜슬로 따라 써 보세요';
      }, 2200);
      return;
    }
    if (state.fontOk[currentFont().id] === false) {
      el.paperEmpty.hidden = false;
      el.paperEmpty.textContent = `${currentFont().name} 서체 로드 실패 — 대체 서체 상태에서는 채점·기록할 수 없어요`;
      setTimeout(() => {
        if (!state.strokes.length) el.paperEmpty.textContent = '가이드 위를 손가락·마우스·애플펜슬로 따라 써 보세요';
        else el.paperEmpty.hidden = true;
      }, 2500);
      return;
    }
    const result = analyze();
    showResult(result);
    if (!result.empty) saveRecord(result);
    if (window.innerWidth < 920) {
      el.resultCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  el.againBtn.addEventListener('click', () => clearInk(true));

  el.resetBtn.addEventListener('click', () => {
    if (!state.records.length) return;
    if (window.confirm('연습 기록을 모두 지울까요? 되돌릴 수 없어요.')) {
      state.records = [];
      saveStore();
      renderStats();
      renderHistory();
      el.resultCard.hidden = true;
    }
  });

  // 캔버스 입력
  el.inkCanvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'touch' && e.isPrimary === false) return;
    e.preventDefault();
    beginStroke(e);
  });
  el.inkCanvas.addEventListener('pointermove', (e) => {
    if (!state.drawing) return;
    e.preventDefault();
    moveStroke(e);
  });
  el.inkCanvas.addEventListener('pointerup', endStroke);
  el.inkCanvas.addEventListener('pointercancel', endStroke);
  el.inkCanvas.addEventListener('pointerleave', (e) => {
    if (state.drawing && e.buttons === 0) endStroke(e);
  });
  el.inkCanvas.addEventListener('contextmenu', (e) => e.preventDefault());

  // 키보드
  window.addEventListener('keydown', (e) => {
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'DIALOG') return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      undo();
    } else if (e.key === 'ArrowLeft') {
      setItem(state.index - 1);
    } else if (e.key === 'ArrowRight') {
      setItem(state.index + 1);
    }
  });

  // 도움말
  el.helpBtn.addEventListener('click', () => {
    if (typeof el.helpDialog.showModal === 'function') el.helpDialog.showModal();
  });

  window.addEventListener('beforeunload', saveStore);
}

/* =========================================================
 * 12. 서체 로딩 / 시작
 * =======================================================*/

const ALL_TEXT = Object.values(CONTENT).flat().join(' ') + ' 가나다라마바사아자차카타파하 글씨 연습 서체';

async function ensureFont(font) {
  if (state.fontOk[font.id] === true) return true;
  try {
    if (document.fonts && document.fonts.load) {
      await document.fonts.load(fontSpec(font, 64), ALL_TEXT);
    }
    const ok = !document.fonts || !document.fonts.check || document.fonts.check(fontSpec(font, 64), '가');
    state.fontOk[font.id] = ok;
    return ok;
  } catch (e) {
    state.fontOk[font.id] = false;
    return false;
  }
}

async function warmFonts() {
  await Promise.all(FONTS.map((f) => ensureFont(f)));
  updateFontChipStates();
  updateHeader();
}

async function start() {
  loadStore();
  renderFontChips();
  updateModeUI();
  updateGridUI();
  updateToolUI();
  renderStats();
  renderHistory();
  bindEvents();

  setupCanvases();
  renderGuide();          // 대체 서체로 먼저 그려 두고
  renderInk();
  updateHeader();

  await warmFonts();      // 웹폰트가 준비되면 다시 그린다
  renderGuide();
  renderInk();
  if (state.hint) {
    el.strokePanel.hidden = false;
    renderStrokeStrip();
  }
}

start();

/* 테스트/디버깅용 최소 노출 */
window.__fontPractice = {
  get state() { return state; },
  get cells() { return cells; },
  get size() { return { ...canvasSize }; },
  analyze,
  setItem,
  clearInk
};
