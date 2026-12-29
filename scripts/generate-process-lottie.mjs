// Generates the four "How we run the work" Lottie scenes (light + dark twins).
// Run: node scripts/generate-process-lottie.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const OUT_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../public/lottie",
);

const TOTAL = 180;
const WIDTH = 600;
const HEIGHT = 300;

const EASES = {
  out: { i: { x: 0.16, y: 1 }, o: { x: 0.3, y: 0 } },
  inOut: { i: { x: 0.42, y: 1 }, o: { x: 0.58, y: 0 } },
  in: { i: { x: 0.7, y: 0 }, o: { x: 0.84, y: 0 } },
  linear: { i: { x: 0.5, y: 0.5 }, o: { x: 0.5, y: 0.5 } },
};

const hexToRgb = (hex) => {
  const h = hex.replace("#", "");
  return [0, 2, 4].map((i) => Math.round((parseInt(h.slice(i, i + 2), 16) / 255) * 10000) / 10000);
};

const THEMES = {
  light: {
    ink: "#002881",
    accent: "#b8502c",
    flame: "#da0000",
    person: "#8b98ad",
    bar: "#cdd4e0",
    card: "#ffffff",
    soft: "#fbeee8",
    line: "#dcd6c9",
    track: "#dcd6c9",
    badgeInk: "#ffffff",
  },
  dark: {
    ink: "#7a93f2",
    accent: "#ff9a7c",
    flame: "#ff7a70",
    person: "#5f7392",
    bar: "#2c3d59",
    card: "#111b2e",
    soft: "#2a1b18",
    line: "#223350",
    track: "#223350",
    badgeInk: "#1a0d08",
  },
};

const prop = (value) => ({ a: 0, k: value });

const anim = (keyframes) => ({
  a: 1,
  k: keyframes.map((kf, index) => {
    const isLast = index === keyframes.length - 1;
    const dims = kf.s.length;
    const frame = { t: kf.t, s: kf.s };
    if (!isLast && !kf.hold) {
      const e = EASES[kf.ease ?? "inOut"];
      frame.i = { x: Array(dims).fill(e.i.x), y: Array(dims).fill(e.i.y) };
      frame.o = { x: Array(dims).fill(e.o.x), y: Array(dims).fill(e.o.y) };
    }
    if (kf.hold) frame.h = 1;
    return frame;
  }),
});

const groupTransform = () => ({
  ty: "tr",
  p: prop([0, 0]),
  a: prop([0, 0]),
  s: prop([100, 100]),
  r: prop(0),
  o: prop(100),
});

const fill = (hex) => ({
  ty: "fl",
  c: prop([...hexToRgb(hex), 1]),
  o: prop(100),
  r: 1,
  bm: 0,
  nm: "fill",
});

const stroke = (hex, width) => ({
  ty: "st",
  c: prop([...hexToRgb(hex), 1]),
  o: prop(100),
  w: prop(width),
  lc: 2,
  lj: 2,
  ml: 4,
  bm: 0,
  nm: "stroke",
});

const trim = (endAnim) => ({
  ty: "tm",
  s: prop(0),
  e: endAnim,
  o: prop(0),
  m: 1,
  ix: 1,
  nm: "trim",
});

const wrapGroup = (items) => ({
  ty: "gr",
  nm: "group",
  np: 3,
  cix: 2,
  bm: 0,
  ix: 1,
  mn: "ADBE Vector Group",
  hd: false,
  it: [...items, groupTransform()],
});

const rectShape = (w, h, r = 0) => ({
  ty: "rc",
  d: 1,
  s: prop([w, h]),
  p: prop([0, 0]),
  r: prop(r),
  nm: "rect",
});

const ellipseShape = (w, h) => ({
  ty: "el",
  d: 1,
  s: prop([w, h]),
  p: prop([0, 0]),
  nm: "ellipse",
});

const pathShape = (points, closed = false, inTangents, outTangents) => {
  const n = points.length;
  return {
    ty: "sh",
    d: 1,
    ks: {
      a: 0,
      k: {
        i: inTangents ?? Array.from({ length: n }, () => [0, 0]),
        o: outTangents ?? Array.from({ length: n }, () => [0, 0]),
        v: points,
        c: closed,
      },
    },
    nm: "path",
  };
};

