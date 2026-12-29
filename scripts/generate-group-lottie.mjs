#!/usr/bin/env node
/**
 * Generate deterministic Lottie JSON scenes for Sigma Talenta Group.
 *
 *   node scripts/generate-group-lottie.mjs          # write files
 *   node scripts/generate-group-lottie.mjs --check  # verify committed files are in sync
 *
 * The authored light 404 artwork (`lost-page.json`) keeps its geometry; its
 * dark twin is produced by remapping the palette below. Future scenes
 * (group network, brand card motifs) are added as new builders in this file
 * so every JSON file stays reproducible without extra dependencies.
 */
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT_DIR = path.join(ROOT, "public", "lottie");

const round3 = (value) => Math.round(value * 1000) / 1000;

/** Lottie stores colours as 0..1 rgba floats, rounded to 3 decimals. */
function hexToRgba(hex) {
  const value = hex.replace("#", "");
  if (!/^[0-9a-fA-F]{6}$/.test(value)) {
    throw new Error(`Invalid hex colour: ${hex}`);
  }
  const channels = [0, 2, 4].map((index) =>
    round3(parseInt(value.slice(index, index + 2), 16) / 255),
  );
  return [...channels, 1];
}

function rgbaToHex(rgba) {
  return `#${rgba
    .slice(0, 3)
    .map((channel) => Math.round(channel * 255).toString(16).padStart(2, "0"))
    .join("")}`;
}

/** Dark twin palette for the 404 lost-page artwork (light -> dark). */
const LOST_PAGE_DARK_PALETTE = new Map([
  ["#1e40af", "#7A93F2"], // diamond blue  -> group blue (dark)
  ["#b3261e", "#FF9A7C"], // diamond red   -> Manpower accent (dark)
  ["#0d6f86", "#6BD6E8"], // diamond aqua  -> Hospitality accent (dark)
  ["#0f6b52", "#93DDC0"], // ring + shadow -> emerald (dark)
]);

/**
 * Recolour every Lottie shape colour (`c.k` rgba array, 3 or 4 channels).
 * Any colour missing from the palette throws so a new shape can never ship
 * with a stale light colour in the dark twin.
 */
function recolorAnimation(node, palette) {
  let replaced = 0;

  const visit = (value) => {
    if (Array.isArray(value)) {
      value.forEach(visit);
      return;
    }
    if (!value || typeof value !== "object") return;

    for (const [key, child] of Object.entries(value)) {
      if (
        key === "c" &&
        child &&
        typeof child === "object" &&
        Array.isArray(child.k) &&
        child.k.length >= 3 &&
        child.k.length <= 4 &&
        child.k.every((channel) => typeof channel === "number")
      ) {
        const source = rgbaToHex(child.k);
        const target = palette.get(source);
        if (!target) {
          throw new Error(`No dark palette entry for ${source}`);
        }
        const next = hexToRgba(target);
        child.k = child.k.length === 4 ? next : next.slice(0, 3);
        replaced += 1;
      } else {
        visit(child);
      }
    }
  };

  visit(node);
  return replaced;
}

async function buildLostPageDark() {
  const source = JSON.parse(
    await readFile(path.join(OUT_DIR, "lost-page.json"), "utf8"),
  );
  const data = JSON.parse(JSON.stringify(source));
  const replaced = recolorAnimation(data, LOST_PAGE_DARK_PALETTE);
  if (replaced !== 5) {
    throw new Error(`Expected 5 colours in lost-page.json, replaced ${replaced}`);
  }
  return data;
}

/* ------------------------------------------------------------------ */
/* Scene helpers (60fps; layers listed top-most first)                */
/* ------------------------------------------------------------------ */

const FPS = 60;
const EASE_IN = { x: 0.667, y: 1 };
const EASE_OUT = { x: 0.333, y: 0 };

const still = (value) => ({ a: 0, k: value });

function keyframed(dimensions, frames) {
  return {
    a: 1,
    k: frames.map(([time, values], index) => {
      const frame = { t: time, s: values };
      if (index < frames.length - 1) {
        frame.i = {
          x: Array(dimensions).fill(EASE_IN.x),
          y: Array(dimensions).fill(EASE_IN.y),
        };
        frame.o = {
          x: Array(dimensions).fill(EASE_OUT.x),
          y: Array(dimensions).fill(EASE_OUT.y),
        };
      }
      return frame;
    }),
  };
}

