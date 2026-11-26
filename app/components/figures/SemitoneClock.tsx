/** 7장 그림: 반음 시계 (12음을 시계처럼 배치, 시계 방향 한 칸 = 반음) */
import { Note } from "tonal";
import { displayNote } from "~/lib/theory";
import { C } from "./colors";
import { Label, Playable, Svg } from "./primitives";

const CX = 260;
const CY = 250;
const R = 175;

const polar = (i: number, r: number, offsetDeg = 0) => {
  const a = ((-90 + i * 30 + offsetDeg) * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)] as const;
};

/** examples: 화살표로 보여 줄 이동 (예: ["C", "D"] = C에서 D로) */
export function SemitoneClock({
  examples = [
    ["C", "D"],
    ["F", "G"],
    ["G", "A"],
    ["A", "B"],
  ],
}: {
  examples?: [string, string][];
}) {
  const notes = Array.from({ length: 12 }, (_, i) => Note.fromMidiSharps(60 + i));
  const arc = (from: number, to: number) => {
    const rr = R - 52;
    const [x1, y1] = polar(from, rr, 9);
    const [x2, y2] = polar(to < from ? to + 12 : to, rr, -9);
    return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${rr} ${rr} 0 0 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  };
  const steps = examples.map(([a, b]) => (((Note.chroma(b) - Note.chroma(a)) % 12) + 12) % 12);
  const same = steps.every((s) => s === steps[0]);
  return (
    <Svg width={520} height={520} label="반음 시계: 시계 방향으로 한 칸이 반음">
      <defs>
        <marker
          id="clock-arrow"
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto"
        >
          <path d="M1 1L8 5L1 9" fill="none" stroke={C.accent} strokeWidth={2} />
        </marker>
      </defs>
      <circle cx={CX} cy={CY} r={R} fill="none" stroke={C.line} strokeWidth={2} />
      {examples.map(([a, b]) => (
        <path
          key={a + b}
          d={arc(Note.chroma(a), Note.chroma(b))}
          fill="none"
          stroke={C.accent}
          strokeWidth={3}
          markerEnd="url(#clock-arrow)"
        />
      ))}
      {notes.map((p, i) => {
        const [x, y] = polar(i, R);
        const pc = Note.pitchClass(p);
        const white = !pc.includes("#");
        return (
          <Playable key={p} pitches={[p]} label={pc}>
            <circle
              cx={x}
              cy={y}
              r={30}
              fill={white ? C.keyWhite : C.keyBlack}
              stroke={C.ink}
              strokeWidth={1.5}
            />
            {white ? (
              <Label x={x} y={y} size={18} weight={700} fill={C.keyInk}>
                {pc}
              </Label>
            ) : (
              <>
                <Label x={x} y={y - 8} size={12} fill={C.onColor} weight={600}>
                  {pc}
                </Label>
                <Label x={x} y={y + 8} size={12} fill={C.keyBlackSub}>
                  {displayNote(Note.enharmonic(pc))}
                </Label>
              </>
            )}
          </Playable>
        );
      })}
      <Label x={CX} y={CY - 14} weight={600}>
        시계 방향 = 반음씩 위로
      </Label>
      <Label x={CX} y={CY + 12} size={14} fill={C.accent} weight={600}>
        {`예: ${examples.map(([a, b]) => `${a}→${b}`).join(", ")}`}
      </Label>
      {same && (
        <Label x={CX} y={CY + 34} size={13} fill={C.muted}>
          {`(모두 반음 ${steps[0]}개 위로)`}
        </Label>
      )}
    </Svg>
  );
}