const grpRect = ({ w, h, r = 0, fill: fillColor, stroke: strokeColor, sw = 0 }) => {
  const items = [rectShape(w, h, r)];
  if (fillColor) items.push(fill(fillColor));
  if (strokeColor) items.push(stroke(strokeColor, sw));
  return wrapGroup(items);
};

const grpEllipse = ({ w, h, fill: fillColor, stroke: strokeColor, sw = 0 }) => {
  const items = [ellipseShape(w, h)];
  if (fillColor) items.push(fill(fillColor));
  if (strokeColor) items.push(stroke(strokeColor, sw));
  return wrapGroup(items);
};

const grpPath = ({ points, closed = false, stroke: strokeColor, sw = 3, trimEnd }) => {
  const items = [pathShape(points, closed)];
  if (trimEnd) items.push(trim(trimEnd));
  if (strokeColor) items.push(stroke(strokeColor, sw));
  return wrapGroup(items);
};

let layerIndex = 0;
const makeLayer = (name, groups, opts = {}) => ({
  ddd: 0,
  ind: ++layerIndex,
  ty: 4,
  nm: name,
  sr: 1,
  ks: {
    o: opts.o ?? prop(100),
    r: opts.r ?? prop(0),
    p: opts.p ?? prop([0, 0, 0]),
    a: prop([0, 0, 0]),
    s: opts.s ?? prop([100, 100, 100]),
  },
  ao: 0,
  shapes: groups,
  ip: 0,
  op: TOTAL,
  st: 0,
  bm: 0,
});

// Opacity helper: fade in at inT, hold, fade out to the loop end.
const fade = (inT = 0, inDur = 14, peak = 100, outT = 168, outDur = 10) =>
  anim([
    { t: inT, s: [0] },
    { t: inT + inDur, s: [peak] },
    { t: outT, s: [peak] },
    { t: outT + outDur, s: [0] },
  ]);

const withFade = (mids, outT = 168, outDur = 10) => anim([...mids, { t: outT, s: [mids[mids.length - 1].s[0]] }, { t: outT + outDur, s: [0] }]);

const popScale = (inT, from = 0, peak = 112, to = 100) => anim([
  { t: 0, s: [from, from, 100] },
  { t: inT, s: [from, from, 100], ease: "out" },
  { t: inT + 10, s: [peak, peak, 100], ease: "inOut" },
  { t: inT + 18, s: [to, to, 100] },
]);

const popFade = (inT, outT = 168, outDur = 10) =>
  anim([
    { t: 0, s: [0] },
    { t: inT, s: [0] },
    { t: inT + 8, s: [100] },
    { t: outT, s: [100] },
    { t: outT + outDur, s: [0] },
  ]);