const ellipseShape = (name, [width, height], [x, y] = [0, 0]) => ({
  ty: "el",
  nm: name,
  d: 1,
  s: still([width, height]),
  p: still([x, y]),
});

function pathShape(
  name,
  vertices,
  { inTangents, outTangents, closed = false } = {},
) {
  const zeros = vertices.map(() => [0, 0]);
  return {
    ty: "sh",
    nm: name,
    ks: {
      a: 0,
      k: {
        c: closed,
        v: vertices,
        i: inTangents ?? zeros,
        o: outTangents ?? zeros,
      },
    },
  };
}

const fillStyle = (name, hex) => ({
  ty: "fl",
  nm: name,
  c: still(hexToRgba(hex)),
  o: still(100),
  r: 1,
});

const strokeStyle = (name, hex, width) => ({
  ty: "st",
  nm: name,
  c: still(hexToRgba(hex)),
  o: still(100),
  w: still(width),
  lc: 2,
  lj: 2,
  ml: 4,
});

const trimStyle = (name, start, end) => ({
  ty: "tm",
  nm: name,
  s: still(0),
  e: keyframed(1, [
    [start, [0]],
    [end, [100]],
  ]),
  o: still(0),
  m: 1,
});

const transformItem = () => ({
  ty: "tr",
  nm: "transform",
  p: still([0, 0]),
  a: still([0, 0]),
  s: still([100, 100]),
  r: still(0),
  o: still(100),
});

const shapeGroup = (name, items) => ({
  ty: "gr",
  nm: name,
  it: [...items, transformItem()],
});

function shapeLayer(
  ind,
  name,
  shapes,
  {
    position = [0, 0],
    opacity = still(100),
    scale = still([100, 100, 100]),
    op = 240,
  } = {},
) {
  return {
    ddd: 0,
    ind,
    ty: 4,
    nm: name,
    sr: 1,
    ks: {
      o: opacity,
      r: still(0),
      p: still([position[0], position[1], 0]),
      a: still([0, 0, 0]),
      s: scale,
    },
    ao: 0,
    shapes,
    ip: 0,
    op,
    st: 0,
    bm: 0,
  };
}

/* ------------------------------------------------------------------ */
/* Batch 2 — signature scene: "one group, three specialist brands"    */
/* ------------------------------------------------------------------ */

const GROUP_NETWORK_OP = 240; // 4s @ 60fps
export const GROUP_NETWORK_STATIC_FRAME = 200;

const GROUP_NETWORK_PALETTES = {
  // The Why band is always deep pine (#12332C), so the "light" twin
  // uses the on-dark readable palette (see docs/lottie-enhancement-plan.md A5).
  light: {
    nodeOuter: "#9FD8C0",
    connector: "#9FD8C0",
    core: "#9FD8C0",
    inner: "#7A93F2",
    endpoints: ["#BF8A1E", "#D97557", "#17A1B3"],
  },
  dark: {
    nodeOuter: "#93DDC0",
    connector: "#B6EAD6",
    core: "#93DDC0",
    inner: "#7A93F2",
    endpoints: ["#F0C87E", "#FFC0AB", "#9FE7F1"],
  },
};

