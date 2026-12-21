"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  const control =
    useRef<ReturnType<typeof import("./network").mount>>(undefined);
  const requestedPause = useRef(false);
  const [paused, set] = useState(false);
  useEffect(() => {
    let disposed = false;
    function start() {
      import("./network")
        .then(({ mount }) => {
          if (!disposed && ref.current) {
            control.current = mount(ref.current);
            if (requestedPause.current) control.current?.pause(true);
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
      <button
        className="pause"
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => {
          requestedPause.current = !paused;
          control.current?.pause(!paused);
          set(!paused);
        }}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}
