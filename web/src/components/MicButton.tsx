import { Mic, Square, X } from "lucide-react";
export type Phase =
  "idle" | "request" | "record" | "process" | "play" | "evaluate";
export function MicButton({
  phase,
  level,
  start,
  stop,
}: {
  phase: Phase;
  level: number;
  start: () => void;
  stop: () => void;
}) {
  const recording = phase === "record",
    waiting = phase === "process" || phase === "request";
  return (
    <button
      className={"primary mic " + (recording ? "record" : "")}
      onClick={recording || waiting ? stop : start}
    >
      {recording ? (
        <>
          <Square /> सुन रहा हूँ{" "}
          <span className="wave" aria-hidden>
            {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 0.3].map((x, i) => (
              <i key={i} style={{ height: 4 + x * level * 33 }} />
            ))}
          </span>{" "}
          रोकें
        </>
      ) : waiting ? (
        <>
          <X />
          {phase === "process" ? "जवाब समझ रहा हूँ" : "माइक की अनुमति दें"} · रद्द करें
        </>
      ) : (
        <>
          <Mic />
          बोलकर जवाब दें
        </>
      )}
    </button>
  );
}
