/** 1장 그림: 음이름, 반음·온음, 한 줄 지판, 샵·플랫 */
import { Note } from "tonal";
import { type PianoKey, pianoLayout } from "~/lib/piano";
import { displayNote } from "~/lib/theory";
import { C } from "./colors";
import { fretLayout } from "./FretboardBase";
import { PianoKeys } from "./PianoKeys";
import { Bracket, Label, Legend, Playable, Svg } from "./primitives";

const SOLFEGE: Record<string, string> = { C: "도", D: "레", E: "미", F: "파", G: "솔", A: "라", B: "시" };
const C4 = 60;
const DIMS = { kw: 64, kh: 200, bw: 38, bh: 124 };

/** 흰 건반 사이가 반음인지 (E-F, B-C) */
const isHalf = (a: PianoKey, b: PianoKey) => b.midi - a.midi === 1;

/** 건반 위의 음이름과 도레미 */
export function NoteNamesKeyboard() {
  const lay = pianoLayout(C4, C4 + 12, DIMS);
  const { y0, kh } = lay.dims;
  return (
    <Svg
      width={lay.width}
      height={kh + y0 * 2}
      label="건반 위의 음이름 C D E F G A B와 계이름 도 레 미 파 솔 라 시"
    >
      <PianoKeys
        layout={lay}
        label={(k) =>
          !k.black && (
            <>
              <Label x={k.cx} y={y0 + kh - 48} size={22} weight={600} fill={C.keyInk}>
                {k.letter}
              </Label>
              <Label x={k.cx} y={y0 + kh - 20} size={14} fill={C.keyMuted}>
                {SOLFEGE[k.letter]}
              </Label>
            </>
          )
        }
      />
    </Svg>
  );
}

/** 이웃한 흰 건반 사이의 반음과 온음 */
export function HalfWholeSteps() {
  const lay = pianoLayout(C4, C4 + 12, DIMS);
  const { y0, kh } = lay.dims;
  const yb = y0 + kh + 22;
  return (
    <>
      <Svg width={lay.width} height={yb + 34} label="흰 건반 사이 간격: E-F와 B-C는 반음, 나머지는 온음">
        <PianoKeys
          layout={lay}
          label={(k) =>
            !k.black && (
              <Label x={k.cx} y={y0 + kh - 30} size={20} weight={600} fill={C.keyInk}>
                {k.letter}
              </Label>
            )
          }
        />
        {lay.whites.slice(0, -1).map((a, i) => {
          const b = lay.whites[i + 1];
          const half = isHalf(a, b);
          return (
            <Bracket
              key={a.midi}
              x1={a.cx + 4}
              x2={b.cx - 4}
              y={yb}
              open="up"
              label={half ? "반음" : "온음"}
              color={half ? C.accent : C.muted}
              strong={half}
            />
          );
        })}
      </Svg>
      <Legend
        items={[
          { color: C.muted, label: "온음 (Whole step) = 반음 2개" },
          { color: C.accent, label: "반음 (Half step) = 바로 옆 건반" },
        ]}
      />
    </>
  );
}

/** A줄 개방현부터 12프렛까지의 음이름 (기타 5번줄 = 베이스 3번줄) */
export function StringNotes() {
  const lay = fretLayout([{ label: "A줄", open: "A2" }], 12, { fw: 66, xNut: 130, y0: 70, pad: 20 });
  const y = lay.y(0);
  const pitches = Array.from({ length: 13 }, (_, f) => Note.fromMidiSharps(45 + f));
  const natural = (p: string) => !p.includes("#");
  return (
    <>
      <Svg width={lay.width} height={y + 60} label="A줄 0~12프렛 음이름. B-C, E-F 사이는 반음">
        <rect x={lay.dims.xNut - 5} y={y - 26} width={8} height={52} fill={C.ink} />
        <line x1={lay.dims.xNut} y1={y} x2={lay.width - 10} y2={y} stroke={C.muted} strokeWidth={3} />
        {pitches.slice(1).map((_, i) => {
          const x = lay.dims.xNut + (i + 1) * lay.dims.fw;
          return (
            <g key={x}>
              <line x1={x} y1={y - 26} x2={x} y2={y + 26} stroke={C.line} strokeWidth={2} />
              <Label x={x - lay.dims.fw / 2} y={y + 46} size={13} fill={C.muted}>
                {i + 1}
              </Label>
            </g>
          );
        })}
        <Label x={32} y={y} fill={C.muted}>
          A줄
        </Label>
        {pitches.map((p, f) => {
          const x = lay.x(f);
          const pc = Note.pitchClass(p);
          return (
            <Playable key={p} pitches={[p]} label={pc}>
              {natural(p) ? (
                <>
                  <circle cx={x} cy={y} r={19} fill={C.keyWhite} stroke={C.ink} strokeWidth={1.5} />
                  <Label x={x} y={y} size={16} weight={600} fill={C.keyInk}>
                    {pc}
                  </Label>
                </>
              ) : (
                <>
                  <circle cx={x} cy={y} r={19} fill={C.dotAccidental} />
                  <Label x={x} y={y - 7} size={11} fill={C.soft}>
                    {pc}
                  </Label>
                  <Label x={x} y={y + 7} size={11} fill={C.soft}>
                    {displayNote(Note.enharmonic(pc))}
                  </Label>
                </>
              )}
            </Playable>
          );
        })}
        {pitches.slice(0, -1).map((p, f) => {
          const q = pitches[f + 1];
          if (!natural(p) || !natural(q)) return null;
          return (
            <Bracket
              key={p}
              x1={lay.x(f) + 4}
              x2={lay.x(f + 1) - 4}
              y={y - 32}
              open="down"
              label="반음"
              color={C.accent}
              strong
            />
          );
        })}
      </Svg>
      <Legend
        items={[
          { color: C.keyWhite, label: "흰 건반 음 (Natural)", shape: "ring" },
          { color: C.dotAccidental, label: "검은 건반 음 (Sharp / Flat)" },
        ]}
      />
    </>
  );
}

/** 검은 건반의 샵·플랫 이름 */
export function AccidentalNames() {
  const lay = pianoLayout(C4, C4 + 12, DIMS);
  const { y0, kh, bh } = lay.dims;
  return (
    <Svg width={lay.width} height={kh + y0 * 2} label="검은 건반은 왼쪽 음의 샵(#) 또는 오른쪽 음의 플랫(♭)">
      <PianoKeys
        layout={lay}
        label={(k) => {
          if (!k.black)
            return (
              <Label x={k.cx} y={y0 + kh - 30} size={20} weight={600} fill={C.keyInk}>
                {k.letter}
              </Label>
            );
          const pc = Note.pitchClass(k.pitch);
          return (
            <>
              <Label x={k.cx} y={y0 + bh - 38} size={12} fill={C.onColor} weight={600}>
                {pc}
              </Label>
              <Label x={k.cx} y={y0 + bh - 20} size={12} fill={C.keyBlackSub}>
                {displayNote(Note.enharmonic(pc))}
              </Label>
            </>
          );
        }}
      />
    </Svg>
  );
}
