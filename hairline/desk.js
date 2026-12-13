/**
 * Desk: a web developer's desk. A monitor and a phone show the same site; a
 * keyboard and a mouse sit in front. The pointer is the visitor: on either
 * screen the section under it lifts out of both screens at once, the mouse
 * slides under the pointer and drags the cursor across the monitor, and the
 * keys under the pointer sink. Every hit is tested on the part's rest plane,
 * so what answers is always what is under the pointer. The slider is the lift.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, prism, rings, ringAt, rrect, run, seg, unproj,
  spring, stepS, tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const MY = 12, PY = 16, PX0 = 135, PX1 = 155, PZ0 = 5, PZ1 = 48, KD = 2, KT = 6, MH = 6.5;
const KB = [8, 32, 101, 64], PAD = [110, 30, 162, 68], MREST = [137, 49], CREST = [94, 57.5];
const NAMES = ["nav", "hero", "cards", "footer"];
// [section, x0, z0, x1, z1]: the site at 1440 on the monitor, and stacked at 390 on the phone
const MON = [[0, 6, 71, 114, 77], [1, 6, 48, 70, 67], [1, 74, 48, 114, 67], [2, 6, 28, 40, 45], [2, 43, 28, 77, 45], [2, 80, 28, 114, 45], [3, 6, 19, 114, 24]];
const PHO = [[0, 138, 42, 152, 45], [1, 138, 32, 152, 40], [2, 138, 25, 152, 30], [2, 138, 18, 152, 23], [3, 138, 9, 152, 13]];
const MCUT = [68, 46, 26, -Infinity], PCUT = [41, 31, 15.5, -Infinity];
const band = (z, cuts) => cuts.findIndex((c) => z >= c);
const inside = (p, r) => p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3];

/** The world [x, z] under a screen point, on the upright plane y = y0 (a screen's rest face). */
function onY(P, y0) {
  const o = P(0, y0, 0), a = P(1, y0, 0), b = P(0, y0, 1);
  const ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], det = ax * by - ay * bx;
  return ([sx, sy]) => { const qx = sx - o[0], qy = sy - o[1]; return [(qx * by - qy * bx) / det, (ax * qy - ay * qx) / det]; };
}

/** An upright rounded plate from y = ya forward to y = yb: the hull of both faces, and a crease on the front one. */
function plate(P, x0, z0, x1, z1, r, ya, yb) {
  const at = (y, i) => rrect(x0 + i, z0 + i, x1 - i, z1 - i, Math.max(0.3, r - i), 4).map((q) => P(q.u, y, q.v));
  return { sil: poly(hull(at(ya, 0).concat(at(yb, 0)))), crease: poly(at(yb, 0.8)) };
}

