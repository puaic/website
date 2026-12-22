// A torus knot with a travelling wave across its cross-section.
// The pre-rendered filaments and moving lights share the same projection.
const tau = Math.PI * 2;
function sample(t: number, u: number) {
  const radius = 1.87 + 0.76 * Math.cos(3 * t);
  const a = u + 3 * t + 0.45 * Math.sin(5 * t);
  const r = radius + (0.46 + 0.2 * Math.sin(3 * t + u * 2)) * Math.cos(a);
  const x = r * Math.cos(2 * t),
    y = r * Math.sin(2 * t);
  const z = 1.06 * Math.sin(3 * t) + 0.54 * Math.sin(a);
  const depth = y * 0.52 + z * 0.85;
  const scale = 102 / (1 - depth * 0.07);
  return [
    450 + (x * 0.93 - y * 0.24 + z * 0.17) * scale,
    345 + (y * 0.79 - z * 0.51 + x * 0.28) * scale,
    depth,
  ];
}
export function mount(canvas: HTMLCanvasElement) {
  if (typeof Path2D === "undefined") return;
  const context = canvas.getContext("2d");
  if (!context) return;
  const ctx = context;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false,
    paused = false,
    frame = 0,
    last = 0,
    time = 0,
    x = 0,
    y = 0,
    tx = 0,
    ty = 0;
  const compact = innerWidth < 760 || navigator.hardwareConcurrency <= 4;
  // The static poster is the same geometry. Keep it under the animated particles.
  function draw() {
    ctx.clearRect(0, 0, 900, 700);
    ctx.fillStyle = "#e8ffff";
    for (let i = 0; i < (compact ? 26 : 58); i++) {
      const t = (i * 2.39996 + time * (0.09 + (i % 4) * 0.018)) % tau;
      const [a, b, z] = sample(t, i * 1.61);
      if (i % 3 === 0) {
        ctx.strokeStyle = i % 2 ? "#79eaff" : "#af91ff";
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        for (let k = 0; k < 14; k++) {
          const [px, py, pz] = sample(t - k * 0.003, i * 1.61);
          ctx.lineTo(px + x * (2 + pz), py + y * (2 + pz));
        }
        ctx.stroke();
      }
      ctx.globalAlpha = 0.58 + 0.38 * Math.sin(i + time * 1.6);
      ctx.beginPath();
      ctx.arc(a + x * (2 + z), b + y * (2 + z), 1.55 + z * 0.46, 0, tau);
      ctx.fill();
    }
  }
  function tick(now: number) {
    const dt = now - last;
    if (dt >= (compact ? 48 : 32)) {
      time += Math.min(dt, 80) / 1000;
      last = now;
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      draw();
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    if (!visible || document.hidden) return;
    draw();
    canvas.classList.add("live");
    if (!paused && !motion.matches) frame = requestAnimationFrame(tick);
  }
  function move(e: PointerEvent) {
    if (!visible || paused || motion.matches || e.pointerType !== "mouse")
      return;
    tx = (e.clientX / innerWidth - 0.5) * 4;
    ty = (e.clientY / innerHeight - 0.5) * 4;
  }
  canvas.width = compact ? 540 : 900;
  canvas.height = compact ? 420 : 700;
  ctx.scale(canvas.width / 900, canvas.height / 700);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(canvas);
  window.addEventListener("pointermove", move);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  return {
    pause(value: boolean) {
      paused = value;
      sync();
    },
    destroy() {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("pointermove", move);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      canvas.classList.remove("live");
    },
  };
}