function buildGroupNetwork(theme) {
  const palette = GROUP_NETWORK_PALETTES[theme];
  const fadeInAndOut = keyframed(1, [
    [0, [0]],
    [20, [100]],
    [216, [100]],
    [240, [0]],
  ]);
  const fadeOut = keyframed(1, [
    [0, [100]],
    [216, [100]],
    [240, [0]],
  ]);

  const layers = [];
  let ind = 1;

  const endpoints = [
    {
      name: "endpoint-professional",
      position: [150, 100],
      start: 150,
      end: 168,
      color: palette.endpoints[0],
    },
    {
      name: "endpoint-manpower",
      position: [450, 100],
      start: 158,
      end: 176,
      color: palette.endpoints[1],
    },
    {
      name: "endpoint-hospitality",
      position: [300, 250],
      start: 166,
      end: 184,
      color: palette.endpoints[2],
    },
  ];

  for (const endpoint of endpoints) {
    layers.push(
      shapeLayer(
        ind++,
        endpoint.name,
        [
          shapeGroup("endpoint-ring", [
            ellipseShape("ring", [26, 26]),
            strokeStyle("stroke", endpoint.color, 2.5),
          ]),
          shapeGroup("endpoint-core", [
            ellipseShape("dot", [8, 8]),
            fillStyle("fill", endpoint.color),
          ]),
        ],
        {
          position: endpoint.position,
          opacity: fadeOut,
          scale: keyframed(3, [
            [endpoint.start, [0, 0, 100]],
            [endpoint.end, [100, 100, 100]],
          ]),
        },
      ),
    );
  }

  layers.push(
    shapeLayer(
      ind++,
      "group-node",
      [
        shapeGroup("outer-ring", [
          ellipseShape("ring", [72, 72]),
          strokeStyle("stroke", palette.nodeOuter, 2.5),
        ]),
        shapeGroup("inner-ring", [
          ellipseShape("ring", [36, 36]),
          strokeStyle("stroke", palette.inner, 1.5),
        ]),
        shapeGroup("core", [
          ellipseShape("core", [12, 12]),
          fillStyle("fill", palette.core),
        ]),
      ],
      {
        position: [300, 150],
        opacity: fadeInAndOut,
        scale: keyframed(3, [
          [0, [88, 88, 100]],
          [24, [100, 100, 100]],
        ]),
      },
    ),
  );

  const connectors = [
    {
      name: "connector-professional",
      from: [264, 138],
      to: [163, 104],
      out: [-20, -14],
      in: [20, 10],
      start: 24,
      end: 90,
    },
    {
      name: "connector-manpower",
      from: [336, 138],
      to: [437, 104],
      out: [20, -14],
      in: [-20, 10],
      start: 55,
      end: 121,
    },
    {
      name: "connector-hospitality",
      from: [300, 188],
      to: [300, 236],
      out: [0, 0],
      in: [0, 0],
      start: 85,
      end: 151,
    },
  ];

  for (const connector of connectors) {
    layers.push(
      shapeLayer(
        ind++,
        connector.name,
        [
          shapeGroup(connector.name, [
            pathShape("path", [connector.from, connector.to], {
              inTangents: [
                [0, 0],
                connector.in,
              ],
              outTangents: [connector.out, [0, 0]],
            }),
            trimStyle("trim", connector.start, connector.end),
            strokeStyle("stroke", palette.connector, 2),
          ]),
        ],
        { position: [0, 0], opacity: fadeOut },
      ),
    );
  }

  layers.push(
    shapeLayer(
      ind++,
      "pulse-ring",
      [
        shapeGroup("pulse", [
          ellipseShape("ring", [72, 72]),
          strokeStyle("stroke", palette.nodeOuter, 2),
        ]),
      ],
      {
        position: [300, 150],
        opacity: keyframed(1, [
          [0, [0]],
          [150, [0]],
          [175, [45]],
          [230, [0]],
          [240, [0]],
        ]),
        scale: keyframed(3, [
          [150, [100, 100, 100]],
          [230, [140, 140, 100]],
        ]),
      },
    ),
  );

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: GROUP_NETWORK_OP,
    w: 600,
    h: 300,
    nm: `group-network${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

/* ------------------------------------------------------------------ */
/* Batch 3 — brand card micro motifs                                  */
/* ------------------------------------------------------------------ */

const BRAND_PALETTES = {
  professional: {
    light: { line: "#8F6410", accent: "#BF8A1E" },
    dark: { line: "#E3B45A", accent: "#F0C87E" },
  },
  manpower: {
    light: { line: "#B8502C", accent: "#D97557" },
    dark: { line: "#FF9A7C", accent: "#FFC0AB" },
  },
  hospitality: {
    light: { line: "#0B7A8C", accent: "#17A1B3" },
    dark: { line: "#6BD6E8", accent: "#9FE7F1" },
  },
};

function circlePath(name, cx, cy, radius) {
  const k = radius * 0.5523;
  return pathShape(
    name,
    [
      [cx, cy - radius],
      [cx + radius, cy],
      [cx, cy + radius],
      [cx - radius, cy],
    ],
    {
      closed: true,
      inTangents: [
        [-k, 0],
        [0, -k],
        [k, 0],
        [0, k],
      ],
      outTangents: [
        [k, 0],
        [0, k],
        [-k, 0],
        [0, -k],
      ],
    },
  );
}

function buildBrandProfessional(theme) {
  const { line, accent } = BRAND_PALETTES.professional[theme];
  const OPERATION_FRAMES = 240;
  const fadeOut = keyframed(1, [
    [0, [100]],
    [228, [100]],
    [240, [0]],
  ]);

  const layers = [];
  let ind = 1;

  layers.push(
    shapeLayer(
      ind++,
      "seal-dot",
      [
        shapeGroup("seal-dot", [
          ellipseShape("dot", [8, 8]),
          fillStyle("fill", accent),
        ]),
      ],
      {
        position: [286, 62],
        opacity: keyframed(1, [
          [0, [0]],
          [150, [0]],
          [168, [100]],
          [228, [100]],
          [240, [0]],
        ]),
        scale: keyframed(3, [
          [150, [0, 0, 100]],
          [168, [100, 100, 100]],
        ]),
      },
    ),
  );

  layers.push(
    shapeLayer(
      ind++,
      "seal-ring",
      [
        shapeGroup("seal-ring", [
          circlePath("seal", 286, 62, 24),
          trimStyle("trim", 90, 170),
          strokeStyle("stroke", accent, 2),
        ]),
      ],
      { position: [0, 0], opacity: fadeOut },
    ),
  );

  const ledgerDots = [
    { name: "ledger-dot-1", position: [78, 92], start: 60 },
    { name: "ledger-dot-2", position: [78, 120], start: 72 },
    { name: "ledger-dot-3", position: [78, 148], start: 84 },
  ];

  for (const dot of ledgerDots) {
    layers.push(
      shapeLayer(
        ind++,
        dot.name,
        [
          shapeGroup(dot.name, [
            ellipseShape("dot", [6, 6]),
            fillStyle("fill", accent),
          ]),
        ],
        {
          position: dot.position,
          opacity: keyframed(1, [
            [0, [0]],
            [dot.start, [0]],
            [dot.start + 16, [100]],
            [228, [100]],
            [240, [0]],
          ]),
          scale: keyframed(3, [
            [dot.start, [0, 0, 100]],
            [dot.start + 16, [100, 100, 100]],
          ]),
        },
      ),
    );
  }

  const ledgerLines = [
    {
      name: "ledger-line-1",
      from: [92, 92],
      to: [268, 92],
      start: 0,
      end: 70,
    },
    {
      name: "ledger-line-2",
      from: [92, 120],
      to: [268, 120],
      start: 24,
      end: 94,
    },
    {
      name: "ledger-line-3",
      from: [92, 148],
      to: [196, 148],
      start: 48,
      end: 118,
    },
  ];

  for (const ledgerLine of ledgerLines) {
    layers.push(
      shapeLayer(
        ind++,
        ledgerLine.name,
        [
          shapeGroup(ledgerLine.name, [
            pathShape("line", [ledgerLine.from, ledgerLine.to]),
            trimStyle("trim", ledgerLine.start, ledgerLine.end),
            strokeStyle("stroke", line, 2.5),
          ]),
        ],
        { position: [0, 0], opacity: fadeOut },
      ),
    );
  }

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: OPERATION_FRAMES,
    w: 360,
    h: 240,
    nm: `brand-professional${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

function buildBrandManpower(theme) {
  const { line, accent } = BRAND_PALETTES.manpower[theme];
  const OPERATION_FRAMES = 228;
  const fadeOut = keyframed(1, [
    [0, [100]],
    [216, [100]],
    [228, [0]],
  ]);

  const layers = [];
  let ind = 1;

  layers.push(
    shapeLayer(
      ind++,
      "flow-arrow",
      [
        shapeGroup("flow-arrow", [
          pathShape("arrow", [
            [280, 73],
            [292, 75],
            [285, 85],
          ]),
          trimStyle("trim", 132, 150),
          strokeStyle("stroke", accent, 2),
        ]),
      ],
      { position: [0, 0], opacity: fadeOut },
    ),
  );

  const nodes = [
    { name: "node-a", position: [96, 150], start: 0, end: 40 },
    { name: "node-b", position: [180, 118], start: 40, end: 80 },
    { name: "node-c", position: [264, 86], start: 80, end: 120 },
  ];

  for (const node of [...nodes].reverse()) {
    layers.push(
      shapeLayer(
        ind++,
        node.name,
        [
          shapeGroup("node-ring", [
            ellipseShape("ring", [22, 22]),
            strokeStyle("stroke", line, 2),
          ]),
          shapeGroup("node-head", [
            ellipseShape("head", [8, 8]),
            fillStyle("fill", accent),
          ]),
        ],
        {
          position: node.position,
          opacity: keyframed(1, [
            [node.start, [0]],
            [node.start + 12, [100]],
            [216, [100]],
            [228, [0]],
          ]),
          scale: keyframed(3, [
            [node.start, [60, 60, 100]],
            [node.end, [100, 100, 100]],
          ]),
        },
      ),
    );
  }

  const connectors = [
    {
      name: "flow-a-b",
      from: [108, 145],
      to: [168, 123],
      out: [20, -12],
      in: [-20, 4],
      start: 30,
      end: 100,
    },
    {
      name: "flow-b-c",
      from: [192, 113],
      to: [252, 91],
      out: [20, -12],
      in: [-20, 4],
      start: 70,
      end: 140,
    },
  ];

  for (const connector of connectors) {
    layers.push(
      shapeLayer(
        ind++,
        connector.name,
        [
          shapeGroup(connector.name, [
            pathShape("path", [connector.from, connector.to], {
              inTangents: [
                [0, 0],
                connector.in,
              ],
              outTangents: [connector.out, [0, 0]],
            }),
            trimStyle("trim", connector.start, connector.end),
            strokeStyle("stroke", line, 2),
          ]),
        ],
        { position: [0, 0], opacity: fadeOut },
      ),
    );
  }

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: OPERATION_FRAMES,
    w: 360,
    h: 240,
    nm: `brand-manpower${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

function buildBrandHospitality(theme) {
  const { line, accent } = BRAND_PALETTES.hospitality[theme];
  const OPERATION_FRAMES = 240;
  const fadeOut = keyframed(1, [
    [0, [100]],
    [228, [100]],
    [240, [0]],
  ]);

  const layers = [];
  let ind = 1;

  const guests = [
    {
      name: "guest-1",
      from: [148, 170, 0],
      to: [162, 112, 0],
      start: 110,
      end: 200,
      fadeInEnd: 124,
      fadeOutStart: 204,
      fadeOutEnd: 218,
    },
    {
      name: "guest-2",
      from: [198, 170, 0],
      to: [198, 126, 0],
      start: 122,
      end: 206,
      fadeInEnd: 136,
      fadeOutStart: 208,
      fadeOutEnd: 220,
    },
  ];

  for (const guest of guests) {
    layers.push(
      shapeLayer(
        ind++,
        guest.name,
        [
          shapeGroup(guest.name, [
            ellipseShape("guest", [8, 8]),
            fillStyle("fill", accent),
          ]),
        ],
        {
          position: [0, 0],
          opacity: keyframed(1, [
            [0, [0]],
            [guest.start, [0]],
            [guest.fadeInEnd, [100]],
            [guest.fadeOutStart, [100]],
            [guest.fadeOutEnd, [0]],
          ]),
          scale: still([100, 100, 100]),
        },
      ),
    );
    // Animate the guest position on its layer translation.
    layers[layers.length - 1].ks.p = keyframed(3, [
      [guest.start, guest.from],
      [guest.end, guest.to],
    ]);
  }

  layers.push(
    shapeLayer(
      ind++,
      "arch",
      [
        shapeGroup("arch", [
          pathShape(
            "arch-path",
            [
              [128, 172],
              [128, 112],
              [180, 72],
              [232, 112],
              [232, 172],
            ],
            {
              inTangents: [
                [0, 0],
                [0, 0],
                [-30, 0],
                [0, -24],
                [0, 0],
              ],
              outTangents: [
                [0, 0],
                [0, -24],
                [30, 0],
                [0, 0],
                [0, 0],
              ],
            },
          ),
          trimStyle("trim", 0, 90),
          strokeStyle("stroke", line, 2.5),
        ]),
      ],
      { position: [0, 0], opacity: fadeOut },
    ),
  );

  layers.push(
    shapeLayer(
      ind++,
      "counter",
      [
        shapeGroup("counter", [
          pathShape("counter-line", [
            [104, 184],
            [256, 184],
          ]),
          trimStyle("trim", 40, 110),
          strokeStyle("stroke", accent, 2),
        ]),
      ],
      { position: [0, 0], opacity: fadeOut },
    ),
  );

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: OPERATION_FRAMES,
    w: 360,
    h: 240,
    nm: `brand-hospitality${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

/* ------------------------------------------------------------------ */
/* About page scenes — "Who we are" (overlapping circles) and          */
/* "What we stand for" (four value nodes)                              */
/* ------------------------------------------------------------------ */

const ABOUT_PALETTES = {
  light: {
    // Brand accents for "Who we are" (yellow / red / blue-teal) + company core.
    professional: "#BF8A1E",
    manpower: "#D97557",
    hospitality: "#17A1B3",
    emerald: "#0F6B52",
    blue: "#002881",
  },
  dark: {
    professional: "#F0C87E",
    manpower: "#FF9A7C",
    hospitality: "#6BD6E8",
    emerald: "#93DDC0",
    blue: "#7A93F2",
  },
};

function buildAboutStory(theme) {
  const palette = ABOUT_PALETTES[theme];
  const OPERATION_FRAMES = 240;
  const fadeOut = keyframed(1, [
    [0, [100]],
    [212, [100]],
    [240, [0]],
  ]);

  const layers = [];
  let ind = 1;

  layers.push(
    shapeLayer(
      ind++,
      "story-core",
      [
        shapeGroup("story-core", [
          ellipseShape("dot", [10, 10]),
          fillStyle("fill", palette.emerald),
        ]),
      ],
      {
        position: [180, 137],
        opacity: keyframed(1, [
          [0, [0]],
          [150, [0]],
          [170, [100]],
          [212, [100]],
          [240, [0]],
        ]),
        scale: keyframed(3, [
          [150, [0, 0, 100]],
          [170, [100, 100, 100]],
        ]),
      },
    ),
  );

  const circles = [
    {
      name: "circle-professional",
      cx: 180,
      cy: 100,
      color: palette.professional,
      start: 0,
      end: 60,
    },
    {
      name: "circle-manpower",
      cx: 146,
      cy: 156,
      color: palette.manpower,
      start: 45,
      end: 105,
    },
    {
      name: "circle-hospitality",
      cx: 214,
      cy: 156,
      color: palette.hospitality,
      start: 90,
      end: 150,
    },
  ];

  // Draw order: top-most circle last so the strokes read clearly.
  for (const circle of [...circles].reverse()) {
    layers.push(
      shapeLayer(
        ind++,
        circle.name,
        [
          shapeGroup(circle.name, [
            circlePath(circle.name, circle.cx, circle.cy, 44),
            trimStyle("trim", circle.start, circle.end),
            strokeStyle("stroke", circle.color, 2.5),
          ]),
        ],
        { position: [0, 0], opacity: fadeOut },
      ),
    );
  }

  layers.push(
    shapeLayer(
      ind++,
      "story-pulse",
      [
        shapeGroup("story-pulse", [
          circlePath("pulse", 180, 137, 12),
          strokeStyle("stroke", palette.blue, 1.5),
        ]),
      ],
      {
        position: [0, 0],
        opacity: keyframed(1, [
          [0, [0]],
          [170, [0]],
          [185, [45]],
          [230, [0]],
          [240, [0]],
        ]),
        scale: still([100, 100, 100]),
      },
    ),
  );

  // Scale the pulse ring around its own centre via layer position/anchor.
  const pulseLayer = layers[layers.length - 1];
  pulseLayer.ks.p = still([180, 137, 0]);
  pulseLayer.ks.a = still([0, 0, 0]);
  pulseLayer.shapes = [
    shapeGroup("story-pulse", [
      circlePath("pulse", 0, 0, 12),
      strokeStyle("stroke", palette.blue, 1.5),
    ]),
  ];
  pulseLayer.ks.s = keyframed(3, [
    [170, [100, 100, 100]],
    [240, [190, 190, 100]],
  ]);

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: OPERATION_FRAMES,
    w: 360,
    h: 240,
    nm: `about-story${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

function buildAboutValues(theme) {
  const palette = ABOUT_PALETTES[theme];
  const OPERATION_FRAMES = 300;
  const fadeOut = keyframed(1, [
    [0, [100]],
    [284, [100]],
    [300, [0]],
  ]);

  const layers = [];
  let ind = 1;

  layers.push(
    shapeLayer(
      ind++,
      "values-core",
      [
        shapeGroup("values-core", [
          ellipseShape("dot", [10, 10]),
          fillStyle("fill", palette.emerald),
        ]),
      ],
      {
        position: [180, 120],
        opacity: keyframed(1, [
          [0, [0]],
          [170, [0]],
          [185, [100]],
          [284, [100]],
          [300, [0]],
        ]),
        scale: keyframed(3, [
          [170, [0, 0, 100]],
          [185, [100, 100, 100]],
        ]),
      },
    ),
  );

  const nodes = [
    {
      // Deep HR expertise — person (head + shoulders)
      name: "value-hr",
      position: [180, 48],
      color: palette.emerald,
      start: 110,
      end: 130,
      pulse: [195, 205, 215],
      icon: [
        shapeGroup("icon-hr-head", [
          ellipseShape("head", [8, 8], [0, -3]),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
        shapeGroup("icon-hr-shoulders", [
          pathShape("shoulders", [
            [-9, 8],
            [9, 8],
          ], {
            inTangents: [
              [0, 0],
              [0, -7],
            ],
            outTangents: [
              [0, -7],
              [0, 0],
            ],
          }),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
      ],
    },
    {
      // A network that reaches — globe (circle + latitude + meridian)
      name: "value-network",
      position: [292, 120],
      color: palette.blue,
      start: 125,
      end: 145,
      pulse: [215, 225, 235],
      icon: [
        shapeGroup("icon-globe", [
          circlePath("globe", 0, 0, 8),
          strokeStyle("stroke", palette.blue, 2),
        ]),
        shapeGroup("icon-globe-lat", [
          pathShape("lat", [
            [-8, 0],
            [8, 0],
          ]),
          strokeStyle("stroke", palette.blue, 1.5),
        ]),
        shapeGroup("icon-globe-meridian", [
          ellipseShape("meridian", [10, 16]),
          strokeStyle("stroke", palette.blue, 1.5),
        ]),
      ],
    },
    {
      // Trained, supervised staff — two person figures
      name: "value-staff",
      position: [180, 192],
      color: palette.emerald,
      start: 140,
      end: 160,
      pulse: [235, 245, 255],
      icon: [
        shapeGroup("icon-staff-head-1", [
          ellipseShape("head", [6, 6], [-5, -3]),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
        shapeGroup("icon-staff-head-2", [
          ellipseShape("head", [6, 6], [5, -3]),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
        shapeGroup("icon-staff-shoulders-1", [
          pathShape("shoulders", [
            [-9, 7],
            [-1, 7],
          ], {
            inTangents: [
              [0, 0],
              [0, -5],
            ],
            outTangents: [
              [0, -5],
              [0, 0],
            ],
          }),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
        shapeGroup("icon-staff-shoulders-2", [
          pathShape("shoulders", [
            [1, 7],
            [9, 7],
          ], {
            inTangents: [
              [0, 0],
              [0, -5],
            ],
            outTangents: [
              [0, -5],
              [0, 0],
            ],
          }),
          strokeStyle("stroke", palette.emerald, 2),
        ]),
      ],
    },
    {
      // Compliance as a habit — shield with check
      name: "value-compliance",
      position: [68, 120],
      color: palette.blue,
      start: 155,
      end: 175,
      pulse: [255, 265, 275],
      icon: [
        shapeGroup("icon-shield", [
          pathShape(
            "shield",
            [
              [0, -9],
              [8, -5],
              [7, 4],
              [0, 9],
              [-7, 4],
              [-8, -5],
            ],
            { closed: true },
          ),
          strokeStyle("stroke", palette.blue, 2),
        ]),
        shapeGroup("icon-check", [
          pathShape("check", [
            [-3, 0],
            [0, 3],
            [5, -4],
          ]),
          strokeStyle("stroke", palette.blue, 2),
        ]),
      ],
    },
  ];

  for (const node of [...nodes].reverse()) {
    layers.push(
      shapeLayer(
        ind++,
        node.name,
        [
          shapeGroup("value-ring", [
            ellipseShape("ring", [40, 40]),
            strokeStyle("stroke", node.color, 2),
          ]),
          ...node.icon,
        ],
        {
          position: node.position,
          opacity: keyframed(1, [
            [node.start, [0]],
            [node.start + 8, [100]],
            [284, [100]],
            [300, [0]],
          ]),
          scale: keyframed(3, [
            [node.start, [60, 60, 100]],
            [node.end, [100, 100, 100]],
            [node.pulse[0], [100, 100, 100]],
            [node.pulse[1], [112, 112, 100]],
            [node.pulse[2], [100, 100, 100]],
          ]),
        },
      ),
    );
  }

  layers.push(
    shapeLayer(
      ind++,
      "values-center-ring",
      [
        shapeGroup("values-center-ring", [
          circlePath("ring", 180, 120, 18),
          trimStyle("trim", 0, 50),
          strokeStyle("stroke", palette.emerald, 2.5),
        ]),
      ],
      { position: [0, 0], opacity: fadeOut },
    ),
  );

  const connectors = [
    {
      name: "value-link-top",
      from: [180, 102],
      to: [180, 68],
      start: 15,
      end: 70,
    },
    {
      name: "value-link-right",
      from: [198, 120],
      to: [272, 120],
      start: 35,
      end: 90,
    },
    {
      name: "value-link-bottom",
      from: [180, 138],
      to: [180, 172],
      start: 55,
      end: 110,
    },
    {
      name: "value-link-left",
      from: [162, 120],
      to: [88, 120],
      start: 75,
      end: 130,
    },
  ];

  for (const connector of connectors) {
    layers.push(
      shapeLayer(
        ind++,
        connector.name,
        [
          shapeGroup(connector.name, [
            pathShape("path", [connector.from, connector.to]),
            trimStyle("trim", connector.start, connector.end),
            strokeStyle("stroke", palette.emerald, 1.5),
          ]),
        ],
        { position: [0, 0], opacity: fadeOut },
      ),
    );
  }

  layers.push(
    shapeLayer(
      ind++,
      "values-pulse",
      [
        shapeGroup("values-pulse", [
          circlePath("pulse", 0, 0, 18),
          strokeStyle("stroke", palette.blue, 1.5),
        ]),
      ],
      {
        position: [180, 120],
        opacity: keyframed(1, [
          [0, [0]],
          [185, [0]],
          [200, [45]],
          [285, [0]],
          [300, [0]],
        ]),
        scale: keyframed(3, [
          [185, [100, 100, 100]],
          [295, [165, 165, 100]],
        ]),
      },
    ),
  );

  return {
    v: "5.7.4",
    fr: FPS,
    ip: 0,
    op: OPERATION_FRAMES,
    w: 360,
    h: 240,
    nm: `about-values${theme === "dark" ? "-dark" : ""}`,
    ddd: 0,
    assets: [],
    layers,
  };
}

const SCENES = [
  { file: "lost-page-dark.json", build: buildLostPageDark },
  { file: "group-network.json", build: () => buildGroupNetwork("light") },
  { file: "group-network-dark.json", build: () => buildGroupNetwork("dark") },
  {
    file: "brand-professional.json",
    build: () => buildBrandProfessional("light"),
  },
  {
    file: "brand-professional-dark.json",
    build: () => buildBrandProfessional("dark"),
  },
  { file: "brand-manpower.json", build: () => buildBrandManpower("light") },
  { file: "brand-manpower-dark.json", build: () => buildBrandManpower("dark") },
  {
    file: "brand-hospitality.json",
    build: () => buildBrandHospitality("light"),
  },
  {
    file: "brand-hospitality-dark.json",
    build: () => buildBrandHospitality("dark"),
  },
  { file: "about-story.json", build: () => buildAboutStory("light") },
  { file: "about-story-dark.json", build: () => buildAboutStory("dark") },
  { file: "about-values.json", build: () => buildAboutValues("light") },
  { file: "about-values-dark.json", build: () => buildAboutValues("dark") },
];

const check = process.argv.includes("--check");
let failures = 0;

for (const scene of SCENES) {
  const data = await scene.build();
  const output = `${JSON.stringify(data)}\n`;
  const bytes = Buffer.byteLength(output);
  if (bytes > 40 * 1024) {
    throw new Error(`public/lottie/${scene.file} is ${bytes} bytes (max 40KB)`);
  }
  if (Array.isArray(data.layers) && data.layers.some((layer) => layer.ty === 5)) {
    throw new Error(`public/lottie/${scene.file} contains text layers`);
  }
  const target = path.join(OUT_DIR, scene.file);

  if (check) {
    const existing = await readFile(target, "utf8").catch(() => "");
    if (existing !== output) {
      console.error(`out of date: public/lottie/${scene.file}`);
      failures += 1;
    } else {
      console.log(`ok: public/lottie/${scene.file}`);
    }
  } else {
    await writeFile(target, output, "utf8");
    console.log(
      `wrote public/lottie/${scene.file} (${Buffer.byteLength(output)} bytes)`,
    );
  }
}

if (check && failures > 0) {
  process.exit(1);
}