/* ------------------------------------------------------------------ */
/* Scene 1 — Scope: a brief sheet gets its checklist and scope brackets */
/* ------------------------------------------------------------------ */
function sceneScope(T) {
  layerIndex = 0;
  const layers = [];
  const sheet = { x: 300, y: 148, w: 196, h: 224 };

  // Scope brackets around the sheet
  const bx = 184;
  const by = 18;
  const bw = 232;
  const bh = 260;
  const arm = 20;
  const bracketsRel = [
    [[bx, by + arm], [bx, by], [bx + arm, by]],
    [[bx + bw - arm, by], [bx + bw, by], [bx + bw, by + arm]],
    [[bx + bw, by + bh - arm], [bx + bw, by + bh], [bx + bw - arm, by + bh]],
    [[bx + arm, by + bh], [bx, by + bh], [bx, by + bh - arm]],
  ].map((pts) => pts.map(([x, y]) => [x - sheet.x, y - sheet.y]));
  layers.push(
    makeLayer(
      "scope-brackets",
      bracketsRel.map((pts) => grpPath({ points: pts, stroke: T.accent, sw: 3 })),
      {
        p: prop([sheet.x, sheet.y, 0]),
        s: anim([
          { t: 112, s: [110, 110, 100], ease: "out" },
          { t: 140, s: [100, 100, 100], ease: "out" },
        ]),
        o: fade(112, 18),
      },
    ),
  );

  // Rows ---------------------------------------------------------------
  const rows = [
    { y: 118, w: 100 },
    { y: 158, w: 84 },
    { y: 198, w: 94 },
  ];
  const tick = [[-4.6, 0.8], [-1.4, 4.3], [5.2, -4.4]];
  rows.forEach((row, index) => {
    const enter = 24 + index * 12;
    layers.push(
      makeLayer(
        `label-${index + 1}`,
        [grpRect({ w: row.w, h: 10, r: 5, fill: T.bar })],
        { p: prop([262 + row.w / 2, row.y, 0]), o: fade(enter, 14) },
      ),
    );
    layers.push(
      makeLayer(
        `tick-${index + 1}`,
        [
          grpPath({
            points: tick,
            stroke: T.flame,
            sw: 3,
            trimEnd: anim([
              { t: 42 + index * 14, s: [0], ease: "inOut" },
              { t: 58 + index * 14, s: [100], ease: "inOut" },
            ]),
          }),
        ],
        {
          p: prop([240, row.y, 0]),
          o: anim([
            { t: 0, s: [100] },
            { t: 168, s: [100] },
            { t: 178, s: [0] },
          ]),
        },
      ),
    );
    layers.push(
      makeLayer(
        `checkbox-${index + 1}`,
        [grpRect({ w: 20, h: 20, r: 4, fill: T.card, stroke: T.ink, sw: 2.5 })],
        { p: prop([240, row.y, 0]), o: fade(enter - 8, 12) },
      ),
    );
  });

  // Header mark + rule
  layers.push(
    makeLayer("sheet-header", [grpRect({ w: 64, h: 10, r: 5, fill: T.accent })], {
      p: prop([256, 72, 0]),
      o: fade(12, 12),
    }),
  );
  layers.push(
    makeLayer("sheet-rule", [grpRect({ w: 144, h: 2, fill: T.line })], {
      p: prop([300, 94, 0]),
      o: fade(16, 12),
    }),
  );

  // Sheet + flame offset shadow
  layers.push(
    makeLayer("sheet", [grpRect({ ...sheet, r: 8, fill: T.card, stroke: T.ink, sw: 3 })], {
      p: anim([
        { t: 0, s: [sheet.x, sheet.y + 14, 0], ease: "out" },
        { t: 14, s: [sheet.x, sheet.y, 0], ease: "out" },
      ]),
      o: fade(0, 12),
    }),
  );
  layers.push(
    makeLayer("sheet-shadow", [grpRect({ ...sheet, r: 8, fill: T.flame })], {
      p: anim([
        { t: 0, s: [sheet.x + 12, sheet.y + 26, 0], ease: "out" },
        { t: 14, s: [sheet.x + 12, sheet.y + 12, 0], ease: "out" },
      ]),
      o: fade(0, 12),
    }),
  );

  return layers;
}

