"use client";
import { useEffect, useRef } from "react";
export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  const control =
    useRef<ReturnType<typeof import("./network").mount>>(undefined);
  useEffect(() => {
    let disposed = false;
    function start() {
      import("./network")
        .then(({ mount }) => {
          if (!disposed && ref.current) {
            control.current = mount(ref.current);
          }
        })
        .catch(() => {
          /* The static poster stays visible. */
        });
    }
    // Paint the preloaded static artwork before scheduling canvas work.
    const frame = requestAnimationFrame(() => {
      if ("requestIdleCallback" in window)
        idle = requestIdleCallback(start, { timeout: 900 });
      else start();
    });
    let idle: number | undefined;
    return () => {
      cancelAnimationFrame(frame);
      if (idle !== undefined) cancelIdleCallback(idle);
      disposed = true;
      control.current?.destroy();
    };
  }, []);
  return (
    <div className="sculpture">
      <div className="field" aria-hidden>
        <canvas ref={ref} />
      </div>
    </div>
  );
}