/** Two lines of copy on a block tall enough to hold them, on its face at y. */
function copy(P, b, y) {
  if (b.z1 - b.z0 < 8) return "";
  const w = b.x1 - b.x0;
  return seg(P(b.x0 + 3, y, b.z1 - 4), P(b.x0 + 3 + w * 0.62, y, b.z1 - 4)) + seg(P(b.x0 + 3, y, b.z1 - 7), P(b.x0 + 3 + w * 0.36, y, b.z1 - 7));
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value, sec = -1, mode = "rest", mouseDrawn = false, held = null;
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-10, -8, -5], [170, -8, -5], [-10, 76, -5], [170, 76, -5], [0, MY, 82], [120, MY, 82], [PX1, PY, PZ1]], 200, 166);
  const P = proj(C), front = facing(C), onM = onY(P, MY), onP = onY(P, PY);
  const g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); const s = solid(g); put(s, prism(P, front, o, i, z0, z1)); return s; };

  // Back to front: the desk, the monitor and its site, the phone and its site, the keyboard, the pad, the mouse.
  box(-10, -8, 170, 76, 8, 2.2, -5, 0);
  box(42, 0, 78, 17, 6, 1.2, 0, 1.5);
  box(56, 3, 64, 8, 2.5, 0.8, 1.5, 18);
  put(solid(g), plate(P, 0, 14, 120, 82, 4, MY - 3, MY));
  const mg = mk("g", {}, g);
  box(137, 10, 153, 22, 3, 1, 0, PZ0);
  put(solid(g), plate(P, PX0, PZ0, PX1, PZ1, 4, PY - 2, PY));
  const pg = mk("g", {}, g);

  const blocks = [...MON.map((b) => [...b, MY, 1, mg]), ...PHO.map((b) => [...b, PY, 0.6, pg])].map(([s, x0, z0, x1, z1, y, k, parent]) => {
    const el = solid(parent), lines = mk("path", { class: "nf lo" }, el.g);
    return { s, x0, z0, x1, z1, y, k, el, lines, tw: tween(s === 1 ? 0.3 : 0), drawn: NaN };
  });
  const cur = mk("circle", { r: 1.5, class: "dot" }, mg), cx = spring(CREST[0]), cz = spring(CREST[1]);

  box(KB[0], KB[1], KB[2], KB[3], 4, 1.2, 0, KD);
  const keys = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) {
    if (r === 3 && c > 3 && c <= 8) continue;
    const x0 = 12 + c * 7.2, y0 = 36 + r * 6.6, x1 = x0 + 7.2 * (r === 3 && c === 3 ? 6 : 1) - 1.4, y1 = y0 + 5.2;
    const h0 = (r === 1 && c === 4) || (r === 2 && c === 7) ? 4.6 : KT;
    const [ring, inner] = rings(x0, y0, x1, y1, 1.4, 0.6);
    keys.push({ r, c, x0, y0, x1, y1, h0, ring, inner, el: solid(g), sp: spring(h0, { eps: 0.02 }), drawn: NaN });
  }

  box(PAD[0], PAD[1], PAD[2], PAD[3], 5, 1.5, 0, 0.8);
  const mouse = solid(g), btn = mk("path", { class: "nf lo" }, g), mx = spring(MREST[0]), my = spring(MREST[1]);

  function drawMouse() {
    const x = mx.x, y = my.x;
    const foot = rrect(x - 7, y - 10.5, x + 7, y + 10.5, 7, 4), top = rrect(x - 5.2, y - 8.6, x + 5.2, y + 8.6, 5.2, 4);
    put(mouse, { sil: poly(hull(ringAt(P, foot, 0.8).concat(ringAt(P, top, MH)))), crease: open(ringAt(P, run(rrect(x - 4.4, y - 7.8, x + 4.4, y + 7.8, 4.4, 4), front), MH)) });
    btn.setAttribute("d", seg(P(x, y - 8.2, MH), P(x, y - 2, MH)) + seg(P(x - 4.8, y - 2, MH), P(x + 4.8, y - 2, MH)));
  }

  const B = register(stage, (dt, now) => {
    let m = false;
    for (const b of blocks) {
      const v = tval(b.tw, now);
      if (!tdone(b.tw, now)) m = true;
      if (v === b.drawn) continue;
      b.drawn = v;
      const f = b.y + v * LIFT * b.k;
      put(b.el, plate(P, b.x0, b.z0, b.x1, b.z1, 1.6, b.y, f));
      b.lines.setAttribute("d", copy(P, b, f));
    }
    for (const k of keys) {
      if (stepS(k.sp, dt)) m = true;
      if (k.sp.x === k.drawn) continue;
      k.drawn = k.sp.x;
      put(k.el, prism(P, front, k.ring, k.inner, KD, k.sp.x));
      k.el.sil.classList.toggle("hi", k.sp.x < KT - 1.6);
    }
    const a = stepS(mx, dt), b = stepS(my, dt), c = stepS(cx, dt), d = stepS(cz, dt);
    if (a || b || !mouseDrawn) { drawMouse(); mouseDrawn = true; }
    // the cursor rides the face of whatever section it is over, lifted or not
    // on the monitor the cursor is the pointer itself; otherwise it rides the face of the section it is over
    const under = blocks.find((q) => q.y === MY && q.s === band(cz.x, MCUT));
    place(cur, held ?? P(cx.x, MY + tval(under.tw, now) * LIFT + 0.4, cz.x));
    return m || a || b || c || d;
  });
  bag.add(B.unregister);

  /** Lifts section a out of both screens (-1 puts the site back), spreading out across the monitor from x. */
  function choose(a, x) {
    if (a !== sec) {
      const now = performance.now();
      sec = a;
      for (const b of blocks) {
        const on = b.s === a, delay = b.y === MY ? (Math.abs((b.x0 + b.x1) / 2 - x) / 34) * 45 : 120;
        tset(b.tw, on ? 1 : a < 0 && b.s === 1 ? 0.3 : 0, now, delay);
        b.el.sil.classList.toggle("hi", on);
        if (on) b.el.g.parentNode.append(b.el.g);
      }
      mg.append(cur);
    }
    cur.setAttribute("class", mode === "rest" ? "dot" : "dot m");
    B.wake();
  }

  function move(p) {
    const gm = unproj(C, p[0], p[1], MH), gk = unproj(C, p[0], p[1], KT), sm = onM(p), sp = onP(p);
    let a = -1, x = 60, text = "rest";
    mode = "rest"; held = null;
    if (inside(gm, PAD)) {
      mode = "mouse";
      // the mouse sits with its top under the pointer, and the cursor goes where the mouse sends it, both at once
      mx.t = mx.x = clamp(gm[0], PAD[0] + 9, PAD[2] - 9);
      my.t = my.x = clamp(gm[1], PAD[1] + 12, PAD[3] - 12);
      cx.t = cx.x = 6 + ((mx.t - PAD[0] - 9) / (PAD[2] - PAD[0] - 18)) * 108;
      cz.t = cz.x = 77 - ((my.t - PAD[1] - 12) / (PAD[3] - PAD[1] - 24)) * 58;
      mx.v = my.v = cx.v = cz.v = 0; mouseDrawn = false;
      a = band(cz.t, MCUT); x = cx.t; text = "mouse · " + NAMES[a];
    } else if (inside(gk, KB)) {
      mode = "keys";
      let best = null, bd = Infinity;
      for (const k of keys) {
        const d = Math.hypot(Math.max(k.x0 - gk[0], 0, gk[0] - k.x1), Math.max(k.y0 - gk[1], 0, gk[1] - k.y1));
        k.sp.t = KT - (KT - KD - 0.8) * Math.exp(-((d / 4.5) ** 2));
        if (d < bd) { bd = d; best = k; }
      }
      text = best.r === 3 && best.c === 3 ? "space" : `key ${best.r + 1}·${String(best.c + 1).padStart(2, "0")}`;
    } else if (inside(sp, [PX0, PZ0, PX1, PZ1])) {
      mode = "phone"; a = band(sp[1], PCUT); text = "390 · " + NAMES[a];
    } else if (inside(sm, [0, 14, 120, 82])) {
      mode = "monitor"; held = p;
      cx.t = cx.x = clamp(sm[0], 6, 114); cz.t = cz.x = clamp(sm[1], 19, 77); cx.v = cz.v = 0;
      a = band(sm[1], MCUT); x = sm[0]; text = "1440 · " + NAMES[a];
    }
    if (mode !== "keys") for (const k of keys) k.sp.t = k.h0;
    if (mode !== "mouse") { mx.t = MREST[0]; my.t = MREST[1]; }
    if (mode === "rest" || mode === "keys") { cx.t = CREST[0]; cz.t = CREST[1]; }
    read.textContent = text;
    choose(a, x);
  }

  bag.add(pointer(stage, { move, leave: () => move([-1e3, -1e3]) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { LIFT = v; blocks.forEach((b) => { b.drawn = NaN; }); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "desk",
  means: "A developer's desk: the section under the pointer lifts out of both screens, the mouse drives the cursor, keys sink.",
  rules: [1, 2, 4, 5],
  range: [4, 9, 14],
  tour: [[170, 95], [158, 192], [268, 240], null],
  mount,
});