/* ------------------------------------------------------------------ */
/* Scene 2 — Select: candidate cards get scanned and two are chosen    */
/* ------------------------------------------------------------------ */
function sceneSelect(T) {
  layerIndex = 0;
  const layers = [];
  const tiles = [0, 1, 2, 3, 4].map((index) => ({
    x: 300 + (index - 2) * 96,
    y: 150,
    chosen: index === 1 || index === 3,
  }));

  // scan bar
  layers.push(
    makeLayer("scan", [grpRect({ w: 3, h: 116, r: 1.5, fill: T.flame })], {
      p: anim([
        { t: 36, s: [64, 150, 0], ease: "inOut" },
        { t: 98, s: [536, 150, 0], ease: "inOut" },
      ]),
      o: anim([
        { t: 0, s: [0] },
        { t: 34, s: [0] },
        { t: 42, s: [100] },
        { t: 88, s: [100] },
        { t: 98, s: [0] },
        { t: 178, s: [0] },
      ]),
    }),
  );

  tiles.forEach((tile, index) => {
    if (tile.chosen) {
      layers.push(
        makeLayer(
          `badge-check-${index}`,
          [
            grpPath({
              points: [[-4.2, 0.5], [-1.2, 3.8], [4.6, -3.7]],
              stroke: T.badgeInk,
              sw: 2.6,
              trimEnd: anim([
                { t: 114, s: [0], ease: "inOut" },
                { t: 130, s: [100], ease: "inOut" },
              ]),
            }),
          ],
          {
            p: prop([tile.x + 26, tile.y - 34, 0]),
            o: anim([
              { t: 0, s: [100] },
              { t: 168, s: [100] },
              { t: 178, s: [0] },
            ]),
          },
        ),
      );
      layers.push(
        makeLayer(`badge-${index}`, [grpEllipse({ w: 24, h: 24, fill: T.flame })], {
          p: prop([tile.x + 26, tile.y - 34, 0]),
          s: popScale(104, 0, 112, 100),
          o: popFade(104),
        }),
      );
    }

    // person head + shoulders
    const head = makeLayer(
      `head-${index}`,
      [grpEllipse({ w: 22, h: 22, fill: T.person })],
      {
        p: prop([tile.x, tile.y - 14, 0]),
        s: anim([
          { t: 0, s: [92, 92, 100] },
          { t: 6 + index * 8, s: [92, 92, 100], ease: "out" },
          { t: 24 + index * 8, s: [100, 100, 100] },
        ]),
        o: tile.chosen
          ? fade(6 + index * 8, 16)
          : withFade([
              { t: 0, s: [0] },
              { t: 6 + index * 8, s: [0] },
              { t: 22 + index * 8, s: [100] },
              { t: 98, s: [100] },
              { t: 114, s: [32] },
            ]),
      },
    );
    const shoulders = makeLayer(
      `shoulders-${index}`,
      [grpRect({ w: 40, h: 18, r: 9, fill: T.person })],
      {
        p: prop([tile.x, tile.y + 17, 0]),
        s: anim([
          { t: 0, s: [92, 92, 100] },
          { t: 6 + index * 8, s: [92, 92, 100], ease: "out" },
          { t: 24 + index * 8, s: [100, 100, 100] },
        ]),
        o: head.ks.o,
      },
    );
    layers.push(head, shoulders);

    if (tile.chosen) {
      layers.push(
        makeLayer(
          `chosen-${index}`,
          [grpRect({ w: 78, h: 92, r: 8, fill: T.soft, stroke: T.accent, sw: 3 })],
          {
            p: prop([tile.x, tile.y, 0]),
            s: anim([
              { t: 96, s: [96, 96, 100], ease: "out" },
              { t: 110, s: [104, 104, 100], ease: "inOut" },
              { t: 120, s: [100, 100, 100] },
            ]),
            o: anim([
              { t: 0, s: [0] },
              { t: 94, s: [0] },
              { t: 106, s: [100] },
              { t: 168, s: [100] },
              { t: 178, s: [0] },
            ]),
          },
        ),
      );
    }

    // base card
    layers.push(
      makeLayer(
        `tile-${index}`,
        [grpRect({ w: 78, h: 92, r: 8, fill: T.card, stroke: T.ink, sw: 2.5 })],
        {
          p: anim([
            { t: 0, s: [tile.x, tile.y + 14, 0] },
            { t: 6 + index * 8, s: [tile.x, tile.y + 14, 0], ease: "out" },
            { t: 24 + index * 8, s: [tile.x, tile.y, 0] },
          ]),
          o: tile.chosen
            ? fade(6 + index * 8, 16)
            : withFade([
                { t: 0, s: [0] },
                { t: 6 + index * 8, s: [0] },
                { t: 22 + index * 8, s: [100] },
                { t: 98, s: [100] },
                { t: 114, s: [32] },
              ]),
        },
      ),
    );
  });

  return layers;
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Onboard: people and lines connect into a signed SOP sheet */
/* ------------------------------------------------------------------ */
function sceneOnboard(T) {
  layerIndex = 0;
  const layers = [];
  const doc = { x: 318, y: 150, w: 176, h: 206 };

  // badge stamp
  const badge = { x: 432, y: 222 };
  layers.push(
    makeLayer(
      "badge-check",
      [
        grpPath({
          points: [[-9, 1], [-3, 7], [10, -8]],
          stroke: T.badgeInk,
          sw: 4.5,
          trimEnd: anim([
            { t: 136, s: [0], ease: "inOut" },
            { t: 154, s: [100], ease: "inOut" },
          ]),
        }),
      ],
      {
        p: prop([badge.x, badge.y, 0]),
        o: anim([
          { t: 0, s: [100] },
          { t: 168, s: [100] },
          { t: 178, s: [0] },
        ]),
      },
    ),
  );
  layers.push(
    makeLayer("badge", [grpEllipse({ w: 58, h: 58, fill: T.flame })], {
      p: prop([badge.x, badge.y, 0]),
      r: anim([
        { t: 0, s: [-20] },
        { t: 122, s: [-20], ease: "out" },
        { t: 138, s: [-8], ease: "out" },
      ]),
      s: popScale(122, 0, 112, 100),
      o: popFade(122),
    }),
  );

  // connector lines from people to document
  const line1 = [[118, 104], [174, 104], [174, 140], [228, 140]];
  const line2 = [[118, 196], [174, 196], [174, 160], [228, 160]];
  [line1, line2].forEach((points, index) => {
    layers.push(
      makeLayer(
        `connector-${index + 1}`,
        [
          grpPath({
            points,
            stroke: T.ink,
            sw: 2.5,
            trimEnd: anim([
              { t: 90 + index * 8, s: [0], ease: "inOut" },
              { t: 124 + index * 8, s: [100], ease: "inOut" },
            ]),
          }),
        ],
        {
          o: anim([
            { t: 0, s: [100] },
            { t: 168, s: [100] },
            { t: 178, s: [0] },
          ]),
        },
      ),
    );
  });

  // people nodes
  [104, 196].forEach((y, index) => {
    const enter = 66 + index * 10;
    const pAnim = anim([
      { t: 0, s: [70, y + 10, 0] },
      { t: enter, s: [70, y + 10, 0], ease: "out" },
      { t: enter + 20, s: [96, y, 0] },
    ]);
    const oAnim = fade(enter, 16);
    layers.push(
      makeLayer(
        `node-ring-${index}`,
        [grpEllipse({ w: 14, h: 14, fill: T.accent })],
        { p: prop([96, y, 0]), o: oAnim },
      ),
    );
    layers.push(
      makeLayer(
        `node-${index}`,
        [grpEllipse({ w: 40, h: 40, fill: T.soft, stroke: T.accent, sw: 2.5 })],
        { p: pAnim, o: oAnim },
      ),
    );
  });

  // checklist rows
  const rows = [
    { y: 122, w: 92 },
    { y: 158, w: 78 },
    { y: 194, w: 86 },
  ];
  const tick = [[-4.2, 0.7], [-1.2, 3.9], [4.8, -4]];
  rows.forEach((row, index) => {
    const enter = 26 + index * 12;
    layers.push(
      makeLayer(
        `label-${index + 1}`,
        [grpRect({ w: row.w, h: 9, r: 4.5, fill: T.bar })],
        { p: prop([276 + row.w / 2, row.y, 0]), o: fade(enter, 14) },
      ),
    );
    layers.push(
      makeLayer(
        `tick-${index + 1}`,
        [
          grpPath({
            points: tick,
            stroke: T.flame,
            sw: 3,
            trimEnd: anim([
              { t: 44 + index * 14, s: [0], ease: "inOut" },
              { t: 60 + index * 14, s: [100], ease: "inOut" },
            ]),
          }),
        ],
        {
          p: prop([254, row.y, 0]),
          o: anim([
            { t: 0, s: [100] },
            { t: 168, s: [100] },
            { t: 178, s: [0] },
          ]),
        },
      ),
    );
    layers.push(
      makeLayer(
        `checkbox-${index + 1}`,
        [grpRect({ w: 18, h: 18, r: 4, fill: T.card, stroke: T.ink, sw: 2.5 })],
        { p: prop([254, row.y, 0]), o: fade(enter - 6, 12) },
      ),
    );
  });

  // title bar, clip, document, shadow
  layers.push(
    makeLayer("doc-title", [grpRect({ w: 72, h: 10, r: 5, fill: T.accent })], {
      p: prop([290, 86, 0]),
      o: fade(14, 12),
    }),
  );
  layers.push(
    makeLayer("doc-clip", [grpRect({ w: 64, h: 20, r: 6, fill: T.ink })], {
      p: prop([doc.x, 47, 0]),
      o: fade(8, 12),
    }),
  );
  layers.push(
    makeLayer("doc", [grpRect({ ...doc, r: 8, fill: T.card, stroke: T.ink, sw: 3 })], {
      p: anim([
        { t: 0, s: [doc.x, doc.y + 14, 0], ease: "out" },
        { t: 14, s: [doc.x, doc.y, 0], ease: "out" },
      ]),
      o: fade(0, 12),
    }),
  );
  layers.push(
    makeLayer("doc-shadow", [grpRect({ ...doc, r: 8, fill: T.flame })], {
      p: anim([
        { t: 0, s: [doc.x + 12, doc.y + 26, 0], ease: "out" },
        { t: 14, s: [doc.x + 12, doc.y + 12, 0], ease: "out" },
      ]),
      o: fade(0, 12),
    }),
  );

  return layers;
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Run & review: a review loop with a filling progress ring  */
/* ------------------------------------------------------------------ */
const polar = (deg, radius) => {
  const rad = (deg * Math.PI) / 180;
  return [Math.cos(rad) * radius, Math.sin(rad) * radius];
};

const arcPoints = (startDeg, endDeg, radius, steps = 28) => {
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    pts.push(polar(startDeg + ((endDeg - startDeg) * i) / steps, radius));
  }
  return pts;
};

const arrowHead = (endDeg, radius, spread = 10, halfWidth = 8.5) => {
  const tip = polar(endDeg + spread, radius);
  const base = polar(endDeg, radius);
  const tangent = [-Math.sin((endDeg * Math.PI) / 180), Math.cos((endDeg * Math.PI) / 180)];
  const normal = [-tangent[1], tangent[0]];
  return [
    tip,
    [base[0] + normal[0] * halfWidth, base[1] + normal[1] * halfWidth],
    [base[0] - normal[0] * halfWidth, base[1] - normal[1] * halfWidth],
  ];
};

function sceneReview(T) {
  layerIndex = 0;
  const layers = [];
  const center = [300, 150, 0];

  const spin = anim([
    { t: 0, s: [0], ease: "linear" },
    { t: TOTAL, s: [180], ease: "linear" },
  ]);
  const ringFade = fade(0, 16);

  // cycle: two arcs + arrowheads, rotating slowly (180° = identical at 2-fold symmetry)
  const arcs = [
    { start: 198, end: 322 },
    { start: 18, end: 142 },
  ];
  arcs.forEach((arc, index) => {
    layers.push(
      makeLayer(
        `arrow-head-${index + 1}`,
        [wrapGroup([pathShape(arrowHead(arc.end, 84), true), fill(T.ink)])],
        { p: prop(center), r: spin, o: ringFade },
      ),
    );
    layers.push(
      makeLayer(
        `arc-${index + 1}`,
        [grpPath({ points: arcPoints(arc.start, arc.end, 84), stroke: T.ink, sw: 4 })],
        { p: prop(center), r: spin, o: ringFade },
      ),
    );
  });

  // pulse ring after the review completes
  layers.push(
    makeLayer("pulse", [grpEllipse({ w: 112, h: 112, stroke: T.accent, sw: 2.5 })], {
      p: prop(center),
      s: anim([
        { t: 130, s: [88, 88, 100], ease: "out" },
        { t: 168, s: [132, 132, 100], ease: "out" },
      ]),
      o: anim([
        { t: 0, s: [0] },
        { t: 130, s: [0] },
        { t: 138, s: [48] },
        { t: 168, s: [0] },
        { t: 178, s: [0] },
      ]),
    }),
  );

  // check mark in the middle
  layers.push(
    makeLayer(
      "check",
      [
        grpPath({
          points: [[-16, 2], [-5, 13], [18, -13]],
          stroke: T.flame,
          sw: 5.5,
          trimEnd: anim([
            { t: 112, s: [0], ease: "inOut" },
            { t: 136, s: [100], ease: "inOut" },
          ]),
        }),
      ],
      {
        p: prop(center),
        s: anim([
          { t: 0, s: [72, 72, 100] },
          { t: 108, s: [72, 72, 100], ease: "out" },
          { t: 122, s: [106, 106, 100], ease: "inOut" },
          { t: 132, s: [100, 100, 100] },
        ]),
        o: fade(104, 12),
      },
    ),
  );

  // progress ring
  layers.push(
    makeLayer(
      "progress-ring",
      [
        wrapGroup([
          ellipseShape(104, 104),
          trim(
            anim([
              { t: 20, s: [0], ease: "inOut" },
              { t: 116, s: [100], ease: "inOut" },
            ]),
          ),
          stroke(T.flame, 6),
        ]),
      ],
      { p: prop(center), r: prop(-90), o: fade(14, 16) },
    ),
  );
  layers.push(
    makeLayer("progress-track", [grpEllipse({ w: 104, h: 104, stroke: T.track, sw: 3 })], {
      p: prop(center),
      o: fade(6, 16),
    }),
  );

  return layers;
}

/* ------------------------------------------------------------------ */
/* Scene 5 — Supervision: one supervisor above three checked workers   */
/* ------------------------------------------------------------------ */
function sceneSupervision(T) {
  layerIndex = 0;
  const layers = [];
  const supervisor = { x: 300, y: 86 };
  const workers = [
    { x: 180, enter: 12, lineStart: 82, lineDur: 18, badgeIn: 100, checkIn: 110 },
    { x: 300, enter: 19, lineStart: 70, lineDur: 16, badgeIn: 86, checkIn: 96 },
    { x: 420, enter: 26, lineStart: 94, lineDur: 18, badgeIn: 112, checkIn: 122 },
  ];

  // worker badges + checks
  workers.forEach((worker, index) => {
    layers.push(
      makeLayer(
        `badge-check-${index}`,
        [
          grpPath({
            points: [[-4.2, 0.5], [-1.2, 3.8], [4.6, -3.7]],
            stroke: T.badgeInk,
            sw: 2.6,
            trimEnd: anim([
              { t: worker.checkIn, s: [0], ease: "inOut" },
              { t: worker.checkIn + 16, s: [100], ease: "inOut" },
            ]),
          }),
        ],
        {
          p: prop([worker.x + 30, 174, 0]),
          o: anim([
            { t: 0, s: [100] },
            { t: 168, s: [100] },
            { t: 178, s: [0] },
          ]),
        },
      ),
    );
    layers.push(
      makeLayer(`badge-${index}`, [grpEllipse({ w: 24, h: 24, fill: T.flame })], {
        p: prop([worker.x + 30, 174, 0]),
        s: popScale(worker.badgeIn, 0, 112, 100),
        o: popFade(worker.badgeIn),
      }),
    );
  });

  // supervisor-to-worker connectors
  const connectors = [
    { points: [[258, 108], [180, 108], [180, 162]] },
    { points: [[300, 126], [300, 162]] },
    { points: [[342, 108], [420, 108], [420, 162]] },
  ];
  connectors.forEach((connector, index) => {
    const worker = workers[index];
    layers.push(
      makeLayer(
        `connector-${index}`,
        [
          grpPath({
            points: connector.points,
            stroke: T.ink,
            sw: 2.5,
            trimEnd: anim([
              { t: worker.lineStart, s: [0], ease: "inOut" },
              { t: worker.lineStart + worker.lineDur, s: [100], ease: "inOut" },
            ]),
          }),
        ],
        {
          o: anim([
            { t: 0, s: [100] },
            { t: 168, s: [100] },
            { t: 178, s: [0] },
          ]),
        },
      ),
    );
  });

  // workers: head, shoulders, tile
  workers.forEach((worker, index) => {
    const { x, enter } = worker;
    const slide = (targetY) =>
      anim([
        { t: 0, s: [x, targetY + 10, 0] },
        { t: enter, s: [x, targetY + 10, 0], ease: "out" },
        { t: enter + 18, s: [x, targetY, 0] },
      ]);
    const opacity = fade(enter, 14);
    layers.push(
      makeLayer(`worker-head-${index}`, [grpEllipse({ w: 22, h: 22, fill: T.person })], {
        p: slide(194),
        o: opacity,
      }),
    );
    layers.push(
      makeLayer(
        `worker-shoulders-${index}`,
        [grpRect({ w: 40, h: 18, r: 9, fill: T.person })],
        { p: slide(225), o: opacity },
      ),
    );
    layers.push(
      makeLayer(
        `worker-tile-${index}`,
        [grpRect({ w: 84, h: 92, r: 8, fill: T.card, stroke: T.ink, sw: 2.5 })],
        { p: slide(208), o: opacity },
      ),
    );
  });

  // supervisor: head, shoulders, tile
  const supervisorSlide = (targetY) =>
    anim([
      { t: 0, s: [supervisor.x, targetY + 12, 0], ease: "out" },
      { t: 14, s: [supervisor.x, targetY, 0] },
    ]);
  const supervisorFade = fade(0, 12);
  layers.push(
    makeLayer("supervisor-head", [grpEllipse({ w: 22, h: 22, fill: T.accent })], {
      p: supervisorSlide(76),
      o: supervisorFade,
    }),
  );
  layers.push(
    makeLayer(
      "supervisor-shoulders",
      [grpRect({ w: 42, h: 18, r: 9, fill: T.accent })],
      { p: supervisorSlide(102), o: supervisorFade },
    ),
  );
  layers.push(
    makeLayer(
      "supervisor-tile",
      [grpRect({ w: 84, h: 80, r: 8, fill: T.soft, stroke: T.accent, sw: 3 })],
      { p: supervisorSlide(86), o: supervisorFade },
    ),
  );
  layers.push(
    makeLayer("pulse", [grpEllipse({ w: 112, h: 112, stroke: T.accent, sw: 2.5 })], {
      p: prop([supervisor.x, supervisor.y, 0]),
      s: anim([
        { t: 26, s: [84, 84, 100], ease: "out" },
        { t: 62, s: [126, 126, 100], ease: "out" },
      ]),
      o: anim([
        { t: 0, s: [0] },
        { t: 26, s: [0] },
        { t: 36, s: [48] },
        { t: 62, s: [0] },
        { t: 178, s: [0] },
      ]),
    }),
  );

  return layers;
}

const SCENES = [
  { id: "process-step-1", name: "Process 1 — Scope", build: sceneScope },
  { id: "process-step-2", name: "Process 2 — Select", build: sceneSelect },
  { id: "process-step-3", name: "Process 3 — Onboard", build: sceneOnboard },
  { id: "process-step-4", name: "Process 4 — Review", build: sceneReview },
  { id: "process-supervision", name: "Process 5 — Supervision", build: sceneSupervision },
];

fs.mkdirSync(OUT_DIR, { recursive: true });
for (const themeName of ["light", "dark"]) {
  const T = THEMES[themeName];
  for (const scene of SCENES) {
    const layers = scene.build(T);
    const doc = {
      v: "5.7.4",
      fr: 60,
      ip: 0,
      op: TOTAL,
      w: WIDTH,
      h: HEIGHT,
      nm: `${scene.name} (${themeName})`,
      ddd: 0,
      assets: [],
      layers,
    };
    const fileName = `${scene.id}${themeName === "dark" ? "-dark" : ""}.json`;
    fs.writeFileSync(path.join(OUT_DIR, fileName), JSON.stringify(doc));
    console.log("wrote", fileName, `(${JSON.stringify(doc).length} bytes, ${layers.length} layers)`);
  }
}
