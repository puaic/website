"use client";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
export function Sculpture() {
  const ref = useRef<HTMLCanvasElement>(null);
  const control =
    useRef<ReturnType<typeof import("./network").mount>>(undefined);
  const [paused, set] = useState(false);
  useEffect(() => {
    let disposed = false;
    import("./network")
      .then(({ mount }) => {
        if (!disposed && ref.current) {
          control.current = mount(ref.current);
        }
      })
      .catch(() => {
        /* The static poster stays visible. */
      });
    return () => {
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
          control.current?.pause(!paused);
          set(!paused);
        }}
      >
        {paused ? <Play size={15} /> : <Pause size={15} />}
      </button>
    </div>
  );
}
