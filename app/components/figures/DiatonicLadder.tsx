/** 6·8장 그림: 메이저 키의 다이아토닉 코드 (스케일 위에 3도씩 쌓기) */
import { Chord, Key } from "tonal";
import { chordTones, type DegreeGroup, displayChord } from "~/lib/theory";
import { C, GROUP_COLOR, GROUP_LEGEND } from "./colors";
import { Label, Legend, Playable, Svg } from "./primitives";
import { arpeggioThenChord, useSequence } from "./useSequence";

const QUALITY: Record<string, { name: string; color: string }> = {
  major: { name: "Major", color: C.qMajor },
  minor: { name: "minor", color: C.qMinor },
  diminished: { name: "dim", color: C.qDim },
  "major seventh": { name: "maj7", color: C.qMajor },
  "dominant seventh": { name: "7", color: C.qDom },
  "minor seventh": { name: "m7", color: C.qMinor },
  "half-diminished": { name: "m7♭5", color: C.qDim },
};

/** 로마 숫자 표기: 메이저 계열 대문자, 마이너 계열 소문자, dim은 °, 하프 디미니시는 ø */
function roman(grade: string, type: string, seventh: boolean): string {
  const lower =
    type === "minor" || type === "diminished" || type === "minor seventh" || type === "half-diminished";
  const r = lower ? grade.toLowerCase() : grade;
  if (!seventh) return type === "diminished" ? `${r}°` : r;
  if (type === "half-diminished") return `${r}ø7`;
  if (type === "major seventh") return `${r}maj7`;
  return `${r}7`;
}

/** 예: <DiatonicLadder tonic="C" /> · 세븐스: <DiatonicLadder tonic="C" sevenths /> */
export function DiatonicLadder({ tonic, sevenths = false }: { tonic: string; sevenths?: boolean }) {
  const key = Key.majorKey(tonic);
  const symbols = sevenths ? key.chords : key.triads;
  const n = sevenths ? 4 : 3;
  const cw = 92;
  const bh = 34;
  const gap = 6;
  const y0 = 4;
  const yb = y0 + n * (bh + gap) + 6;
  const W = symbols.length * cw + 8;
  const chords = symbols.map((sym) => chordTones(sym));
  // 한 훅으로 두 가지를 재생합니다: tag "all" = 코드를 차례로, tag "k" = k번째 코드를 한 음씩 → 화음
  const seq = useSequence(
    chords.map((tones) => tones.map((t) => t.pitch)),
    { interval: 0.9 },
  );
  /** k번째 코드의 j번째 음 상자가 켜졌는지 */
  const lit = (k: number, j: number) =>
    seq.tag === "all" ? seq.step === k : seq.tag === String(k) && (seq.step === j || seq.step === n);
  const playOne = (k: number) =>
    seq.tag === String(k)
      ? seq.stop()
      : seq.play(arpeggioThenChord(chords[k].map((t) => t.pitch)), { tag: String(k), interval: 0.45 });
  return (
    <>
      <Svg
        width={W}
        height={yb + 100}
        label={`${tonic} 메이저의 다이아토닉 ${sevenths ? "세븐스 " : ""}코드`}
      >
        {symbols.map((sym, k) => {
          const tones = chords[k];
          const type = Chord.get(sym).type;
          const q = QUALITY[type] ?? { name: type, color: C.tone };
          const x = 4 + k * cw;
          const name = displayChord(sym);
          const allOn = tones.every((_, j) => lit(k, j));
          return (
            <Playable key={sym} label={`${name} 한 음씩 듣고 화음으로`} onPlay={() => playOne(k)}>
              {tones.map((t, j) => {
                const y = y0 + (n - 1 - j) * (bh + gap);
                const on = lit(k, j);
                return (
                  <g key={t.note} className="press" data-pressed={on || undefined}>
                    <rect
                      className="press-fill"
                      x={x + 8}
                      y={y}
                      width={cw - 16}
                      height={bh}
                      rx={6}
                      fill={GROUP_COLOR[t.group]}
                      opacity={on ? 0.55 : 0.16}
                    />
                    <rect x={x + 8} y={y} width={5} height={bh} rx={2} fill={GROUP_COLOR[t.group]} />
                    <Label x={x + cw / 2 + 2} y={y + bh / 2} size={16} weight={on ? 800 : 600}>
                      {t.label}
                    </Label>
                  </g>
                );
              })}
              <g className="press press-mark" data-pressed={allOn || undefined}>
                <rect x={x + 8} y={yb} width={cw - 16} height={40} rx={6} fill={q.color} />
                <Label
                  x={x + cw / 2}
                  y={yb + 20}
                  size={name.length < 6 ? 17 : 14}
                  fill={C.onColor}
                  weight={700}
                >
                  {name}
                </Label>
              </g>
              <Label x={x + cw / 2} y={yb + 62} size={16} weight={600} fill={allOn ? C.accent : C.ink}>
                {roman(key.grades[k], type, sevenths)}
              </Label>
              <Label x={x + cw / 2} y={yb + 86} size={13} fill={q.color} weight={600}>
                {q.name}
              </Label>
            </Playable>
          );
        })}
      </Svg>
      <Legend
        items={(["root", "third", "fifth", ...(sevenths ? ["seventh"] : [])] as DegreeGroup[]).map((g) => ({
          color: GROUP_COLOR[g],
          label: GROUP_LEGEND[g],
        }))}
        note="코드를 누르면 한 음씩 → 화음으로"
      />
      <div className="not-prose mt-3 flex justify-center">
        <button
          type="button"
          onClick={() =>
            seq.tag === "all"
              ? seq.stop()
              : seq.play(
                  chords.map((tones) => tones.map((t) => t.pitch)),
                  { tag: "all" },
                )
          }
          aria-label={seq.tag === "all" ? "재생 멈추기" : "다이아토닉 코드 차례로 듣기"}
          className="min-w-36 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
        >
          {seq.tag !== "all" ? "▶ 차례로 듣기" : seq.state === "loading" ? "불러오는 중…" : "■ 정지"}
        </button>
      </div>
    </>
  );
}
