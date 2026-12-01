/* ECO HOUSE 3D — изометрическая модель дома (SVG).
   Координаты — миллиметры физического макета (М 1:50): x — на восток, y — на юг, z — вверх.
   Те же размеры, что в «Чертежи_макета_ЭкоДом.pdf». */

const MODEL = (() => {
  const C = Math.cos(Math.PI / 6);
  const P = (x, y, z) => [(x - y) * C, (x + y) * 0.5 - z];

  const COL = {
    white: "#F4F3EE", white2: "#E4E2DA", wood: "#D9B98A", wood2: "#C29E6B", roof: "#5F5E5A", roof2: "#444441",
    green: "#7DA84A", green2: "#3B6D11", glass: "#A9CBE8", ins: "#FAC775", slab: "#B4B2A9", slab2: "#888780",
    lawn: "#DCE8CF", lawn2: "#B9C9A8", panel: "#1F3A5F", water: "#378ADD", floor: "#E8DCC4", floor2: "#EFE9DD",
    tile: "#DDE6EE", ink: "#2C2C2A", part: "#D3D1C7", inner: "#D3D1C7",
  };

  // ---------- геометрия (как в чертежах) ----------
  const zu = (y) => 84 - (y * 24) / 180;          // низ крыши большого объёма
  const BASE = [-40, -60, 360, 240];
  const SLAB = [-5, -5, 325, 185];
  const WALLS = [ // имя, x1,y1,x2,y2, цвет, сторона «снаружи»
    ["A-С", 0, 0, 200, 10, "white", "-y"], ["A-Ю", 0, 170, 200, 180, "white", "+y"],
    ["A-З", 0, 10, 10, 170, "white", "-x"], ["A-В", 190, 10, 200, 170, "white", "+x"],
    ["Б-С", 200, 30, 320, 40, "wood", "-y"], ["Б-Ю", 200, 170, 320, 180, "wood", "+y"],
    ["Б-В", 310, 40, 320, 170, "wood", "+x"],
  ];
  const PARTS = [["П1", 10, 72.5, 190, 77.5], ["П2", 97.5, 10, 102.5, 72.5], ["П3", 200, 97.5, 310, 102.5], ["П4", 252.5, 40, 257.5, 97.5]];
  // проёмы: стена, от, до, z низа, z верха, тип
  const OPEN = [
    ["A-Ю", 20, 84, 8, 52, "win"], ["A-Ю", 100, 180, 8, 52, "win"], ["A-С", 35, 65, 20, 46, "win"], ["A-С", 135, 165, 20, 46, "win"],
    ["A-З", 25, 55, 20, 46, "win"], ["Б-Ю", 220, 270, 18, 46, "win"], ["Б-В", 55, 75, 30, 46, "win"], ["Б-В", 120, 160, 18, 46, "win"],
    ["Б-С", 215, 235, 0, 44, "door"], ["A-В", 78, 96, 0, 42, "door"], ["П1", 40, 58, 0, 42, "door"], ["П1", 140, 158, 0, 42, "door"],
    ["П3", 212, 230, 0, 42, "door"], ["П4", 60, 78, 0, 42, "door"],
  ];
  const ROOMS = [["Гостиная-кухня", 10, 77.5, 190, 170], ["Спальня", 10, 10, 97.5, 72.5], ["Детская", 102.5, 10, 190, 72.5],
    ["Прихожая", 200, 40, 252.5, 97.5], ["Санузел", 257.5, 40, 310, 97.5], ["Кабинет", 200, 102.5, 310, 170]];

  const qx = (x, y1, y2, a1, b1, b2, a2) => [[x, y1, a1], [x, y2, b1], [x, y2, b2], [x, y1, a2]];
  const qy = (y, x1, x2, z1, z2) => [[x1, y, z1], [x2, y, z1], [x2, y, z2], [x1, y, z2]];
  const qz = (z, x1, y1, x2, y2) => [[x1, y1, z], [x2, y1, z], [x2, y2, z], [x1, y2, z]];

  // ---------- сборка SVG ----------
  function Scene() {
    const items = []; let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    const track = (p) => { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); };
    return {
      poly(id, pts, fill, opt = {}) {
        const pp = pts.map((q) => P(...q)); pp.forEach(track);
        items.push({ id, svg: `<polygon points="${pp.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="${fill}" stroke="${opt.stroke || COL.ink}" stroke-width="${opt.sw ?? 0.4}" stroke-linejoin="round"${opt.op ? ` fill-opacity="${opt.op}"` : ""}/>` });
      },
      line(id, pts, color, w = 2, opt = {}) {
        const pp = pts.map((q) => P(...q)); pp.forEach(track);
        items.push({ id, svg: `<polyline points="${pp.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" ")}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${opt.dash ? ` stroke-dasharray="${opt.dash}"` : ""}${opt.marker ? ` marker-end="url(#${opt.marker})"` : ""}/>` });
        if (opt.hit) items.push({ id, svg: `<polyline points="${pp.map((p) => p.join(",")).join(" ")}" fill="none" stroke="transparent" stroke-width="9"/>` });
      },
      circle(id, q, r, fill, stroke = "none") { const p = P(...q); track([p[0] - r, p[1] - r]); track([p[0] + r, p[1] + r]); items.push({ id, svg: `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="0.6"/>` }); },
      raw(id, svg, bbox) { if (bbox) { track([bbox[0], bbox[1]]); track([bbox[2], bbox[3]]); } items.push({ id, svg }); },
      text(id, q, t, opt = {}) {
        const p = P(...q);
        items.push({ id, svg: `<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" class="${opt.cls || "lbl"}" text-anchor="${opt.anchor || "middle"}">${t}</text>` });
      },
      svg(pad = 14) {
        let out = "", cur = undefined, open = false;
        for (const it of items) {
          if (it.id !== cur) {
            if (open) out += "</g>";
            cur = it.id; open = !!it.id;
            if (open) out += `<g data-id="${it.id}" tabindex="0" role="button">`;
          }
          out += it.svg;
        }
        if (open) out += "</g>";
        const vb = [minX - pad, minY - pad, maxX - minX + 2 * pad, maxY - minY + 2 * pad].map((v) => v.toFixed(0)).join(" ");
        const defs = `<defs>
          <marker id="arB" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9z" fill="#378ADD"/></marker>
          <marker id="arR" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9z" fill="#D85A30"/></marker>
          <marker id="arG" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M1 1L9 5L1 9z" fill="#3B6D11"/></marker></defs>`;
        return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Изометрическая модель эко-дома">${defs}${out}</svg>`;
      },
    };
  }

  function ground(S, lawn = true) {
    const [bx1, by1, bx2, by2] = BASE;
    S.poly(null, qz(-5, bx1, by1, bx2, by2), lawn ? COL.lawn : "#E3C99C");
    S.poly(null, qy(by2, bx1, bx2, -9, -5), COL.lawn2);
    S.poly(null, qx(bx2, by1, by2, -9, -9, -5, -5), "#A7B896");
    S.poly(null, qz(-4.9, 215, by1, 235, -5), "#D3D1C7", { sw: 0.2 });
    const [sx1, sy1, sx2, sy2] = SLAB;
    S.poly("found", qz(0, sx1, sy1, sx2, sy2), COL.slab);
    S.poly("found", qy(sy2, sx1, sx2, -5, 0), COL.slab2);
    S.poly("found", qx(sx2, sy1, sy2, -5, -5, 0, 0), "#75746E");
    // стрелка севера и солнце (ориентация)
    S.line("orient", [[340, -18, -5], [340, -52, -5]], "#A32D2D", 2.4);
    S.poly("orient", [[334, -46, -5], [346, -46, -5], [340, -56, -5]], "#A32D2D", { stroke: "#A32D2D" });
    S.text("orient", [352, -58, -5], "С", { cls: "lbl north" });
    S.circle("orient", [-30, 262, 30], 11, "#FAC775", "#EF9F27");
    S.text("orient", [-30, 262, 10], "Юг", { cls: "lbl sun" });
  }

  // ---------- режим «Внешний вид» ----------
  function exterior() {
    const S = Scene();
    ground(S);
    // большой объём
    S.poly("wall", qx(200, 0, 180, 0, 0, zu(180), zu(0)), COL.white2);
    S.poly("wall", qy(180, 0, 200, 0, zu(180)), COL.white);
    for (const [, a, b, z1, z2] of OPEN.filter((o) => o[0] === "A-Ю")) {
      S.poly("windows", qy(180.3, a, b, z1, z2), COL.glass);
      S.line("windows", [[(a + b) / 2, 180.4, z1], [(a + b) / 2, 180.4, z2]], COL.ink, 0.5);
    }
    const top = (y) => zu(y) + 5;
    S.poly("roof", [[-6, -6, top(-6)], [200, -6, top(-6)], [200, 196, top(196)], [-6, 196, top(196)]], COL.roof);
    S.poly("roof", [[-6, 196, zu(196)], [200, 196, zu(196)], [200, 196, top(196)], [-6, 196, top(196)]], COL.roof2);
    S.poly("roof", qx(200, -6, 196, zu(-6), zu(196), top(196), top(-6)), COL.ink);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) {
      const x = 32 + i * 22, y = 60 + j * 36;
      S.poly("solar", [[x, y, top(y) + 0.6], [x + 20, y, top(y) + 0.6], [x + 20, y + 34, top(y + 34) + 0.6], [x, y + 34, top(y + 34) + 0.6]], COL.panel, { stroke: "#85B7EB", sw: 0.5 });
    }
    // водосток и бочка
    S.line("rain", [[-6, 198, zu(196)], [200, 198, zu(196)]], COL.water, 2.6, { hit: true });
    S.line("rain", [[-4, 198, zu(196)], [-4, 198, 26]], COL.water, 2.6, { hit: true });
    barrel(S);
    // малый объём
    S.poly("wood", qy(180, 200, 320, 0, 60), COL.wood);
    S.poly("wood", qx(320, 30, 180, 0, 0, 60, 60), COL.wood2);
    for (let x = 208; x < 320; x += 8) S.line("wood", [[x, 180.2, 0], [x, 180.2, 60]], "#B8975F", 0.4);
    for (let y = 38; y < 180; y += 8) S.line("wood", [[320.2, y, 0], [320.2, y, 60]], "#A07E50", 0.4);
    S.poly("windows", qy(180.4, 220, 270, 18, 46), COL.glass);
    S.poly("windows", qx(320.4, 55, 75, 30, 30, 46, 46), COL.glass);
    S.poly("windows", qx(320.4, 120, 160, 18, 18, 46, 46), COL.glass);
    S.poly("green", qy(180, 200, 320, 60, 70), COL.white);
    S.poly("green", qx(320, 30, 180, 60, 60, 70, 70), COL.white2);
    S.poly("green", qz(70, 200, 30, 320, 180), COL.white);
    S.poly("green", qz(70.1, 205, 35, 315, 175), COL.green, { stroke: COL.green2 });
    for (const [x, y] of [[225, 60], [260, 90], [290, 140], [240, 150], [295, 55], [215, 120], [275, 115]]) S.circle("green", [x, y, 70.1], 2.6, COL.green2);
    return S;
  }

  function barrel(S) {
    const b = P(-16, 202, 0), t = P(-16, 202, 25), r = 6.5;
    S.raw("rain", `<rect x="${(b[0] - r).toFixed(1)}" y="${t[1].toFixed(1)}" width="${2 * r}" height="${(b[1] - t[1]).toFixed(1)}" fill="#85B7EB" stroke="#185FA5" stroke-width="0.6"/>
      <ellipse cx="${b[0].toFixed(1)}" cy="${t[1].toFixed(1)}" rx="${r}" ry="2.6" fill="#B5D4F4" stroke="#185FA5" stroke-width="0.6"/>
      <ellipse cx="${b[0].toFixed(1)}" cy="${b[1].toFixed(1)}" rx="${r}" ry="2.6" fill="none" stroke="#185FA5" stroke-width="0.6"/>`, [b[0] - r, t[1] - 3, b[0] + r, b[1] + 3]);
  }

  // ---------- режим «Разрез дома» ----------
  function section() {
    const S = Scene();
    ground(S);
    for (const [name, x1, y1, x2, y2] of ROOMS) {
      const f = name === "Санузел" ? COL.tile : name.startsWith("Гост") ? COL.floor : COL.floor2;
      S.poly("room:" + name, qz(0.1, x1, y1, x2, y2), f, { sw: 0.2 });
    }
    const H = 30;
    const boxes = WALLS.map((w) => ({ name: w[0], x1: w[1], y1: w[2], x2: w[3], y2: w[4], col: w[5], out: w[6], ext: true }))
      .concat(PARTS.map((p) => ({ name: p[0], x1: p[1], y1: p[2], x2: p[3], y2: p[4], col: "part", ext: false })));
    boxes.sort((a, b) => (a.x1 + a.x2 + a.y1 + a.y2) - (b.x1 + b.x2 + b.y1 + b.y2));
    for (const w of boxes) drawCutWall(S, w, H);
    // вентиляция (только в цифровой модели)
    const z = H + 6;
    S.poly("vent", qz(0.2, 205, 42, 228, 56), "#B5D4F4", { sw: 0.4 });
    S.poly("vent", qy(56, 205, 228, 0, 22), "#85B7EB"); S.poly("vent", qx(228, 42, 56, 0, 0, 22, 22), "#378ADD"); S.poly("vent", qz(22, 205, 42, 228, 56), "#B5D4F4");
    S.line("vent", [[214, 49, 22], [214, 49, z], [214, -40, z]], "#3B6D11", 1.6, { dash: "4 3", marker: "arG", hit: true });
    for (const [x, y] of [[100, 125], [50, 40], [146, 40], [262, 138]])
      S.line("vent", [[220, 49, 22], [220, 49, z], [x, 49, z], [x, y, z]], "#378ADD", 1.5, { marker: "arB", hit: true });
    for (const [x, y] of [[284, 68], [170, 150]])
      S.line("vent", [[x, y, z - 4], [x, y, z], [224, y > 100 ? 52 : y, z], [224, 52, z], [224, 52, 22]], "#D85A30", 1.5, { marker: "arR", hit: true });
    S.line("vent", [[208, 52, 22], [208, 52, z + 3], [208, -40, z + 3]], "#D85A30", 1.6, { dash: "4 3", marker: "arR", hit: true });
    for (const [name, x1, y1, x2, y2] of ROOMS) S.text("room:" + name, [(x1 + x2) / 2, (y1 + y2) / 2 + (name === "Прихожая" ? 18 : 6), 0], name, { cls: "lbl room" });
    return S;
  }

  function drawCutWall(S, w, H) {
    const along = (w.x2 - w.x1) > (w.y2 - w.y1) ? "x" : "y";
    const [a0, a1] = along === "x" ? [w.x1, w.x2] : [w.y1, w.y2];
    const ops = OPEN.filter((o) => o[0] === w.name).map((o) => ({ a: o[1], b: o[2], z1: o[3], type: o[5] })).sort((p, q) => p.a - q.a);
    const segs = []; let c = a0;
    for (const o of ops) { if (o.a > c) segs.push({ a: c, b: o.a, h: H }); segs.push({ a: o.a, b: o.b, h: o.type === "door" ? 0 : Math.min(o.z1, H), win: o.type === "win" && o.z1 < H }); c = o.b; }
    if (c < a1) segs.push({ a: c, b: a1, h: H });
    const id = w.ext ? (w.col === "wood" ? "wood" : "wall") : null;
    const c1 = w.ext ? COL[w.col] : COL.part, c2 = w.ext ? (w.col === "wood" ? COL.wood2 : COL.white2) : "#B4B2A9";
    for (const s of segs) {
      const [x1, x2, y1, y2] = along === "x" ? [s.a, s.b, w.y1, w.y2] : [w.x1, w.x2, s.a, s.b];
      if (s.h > 0) {
        S.poly(id, qy(y2, x1, x2, 0, s.h), c1);
        S.poly(id, qx(x2, y1, y2, 0, 0, s.h, s.h), c2);
        if (w.ext && s.h === H) cap(S, w, x1, y1, x2, y2, s.h, along);
        else S.poly(id, qz(s.h, x1, y1, x2, y2), w.ext ? COL.white2 : "#B4B2A9", { sw: 0.25 });
      }
      if (s.win) {
        const m = along === "x" ? (y1 + y2) / 2 : (x1 + x2) / 2;
        if (along === "x") S.poly("windows", qy(m, x1, x2, s.h, H), COL.glass, { op: 0.85 });
        else S.poly("windows", qx(m, y1, y2, s.h, s.h, H, H), COL.glass, { op: 0.85 });
      }
    }
  }

  function cap(S, w, x1, y1, x2, y2, h, along) {
    // слои среза: отделка 2 / утеплитель 6 / фасад 2 (от внутренней стороны к наружной)
    const face = w.col === "wood" ? COL.wood : COL.white;
    const L = [[0, 2, COL.inner], [2, 8, COL.ins], [8, 10, face]];
    for (const [s, e, col] of L) {
      let q;
      if (along === "x") q = w.out === "+y" ? qz(h, x1, y1 + s, x2, y1 + e) : qz(h, x1, y2 - e, x2, y2 - s);
      else q = w.out === "+x" ? qz(h, x1 + s, y1, x1 + e, y2) : qz(h, x2 - e, y1, x2 - s, y2);
      S.poly("wall", q, col, { sw: 0.2 });
    }
  }

  // ---------- режим «Конструкция стены» ----------
  function wallLayers(exploded = true) {
    const S = Scene();
    const W = 200, Hh = 130, gap = exploded ? 16 : 0;
    let y = 0;
    const L = WALL_LAYERS.map((l) => ({ ...l, th: Math.max(l.t * 0.42, 3) }));
    L.forEach((l, i) => {
      const y1 = y, y2 = y + l.th, id = "layer:" + l.n;
      if (l.n === 6) {
        for (const x of [12, 92, 172]) {
          S.poly(id, qy(y2, x, x + 16, 0, Hh), "#D9B98A"); S.poly(id, qx(x + 16, y1, y2, 0, 0, Hh, Hh), "#C29E6B"); S.poly(id, qz(Hh, x, y1, x + 16, y2), "#E8D2AC");
        }
        S.poly(id, qy(y2, 0, W, 0, Hh), "#FFFFFF", { op: 0.15, stroke: "#888780", sw: 0.4 });
      } else {
        S.poly(id, qy(y2, 0, W, 0, Hh), l.color);
        S.poly(id, qx(W, y1, y2, 0, 0, Hh, Hh), shade(l.color));
        S.poly(id, qz(Hh, 0, y1, W, y2), tint(l.color), { sw: 0.3 });
        if (l.n === 3) for (const x of [24, 104, 184]) { S.poly(id, qy(y2 + 0.2, x - 6, x + 6, 0, Hh), "#D9B98A", { sw: 0.3 }); S.poly(id, qz(Hh + 0.1, x - 6, y1, x + 6, y2), "#C29E6B", { sw: 0.3 }); }
        if (l.n === 7) for (let x = 25; x < W; x += 25) S.line(id, [[x, y2 + 0.2, 0], [x, y2 + 0.2, Hh]], "#B8975F", 0.6);
      }
      S.circle(id, [-8, (y1 + y2) / 2, Hh + 10], 7, "#E24B4A", "#fff");
      S.text(id, [-8, (y1 + y2) / 2, Hh + 6.5], String(l.n), { cls: "lbl num" });
      y = y2 + gap;
    });
    S.text(null, [W + 8, -4, Hh + 4], "внутри дома (тепло)", { cls: "lbl small", anchor: "start" });
    S.text(null, [W / 2, y + 12, -6], "улица (холод)", { cls: "lbl small" });
    return S;
  }
  function shade(hex) { return mix(hex, "#000000", 0.14); }
  function tint(hex) { return mix(hex, "#FFFFFF", 0.25); }
  function mix(a, b, t) {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return "#" + pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, "0")).join("");
  }

  // ---------- режим «Эко-технологии» ----------
  const MARKERS = { wall: [188, 180, 14], windows: [140, 180, 46], solar: [97, 78, 92], green: [262, 105, 72], rain: [-16, 202, 34], wood: [320, 100, 32], orient: [340, -60, -5] };
  function eco() {
    const S = exterior();
    for (const [id, q] of Object.entries(MARKERS)) {
      const p = P(...q), n = ELEMENTS[id].num;
      S.raw(id, `<g class="marker"><circle cx="${(p[0] + 7).toFixed(1)}" cy="${(p[1] - 7).toFixed(1)}" r="8" fill="#E24B4A" stroke="#fff" stroke-width="1.5"/><text x="${(p[0] + 7).toFixed(1)}" y="${(p[1] - 3.6).toFixed(1)}" class="lbl num">${n}</text></g>`);
    }
    return S;
  }

  return {
    render(mode, opt = {}) {
      if (mode === "cut") return section().svg();
      if (mode === "wall") return wallLayers(opt.exploded !== false).svg(24);
      if (mode === "eco") return eco().svg();
      return exterior().svg();
    },
  };
})();
