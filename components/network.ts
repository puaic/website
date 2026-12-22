// Perspective projection in a 900 x 700 design space. No GPU context required.
type Point = [number, number, number];
type Edge = [number, number, number];
export function mount(canvas: HTMLCanvasElement) {
  if (typeof Path2D === "undefined") return;
  const c = canvas.getContext("2d");
  if (!c) return;
  const ctx = c;
  let seed = 7309;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const compact = innerWidth < 760 || navigator.hardwareConcurrency <= 4;
  const points: Point[] = [],
    edges: Edge[] = [],
    sparks: Point[] = [];
  function node(p: Point) {
    return points.push(p) - 1;
  }
  function edge(a: number, b: number, power = 1) {
    edges.push([a, b, power]);
  }
  // Two inclined bundles form the outer legs. A smaller chevron echoes the logo's crossbar.
  for (const side of compact ? [] : [-1, 1]) {
    for (const inner of [false, true]) {
      const steps = inner ? 9 : 24,
        layers = inner ? 4 : 6;
      const offsets: number[][] = [];
      for (let j = 0; j <= steps; j++) {
        const t = j / steps,
          row: number[] = [];
        for (let k = 0; k < layers; k++) {
          const u = k / (layers - 1),
            span = inner ? 36 : 82;
          const x =
            side * ((inner ? 114 : 264) * t + span * u * (0.12 + 0.88 * t));
          const y =
            (inner ? 99 : -235) +
            (inner ? 126 : 454) * t +
            span * (1 - u) * (1 - t) * 1.55;
          const z = (inner ? -42 : -56) + u * 116;
          const i = node([x, y, z]);
          row.push(i);
          if (k) edge(i - 1, i, 0.32);
          if (j) {
            edge(offsets[j - 1][k], i, k === 0 || k === layers - 1 ? 2 : 0.72);
            if (k) edge(offsets[j - 1][k - 1], i, 0.33);
          }
        }
        offsets.push(row);
      }
      const count = inner ? 100 : 490;
      // Only nearby samples can be connected. Keep the deterministic point order.
      const radius = inner ? 31 : 39;
      const cells = new Map<number, number[]>();
      for (let i = 0; i < count; i++) {
        const t = rand(),
          v = rand(),
          span = inner ? 33 : 88;
        const x =
          side * ((inner ? 114 : 264) * t + span * v * (0.09 + 0.91 * t));
        const y =
          (inner ? 99 : -235) +
          (inner ? 126 : 454) * t +
          span * (1 - v) * (1 - t) * 1.55;
        const z = rand() * 125 - 64;
        const id = node([x, y, z]);
        const cell = Math.floor(y / radius);
        for (let row = cell - 1; row <= cell + 1; row++) {
          const nearby = cells.get(row);
          if (!nearby) continue;
          for (const b of nearby) {
            const q = points[b];
            if ((q[0] - x) ** 2 + (q[1] - y) ** 2 + (q[2] - z) ** 2 < radius ** 2)
              edge(b, id, rand() * 0.8 + 0.15);
          }
        }
        if (!cells.has(cell)) cells.set(cell, []);
        cells.get(cell)!.push(id);
      }
    }
    // Fan-out signal traces connecting the feet to the outer field.
    for (let i = 0; i < 75; i++) {
      const y = rand() * 135 + 160,
        z = rand() * 320 - 165;
      let a = node([side * (244 + rand() * 90), 210, z * 0.3]);
      const s = rand();
      for (let j = 1; j <= 7; j++) {
        const b = node([
          side * (288 + j * 47),
          y - j * j * s * 9 + Math.sin(j) * 30,
          z + j * 15,
        ]);
        edge(a, b, rand() * 0.6);
        a = b;
      }
    }
  }
  for (let i = 0; i < (compact ? 240 : 1200); i++)
    sparks.push([rand() * 1140 - 570, rand() * 740 - 370, rand() * 550 - 275]);
  let width = 0,
    height = 0,
    small = false,
    visible = false,
    raf = 0,
    prev = 0,
    clock = 0,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    scroll = 0,
    slow = 0;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let paused = false;
  const glow = document.createElement("canvas");
  glow.width = glow.height = 64;
  const g = glow.getContext("2d")!,
    gradient = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (const [n, color] of [
    [0, "#ffffff"],
    [0.08, "#adf8ff"],
    [0.19, "#309dffbb"],
    [0.46, "#1956ff55"],
    [1, "#182fff00"],
  ] as const)
    gradient.addColorStop(n, color);
  g.fillStyle = gradient;
  g.fillRect(0, 0, 64, 64);
  function render() {
    const angle = -0.27 + mx * 0.17 + Math.sin(clock * 0.39) * 0.07,
      ca = Math.cos(angle),
      sa = Math.sin(angle);
    const bob = Math.sin(clock * 0.7) * 6;
    const tilt = 0.12 + my * 0.14 + scroll * 0.14;
    function project([x, y, z]: Point) {
      const depth = x * sa + z * ca - y * tilt,
        scale = 1000 / (1000 + depth);
      return [
        450 + (ca * x - sa * z) * scale,
        320 + (y + tilt * z) * scale + scroll * 32 + bob,
        scale,
      ];
    }
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.scale(width / 900, height / 700);
    ctx.globalCompositeOperation = "lighter";
    function light(x: number, y: number, r: number) {
      ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < sparks.length; i += small ? 3 : 1) {
      const [x, y, z] = project(sparks[i]);
      ctx.globalAlpha = 0.38 + 0.28 * Math.sin(clock + i);
      ctx.fillStyle = i % 4 ? "#428dff" : "#ccfaff";
      ctx.fillRect(x, y, z * 1.45, z * 1.45);
      if (i % 61 === 0) light(x, y, 10);
    }
    // On small devices the preloaded artwork supplies the dense mesh.
    // Only project moving highlights and sparks on the transparent canvas.
    if (compact) {
      ctx.globalAlpha = 0.75;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 14; i++) {
          const t = (clock * 0.16 + i / 14) % 1;
          const [x, y] = project([side * (298 * t + 12), -208 + 415 * t, 0]);
          light(x, y, 8 + 5 * Math.sin(i * 3 + clock));
        }
      }
      ctx.restore();
      return;
    }
    const p = points.map(project);
    // Bucket by depth and brightness to batch thousands of edges into twelve strokes.
    const paths = Array.from({ length: 12 }, () => new Path2D());
    for (let i = 0; i < edges.length; i++) {
      const [a, b, power] = edges[i];
      if ((small || slow > 5) && power < 0.55 && i % 2) continue;
      const [x, y, z] = p[a],
        [u, v] = p[b];
      const path =
        paths[
          (z > 1.045 ? 8 : z > 0.98 ? 4 : 0) +
            (power > 1 ? 3 : power > 0.65 ? 2 : power > 0.36 ? 1 : 0)
        ];
      path.moveTo(x, y);
      path.lineTo(u, v);
      if (i % 47 === 0) {
        const t = (clock * 0.65 + i * 0.419) % 1;
        ctx.globalAlpha = 0.96;
        light(x + (u - x) * t, y + (v - y) * t, 10 + power * 7);
      }
    }
    paths.forEach((path, i) => {
      ctx.globalAlpha = [0.135, 0.28, 0.48, 0.94][i % 4];
      ctx.lineWidth = i % 4 === 3 ? 1.65 : 0.86;
      ctx.strokeStyle = i >= 8 ? "#56cbff" : i >= 4 ? "#407dff" : "#452aff";
      ctx.stroke(path);
    });
    for (let i = 0; i < p.length; i += small ? 2 : 1) {
      const [x, y, z] = p[i];
      ctx.globalAlpha = Math.min(0.96, z * 0.84);
      ctx.fillStyle = z > 1 ? "#abedff" : "#7d8aff";
      const r = i % 7 === 0 ? 2.4 : 1.45;
      ctx.fillRect(x - r * 0.5, y - r * 0.5, r, r);
      if (i % 9 === 0) light(x, y, z * (9 + Math.sin(clock + i) * 4));
      if (i % 107 === 0) light(x, y, 30);
    }
    ctx.restore();
  }
  function tick(now: number) {
    const dt = now - prev;
    if (dt >= (small || slow > 5 ? 48 : 32)) {
      clock += Math.min(dt, 80) / 1000;
      prev = now;
      mx += (tx - mx) * 0.08;
      my += (ty - my) * 0.08;
      scroll = Math.min(1, window.scrollY / innerHeight);
      const start = performance.now();
      render();
      if (performance.now() - start > 24) slow++;
    }
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (!visible || document.hidden) return;
    render();
    canvas.classList.toggle("highlights", compact);
    canvas.classList.add("live");
    if (!motion.matches && !paused) raf = requestAnimationFrame(tick);
  }
  function resize() {
    small = innerWidth < 760 || navigator.hardwareConcurrency <= 4;
    const ratio = Math.min(devicePixelRatio, small ? 1.15 : 1.35);
    width = canvas.width = Math.min(
      1280,
      Math.round(canvas.clientWidth * ratio),
    );
    height = canvas.height = Math.round((width * 7) / 9);
    sync();
  }
  function move(e: PointerEvent) {
    if (visible && !paused && !motion.matches && e.pointerType === "mouse") {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = (e.clientY / innerHeight) * 2 - 1;
    }
  }
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);
  resize();
  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", move);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
    destroy() {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      canvas.classList.remove("live", "highlights");
      canvas.width = 0;
    },
  };
}
