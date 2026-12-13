/**
 * GPU rig: a training box mid-run. Four GPUs lie in an open chassis beside a
 * power supply and three dataset drives; a monitor shows the run: the loss
 * curve drawing itself epoch by epoch, the validation curve dashed under it,
 * an accuracy gauge and the run's progress bar. The fans always turn, and the
 * faster they turn, the faster the epochs go. Under the pointer: a GPU lifts
 * and spins up (its neighbours less), the PSU or a drive lifts, an epoch on
 * the chart gets a crosshair, the gauge or the progress bar lights. Every hit
 * is tested on a part's rest top or on the screen's face. Slider: spin reach.
 */
const {
  Cam, circ, clamp, facing, fit, hull, open, poly, proj, prism, rings, rrect, seg, unproj,
  spring, stepS, tween, tset, tval, reducedMotion, mk, place, pointer, put, register, disposer, solid,
} = HL;

const N = 4, CW = 26, CG = 30, CX0 = 8, CY0 = 8, CY1 = 56, CZ0 = 3, CZ1 = 10, FR = 8.5, LIFT = 6;
const MY = -2, MX0 = 128, MX1 = 208, MZ0 = 10, MZ1 = 68, EP = 40, IDLE = 0.45, BOOST = 3.2, TAU = Math.PI * 2;
const CH = [134, 30, 186, 62], GA = [191, 30, 201, 62], PB = [134, 18, 201, 23]; // chart, accuracy gauge, progress bar: [x0, z0, x1, z1]
const PSU = [4, -18, 70, -5], DR = (k) => [81 + k * 11.5, -16.5, 90 + k * 11.5, -6.5];
const L = (t) => 0.06 + 0.86 * Math.exp(-t / 8) + 0.03 * Math.sin(t * 1.7) * Math.exp(-t / 20); // the loss after t epochs
const inR = (p, r, m = 0) => p[0] >= r[0] - m && p[0] <= r[2] + m && p[1] >= r[1] - m && p[1] <= r[3] + m;

/** The world [x, z] under a screen point, on the upright plane y = y0. */
function onY(P, y0) {
  const o = P(0, y0, 0), a = P(1, y0, 0), b = P(0, y0, 1);
  const ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], det = ax * by - ay * bx;
  return ([sx, sy]) => { const qx = sx - o[0], qy = sy - o[1]; return [(qx * by - qy * bx) / det, (ax * qy - ay * qx) / det]; };
}

