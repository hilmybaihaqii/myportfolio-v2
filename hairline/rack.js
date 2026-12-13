/**
 * Rack: a network rack, top to bottom: a 24-port patch panel, a cable bar, a
 * 24-port switch with a light per port, a router, a 1U and a 2U server full
 * of drive bays, and a UPS; the rails carry their mounting holes. Seventeen
 * patch cables loop from the panel to the switch; the switch's last port
 * uplinks to the router. Under the pointer: a cable (or either port it plugs
 * into) lifts away, its neighbours less, and its route lights hop by hop to
 * the router; a drive bay slides out and its light comes on; the router
 * lights its uplink; the UPS reads its load. Cables are hit on their rest
 * curves, everything else on the rack's face. The slider is the lift.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, proj, prism, rings, rrect, seg,
  tween, tset, tval, tdone, mk, place, pointer, put, register, disposer, solid,
} = HL;

const NC = 12, PX = 10, PP = 9, PW = 6;
const U = { cap: [112, 115], patch: [96, 110], bar: [88, 93], sw: [72, 86], rt: [60, 69], s1: [47, 57], s2: [26, 44], ups: [5, 22] };
const PROW = [[103.5, 107.5], [98, 102]], SROW = [[79.5, 83.5], [74, 78]], SLED = [85, 73];
const SWAP = [0, 2, 1, 3, 4, 6, 5, 7, 9, 8, 10, 11];
const LINKS = [];
for (let r = 0; r < 2; r++) for (let i = 0; i < NC; i++) if ((i * 7 + r * 3) % 5 && !(r === 0 && i === 11)) LINKS.push({ r, i, j: SWAP[i] });
const px = (i) => PX + i * PP + PW / 2, mid = (b) => (b[0] + b[1]) / 2, pad = (n) => String(n).padStart(2, "0");

/** A rounded plate on the rack's face, from y = ya out to y = yb: a port's mouth, a bay, a connector's boot. */
function plate(P, x0, z0, x1, z1, r, ya, yb) {
  const at = (y, i) => rrect(x0 + i, z0 + i, x1 - i, z1 - i, Math.max(0.3, r - i), 4).map((q) => P(q.u, y, q.v));
  return { sil: poly(hull(at(ya, 0).concat(at(yb, 0)))), crease: poly(at(yb, Math.min(0.6, (z1 - z0) / 4))) };
}