/** An upright rounded plate from y = ya forward to y = yb: the hull of both faces, and a crease on the front one. */
function plate(P, x0, z0, x1, z1, r, ya, yb) {
  const at = (y, i) => rrect(x0 + i, z0 + i, x1 - i, z1 - i, Math.max(0.3, r - i), 4).map((q) => P(q.u, y, q.v));
  return { sil: poly(hull(at(ya, 0).concat(at(yb, 0)))), crease: poly(at(yb, Math.min(0.8, (x1 - x0) / 4, (z1 - z0) / 4))) };
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, act = "", e = 6, hx = null;
  const C = Cam(45, 0.5, 1.78);
  fit(C, [[-4, -22, 0], [124, -22, 0], [-4, 68, 0], [MX1, MY, 0], [MX0, MY, MZ1], [MX1, MY, MZ1], [CX0, CY0, CZ1 + LIFT]], 200, 160);
  const P = proj(C), front = facing(C), onM = onY(P, MY), g = mk("g", {}, svg);
  const box = (x0, y0, x1, y1, r, b, z0, z1) => { const [o, i] = rings(x0, y0, x1, y1, r, b); const s = solid(g); put(s, prism(P, front, o, i, z0, z1)); return s; };
  const path = (cls, parent = g) => mk("path", { class: cls }, parent);
  const fan = (cx, cy, r, z, th) => ({
    housing: poly(circ(r, 20).map((q) => P(cx + q.u, cy + q.v, z))), hub: poly(circ(r * 0.28, 10).map((q) => P(cx + q.u, cy + q.v, z + 0.3))),
    blades: [0, 1, 2, 3, 4].map((k) => { const a = th + (k * TAU) / 5, at = (rr, aa) => P(cx + rr * Math.cos(aa), cy + rr * Math.sin(aa), z + 0.2); return seg(at(r * 0.3, a), at(r * 0.86, a + 0.55)); }).join(""),
  });
  const fanEls = (parent) => ({ housing: path("nf", parent), hub: path("nf", parent), blades: path("nf lo", parent) });
  const setFan = (els, f) => { for (const k in els) els[k].setAttribute("d", f[k]); };

  // The chassis; at the back the PSU (a fan on top, a grille in front) and the dataset drives; then the cards, left to right.
  box(-4, -22, 124, 66, 6, 1.6, -3, CZ0);
  const psu = { el: solid(g), lift: tween(0), sp: spring(IDLE), th: 0 };
  psu.grille = path("nf lo", psu.el.g); psu.fan = fanEls(psu.el.g);
  box(78, -18, 116, -5, 3, 1, CZ0, 8);
  const drives = [0, 1, 2].map(() => { const el = solid(g); return { el, chips: path("nf lo", el.g), lift: tween(0) }; });
  const cards = [];
  for (let i = 0; i < N; i++) {
    const x0 = CX0 + i * CG, x1 = x0 + CW, el = solid(g), [ring, inner] = rings(x0, CY0, x1, CY1, 2.4, 0.9);
    cards.push({ x0, x1, cx: (x0 + x1) / 2, ring, inner, el, bracket: path("", el.g), fans: [fanEls(el.g), fanEls(el.g)], sp: spring(IDLE), lift: tween(0), th: i * 0.7 });
  }

  // The monitor: foot, neck, panel; on it the chart's axes, the validation and loss curves, a crosshair, the gauge and the bar.
  box(154, -12, 182, 6, 5, 1.2, 0, 1.5);
  box(165, -9, 171, -5, 2, 0.7, 1.5, MZ0 + 2);
  put(solid(g), plate(P, MX0, MZ0, MX1, MZ1, 3, MY - 2.5, MY));
  const F = (x, z) => P(x, MY, z), cx = (t) => CH[0] + (t / EP) * (CH[2] - CH[0]), cz = (l) => CH[1] + l * (CH[3] - CH[1]);
  mk("path", { class: "nf lo", d: seg(F(CH[0] - 2, CH[1] - 1.5), F(CH[2], CH[1] - 1.5)) + seg(F(CH[0] - 2, CH[1] - 1.5), F(CH[0] - 2, CH[3])) + [0.25, 0.5, 0.75].map((k) => seg(F(CH[0] - 3.2, cz(k)), F(CH[0] - 2, cz(k)))).join("") }, g);
  const val = path("nf dash"), curve = path("nf sil"), cross = path("nf dash"), mark = mk("circle", { r: 0, class: "dot" }, g), tip = mk("circle", { r: 1.5, class: "dot" }, g);
  const gauge = solid(g), fill = solid(g), bar = solid(g), prog = solid(g);
  put(gauge, plate(P, GA[0], GA[1], GA[2], GA[3], 1.5, MY, MY + 0.01));
  put(bar, plate(P, PB[0], PB[1], PB[2], PB[3], 1.5, MY, MY + 0.01));

  function drawCard(cd, now) {
    const z = CZ1 + tval(cd.lift, now);
    put(cd.el, prism(P, front, cd.ring, cd.inner, CZ0, z));
    cd.bracket.setAttribute("d", poly([[cd.x0 + 1, CY1, CZ0], [cd.x1 - 1, CY1, CZ0], [cd.x1 - 1, CY1, z + 4], [cd.x0 + 1, CY1, z + 4]].map((q) => P(...q))));
    [CY0 + 13, CY1 - 13].forEach((cy, k) => setFan(cd.fans[k], fan(cd.cx, cy, FR, z, cd.th)));
  }

  const B = register(stage, (dt, now) => {
    const still = reducedMotion();
    let c = 0;
    for (const cd of cards) { stepS(cd.sp, dt); if (!still) cd.th = (cd.th + cd.sp.x * TAU * dt) % TAU; c += (cd.sp.x - IDLE) / (BOOST - IDLE) / N; drawCard(cd, now); }
    stepS(psu.sp, dt); psu.sp.t = IDLE + c * (BOOST - IDLE); if (!still) psu.th = (psu.th + psu.sp.x * TAU * dt) % TAU;
    const pz = 16 + tval(psu.lift, now);
    put(psu.el, prism(P, front, ...rings(...PSU, 3, 1), CZ0, pz));
    psu.grille.setAttribute("d", [0, 1, 2, 3, 4, 5].map((k) => seg(P(10 + k * 5, -5, 6 + pz - 16), P(10 + k * 5, -5, pz - 3))).join(""));
    setFan(psu.fan, fan(48, -11.5, 5.2, pz, psu.th));
    drives.forEach((d, k) => { const r = DR(k), z = 9.6 + tval(d.lift, now); put(d.el, prism(P, front, ...rings(...r, 1.2, 0.5), 8, z)); d.chips.setAttribute("d", seg(P(r[0] + 2, -14, z), P(r[2] - 2, -14, z)) + seg(P(r[0] + 2, -11, z), P(r[2] - 2, -11, z)) + seg(P(r[0] + 2, -8, z), P(r[0] + 5, -8, z))); });
    // the run: epochs go faster the harder the cards work, and a finished run starts again
    if (!still) e += (1.2 + 4 * c) * dt;
    if (e > EP) e = 0;
    const pts = [], vpts = [];
    for (let t = 0; t <= e; t += 0.5) { pts.push(F(cx(t), cz(L(t)))); vpts.push(F(cx(t), cz(Math.min(1, L(t) + 0.05 + t / 400)))); }
    pts.push(F(cx(e), cz(L(e))));
    curve.setAttribute("d", open(pts)); val.setAttribute("d", open(vpts)); place(tip, pts[pts.length - 1]);
    put(fill, plate(P, GA[0] + 2, GA[1] + 2, GA[2] - 2, GA[1] + 2 + (GA[3] - GA[1] - 4) * clamp(1 - L(e), 0.05, 1), 0.8, MY, MY + 0.02));
    put(prog, plate(P, PB[0] + 1.5, PB[1] + 1.5, PB[0] + 1.5 + Math.max(1.5, (PB[2] - PB[0] - 3) * (e / EP)), PB[3] - 1.5, 0.6, MY, MY + 0.02));
    const ht = hx === null ? null : Math.min(e, hx);
    cross.setAttribute("d", ht === null ? "" : seg(F(cx(ht), CH[1]), F(cx(ht), CH[3])));
    place(mark, ht === null ? pts[pts.length - 1] : F(cx(ht), cz(L(ht))));
    mark.setAttribute("r", ht === null ? "0" : "1.3"); tip.setAttribute("class", act ? "dot m" : "dot");
    if (act === "chart") read.textContent = `epoch ${String(Math.round(ht)).padStart(2, "0")} · loss ${L(ht).toFixed(2)}`;
    else if (act === "gauge") read.textContent = `val acc ${(1 - L(e) + 0.02).toFixed(2)}`;
    else if (act === "bar") read.textContent = `epoch ${Math.floor(e)}/${EP} · ${Math.round((e / EP) * 100)}%`;
    else if (act === "psu") read.textContent = `psu · ${Math.round(350 + c * 1250)} W`;
    else if (act[0] === "g") read.textContent = `gpu ${+act[1] + 1} · ${Math.round(40 + c * 55)}°C`;
    return true; // the fans always turn and the run never stops: ambient, and the loop sleeps offscreen
  });
  bag.add(B.unregister);

  function choose(a, u) {
    const now = performance.now(), pick = a[0] === "g" ? +a[1] : -1;
    act = a;
    cards.forEach((cd, i) => {
      cd.sp.t = u == null ? IDLE : IDLE + (BOOST - IDLE) * Math.exp(-(((i - u) / reach) ** 2));
      tset(cd.lift, i === pick ? LIFT : 0, now, Math.abs(i - (u ?? i)) * 40);
      cd.el.sil.classList.toggle("hi", i === pick);
    });
    tset(psu.lift, a === "psu" ? 4 : 0, now, 0); psu.el.sil.classList.toggle("hi", a === "psu");
    drives.forEach((d, k) => { tset(d.lift, a === "d" + k ? 4 : 0, now, 0); d.el.sil.classList.toggle("hi", a === "d" + k); });
    gauge.sil.classList.toggle("hi", a === "gauge"); bar.sil.classList.toggle("hi", a === "bar");
    if (a[0] === "d") read.textContent = `shard ${+a[1] + 1} · ${[128, 96, 64][+a[1]]}k img`;
    else if (!a) read.textContent = "rest";
    B.wake();
  }

  function move(p) {
    const gc = unproj(C, p[0], p[1], CZ1), gd = unproj(C, p[0], p[1], 9.6), gp = unproj(C, p[0], p[1], 16), sm = onM(p);
    hx = null;
    if (gc[1] >= CY0 - 1 && gc[1] <= CY1 + 1 && gc[0] >= CX0 - 2 && gc[0] <= CX0 + (N - 1) * CG + CW + 2) {
      const u = clamp((gc[0] - CX0 - CW / 2) / CG, 0, N - 1);
      return choose("g" + Math.round(u), u);
    }
    const k = [0, 1, 2].find((i) => inR(gd, DR(i), 1));
    if (k !== undefined) return choose("d" + k);
    if (inR(gp, PSU, 1)) return choose("psu");
    if (inR(sm, CH, 2)) { hx = clamp(((sm[0] - CH[0]) / (CH[2] - CH[0])) * EP, 0, EP); return choose("chart"); }
    if (inR(sm, GA, 2)) return choose("gauge");
    if (inR(sm, PB, 2)) return choose("bar");
    choose("");
  }

  bag.add(pointer(stage, { move, leave: () => { hx = null; choose(""); } }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { reach = v; }, destroy: bag.dispose };
}

hairline({
  name: "gpu",
  means: "A rig mid-training: the GPU under the pointer spins up and the epochs run faster; every part of the run can be read.",
  rules: [2, 3, 5, 7],
  range: [0.5, 1, 2],
  tour: [[137, 145], [212, 183], [317, 138], null],
  mount,
});