/** A patch cable from (xa, za) to (xb, zb), leaving the face, bowing out to y = bow and sagging (or rising, rise > 0), as 14 world points. */
function curve(xa, za, xb, zb, bow, rise = 0) {
  const c = [(xa + xb) / 2, bow, (za + zb) / 2 - 3 + rise], out = [];
  for (let k = 0; k <= 13; k++) {
    const t = k / 13, u = 1 - t;
    out.push([u * u * xa + 2 * u * t * c[0] + t * t * xb, 2.5 + 2 * u * t * (c[1] - 2.5), u * u * za + 2 * u * t * c[2] + t * t * zb]);
  }
  return out;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let LIFT = value, act = "";
  const C = Cam(45, 0.5, 1.5);
  fit(C, [[-18, -42, -4], [140, -42, -4], [-18, 26, -4], [140, 26, -4], [-8, -32, 115], [128, -32, 115], [128, 2, 115], [60, 40, 90]], 200, 160);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); const s = solid(g); put(s, prism(P, front, o, i, z0, z1)); return s; };
  const flat = (x0, z0, x1, z1, r = 1) => put(solid(g), plate(P, x0, z0, x1, z1, r, 0, 0.01));
  const led = (x, z, cls = "dot off", y = 0.2) => { const el = mk("circle", { r: 1, class: cls }, g); place(el, P(x, y, z)); return el; };
  const lines = (d) => mk("path", { d, class: "nf lo" }, g);
  const holes = (x) => { for (let z = 8; z < 110; z += 5) led(x, z, "dot off", 2.1); };

  // The floor, the far rail and its holes, each unit from the bottom up (a higher one hides the top of the one below).
  box(-18, -42, 140, 26, 8, 2.2, -4, 0);
  box(-8, -32, 0, 2, 2.5, 1, 0, U.cap[0]);
  holes(-4);
  const unit = Object.fromEntries(Object.entries(U).filter(([k]) => k !== "cap").reverse().map(([k, [z0, z1]]) => [k, box(1, -30, 119, 0, 1.8, 0.8, z0, z1)]));

  // Faces: two rows of twelve ports on the panel and on the switch, the switch's lights, the cable bar's rings, the router's ports,
  // the servers' vents and power lights, the UPS's display and grille.
  for (let r = 0; r < 2; r++) for (let i = 0; i < NC; i++) { flat(PX + i * PP, PROW[r][0], PX + i * PP + PW, PROW[r][1]); flat(PX + i * PP, SROW[r][0], PX + i * PP + PW, SROW[r][1]); }
  const swLed = [0, 1].map((r) => Array.from({ length: NC }, (_, i) => led(px(i), SLED[r])));
  for (let k = 0; k < 5; k++) flat(8 + k * 24, 89.2, 16 + k * 24, 91.8, 1.2);
  for (let k = 0; k < 4; k++) flat(84 + k * 7, 62.5, 89 + k * 7, 66.5);
  const rtLed = led(86.5, 67.8, "dot m");
  led(112, 52, "dot m"); led(112, 40, "dot m"); led(112, 37, "dot m");
  lines([0, 1, 2].map((k) => seg(P(100, 0, 49 + k * 2.5), P(108, 0, 49 + k * 2.5))).join("") + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => seg(P(50 + k * 6, 0, 8), P(50 + k * 6, 0, 19))).join(""));
  flat(10, 11, 40, 18, 1.5);
  const upsLed = led(44, 14.5, "dot m");

  // Drive bays: eight in the 1U server, two rows of six in the 2U; each slides out on its own.
  const bays = [];
  for (let k = 0; k < 8; k++) bays.push({ s: 1, k, x0: 6 + k * 11.2, x1: 15 + k * 11.2, z0: 49, z1: 55 });
  for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) bays.push({ s: 2, k: r * 6 + k, x0: 6 + k * 15.5, x1: 19 + k * 15.5, z0: r ? 28.5 : 35.5, z1: r ? 34 : 41 });
  bays.forEach((b) => { b.el = solid(g); b.grip = mk("path", { class: "nf lo" }, b.el.g); b.led = mk("circle", { r: 0.8, class: "dot m" }, b.el.g); b.out = tween(0); b.drawn = NaN; });
  const bayEnd = mk("g", {}, g); // a bay sliding out is moved here, after the others, so the bays below cannot cover it

  // Cables: a boot at both ends and a curve. The lower row bows further out, so it is painted after the upper one.
  const mkCable = (xa, za, xb, zb, bow) => {
    const grp = mk("g", {}, g), line = mk("path", { class: "nf sil" }, grp);
    put(solid(grp), plate(P, xa - 2.3, za - 1.8, xa + 2.3, za + 1.8, 1, 0, 2.5));
    put(solid(grp), plate(P, xb - 2.3, zb - 1.8, xb + 2.3, zb + 1.8, 1, 0, 2.5));
    return { xa, za, xb, zb, bow, grp, line, rest: curve(xa, za, xb, zb, bow).map((q) => P(...q)), lift: tween(0), drawn: NaN };
  };
  const cables = LINKS.map((l, n) => ({ ...mkCable(px(l.i), mid(PROW[l.r]), px(l.j), mid(SROW[l.r]), 6 + (n % 4) * 2.2 + l.r * 4), ...l }));
  const up = mkCable(px(NC - 1), mid(SROW[0]), 86.5, 64.5, 6);
  box(120, -32, 128, 2, 2.5, 1, 0, U.cap[0]);
  holes(124);
  // The cap goes last: it sits on both rails, so neither rail's top may be painted over it.
  box(-8, -32, 128, 2, 2.5, 1, U.cap[0], U.cap[1]);

  const hop = tween(0); // the route lighting up: 0 dark, 1 every hop lit
  const draw = (c, v) => { if (v !== c.drawn) { c.drawn = v; c.line.setAttribute("d", open(curve(c.xa, c.za, c.xb, c.zb, c.bow + v * LIFT, v * LIFT * 0.7).map((q) => P(...q)))); } };

  const B = register(stage, (_dt, now) => {
    let m = !tdone(hop, now);
    for (const c of cables) { draw(c, tval(c.lift, now)); if (!tdone(c.lift, now)) m = true; }
    draw(up, 0);
    for (const b of bays) {
      const o = tval(b.out, now) * 7;
      if (!tdone(b.out, now)) m = true;
      if (o === b.drawn) continue;
      b.drawn = o;
      put(b.el, plate(P, b.x0, b.z0, b.x1, b.z1, 1, 0, o + 0.6));
      b.grip.setAttribute("d", seg(P(b.x0 + 2, o + 0.7, mid([b.z0, b.z1])), P(b.x1 - 4, o + 0.7, mid([b.z0, b.z1]))));
      place(b.led, P(b.x1 - 1.8, o + 0.7, b.z1 - 1.8));
    }
    // hop by hop: the cable at once, then the switch port's light, the uplink, the router's light
    const h = tval(hop, now), cn = act[0] === "c" ? +act.slice(1) : -1, route = cn >= 0 || act === "r", upLit = route && h > (cn >= 0 ? 0.6 : 0.2);
    cables.forEach((c, n) => { c.line.setAttribute("class", n === cn ? "nf hi" : "nf sil"); swLed[c.r][c.j].setAttribute("class", n === cn && h > 0.3 ? "dot" : "dot m"); });
    up.line.setAttribute("class", upLit ? "nf hi" : "nf sil");
    swLed[0][NC - 1].setAttribute("class", act === "" || upLit ? "dot" : "dot m");
    rtLed.setAttribute("class", route && h > 0.9 ? "dot" : "dot m");
    return m;
  });
  bag.add(B.unregister);
  B.wake();

  function choose(a) {
    if (a === act) return;
    const now = performance.now(), num = (s, k) => (s[0] === k ? +s.slice(1) : -1);
    const cn = num(a, "c"), bn = num(a, "b"), from = cn >= 0 ? cn : num(act, "c");
    act = a;
    cables.forEach((c, n) => { const d = Math.abs(n - from); tset(c.lift, cn < 0 ? 0 : n === cn ? 1 : d === 1 ? 0.35 : 0, now, d * 30); });
    bays.forEach((b, n) => { tset(b.out, n === bn ? 1 : 0, now, 0); b.el.sil.classList.toggle("hi", n === bn); b.led.setAttribute("class", n === bn ? "dot" : "dot m"); });
    unit.ups.sil.classList.toggle("hi", a === "u"); upsLed.setAttribute("class", a === "u" ? "dot" : "dot m");
    unit.rt.sil.classList.toggle("hi", a === "r");
    tset(hop, 0, now, 0); tset(hop, cn >= 0 || a === "r" ? 1 : 0, now, 0);
    if (cn >= 0) g.insertBefore(cables[cn].grp, up.grp);
    if (bn >= 0) g.insertBefore(bays[bn].el.g, bayEnd);
    const c = cables[cn], b = bays[bn];
    read.textContent = c ? `patch ${"AB"[c.r]}${pad(c.i + 1)} · sw ${"AB"[c.r]}${pad(c.j + 1)}` : b ? `srv ${b.s} · bay ${pad(b.k + 1)}` : a === "r" ? "router · uplink 10G" : a === "u" ? "ups · load 46%" : "rest";
    B.wake();
  }

  // The rack's face, y = 0, for ports, bays and units; the cables' rest curves for the cables themselves.
  const o = P(0, 0, 0), ax = P(1, 0, 0), az = P(0, 0, 1);
  const det = (ax[0] - o[0]) * (az[1] - o[1]) - (ax[1] - o[1]) * (az[0] - o[0]);
  const onFace = ([sx, sy]) => { const qx = sx - o[0], qy = sy - o[1]; return [(qx * (az[1] - o[1]) - qy * (az[0] - o[0])) / det, ((ax[0] - o[0]) * qy - (ax[1] - o[1]) * qx) / det]; };

  function move(p) {
    let best = -1, bd = 4.5;
    cables.forEach((c, n) => { for (const q of c.rest) { const d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < bd) { bd = d; best = n; } } });
    if (best >= 0) return choose("c" + best);
    const [x, z] = onFace(p), col = clamp(Math.round((x - PX - PW / 2) / PP), 0, NC - 1), row = (rows) => rows.findIndex((b) => z >= b[0] - 1 && z <= b[1] + 1);
    if (x < 1 || x > 119) return choose("");
    const pr = row(PROW), sr = row(SROW), bay = bays.findIndex((b) => x >= b.x0 - 1 && x <= b.x1 + 1 && z >= b.z0 - 1 && z <= b.z1 + 1);
    let a = "";
    if (pr >= 0) { const n = cables.findIndex((c) => c.r === pr && c.i === col); if (n >= 0) a = "c" + n; }
    else if (sr >= 0) { const n = cables.findIndex((c) => c.r === sr && c.j === col); a = n >= 0 ? "c" + n : sr === 0 && col === NC - 1 ? "r" : ""; }
    else if (z >= U.rt[0] && z <= U.rt[1]) a = "r";
    else if (z >= U.ups[0] && z <= U.ups[1]) a = "u";
    else if (bay >= 0) a = "b" + bay;
    choose(a);
  }

  bag.add(pointer(stage, { move, leave: () => choose("") }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { LIFT = v; cables.forEach((c) => { c.drawn = NaN; }); B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "rack",
  means: "A network rack: a patch cable lifts and its route lights to the router; drive bays slide out; every unit answers.",
  rules: [1, 2, 4, 6],
  range: [10, 18, 26],
  tour: [[198, 98], [172, 172], [153, 194], null],
  mount,
});
