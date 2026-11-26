/** 4·5·8장 그림: 코드 구성음 건반 패널, 자리바꿈, 베이스 코드톤 모양 */
import { Chord, Note } from "tonal";
import { BASS, pitchAt, positionFrom } from "~/lib/fretboard";
import { keyRange, pianoLayout } from "~/lib/piano";
import {
  type ChordTone,
  chordTones,
  chordTypeName,
  type DegreeGroup,
  degreeFormula,
  displayChord,
  displayNote,
  invert,
} from "~/lib/theory";
import { C, GROUP_COLOR, GROUP_LEGEND } from "./colors";
import { FretboardBase, FretMark, fretLayout } from "./FretboardBase";
import { PianoKeys } from "./PianoKeys";
import { Dot, Legend, type LegendItem, PanelGrid, Svg } from "./primitives";
import { arpeggioThenChord, useSequence } from "./useSequence";

const toneColor = (t: ChordTone) => (t.bass ? C.bass : GROUP_COLOR[t.group]);

type Formula = "notes" | "degrees" | "slash" | "inversion";

const INVERSION_NAME = ["기본형", "1전위", "2전위", "3전위"];
const BOTTOM_NAME: Record<DegreeGroup, string> = {
  root: "루트",
  third: "3도",
  fifth: "5도",
  seventh: "7도",
  other: "",
};

function formulaText(symbol: string, tones: ChordTone[], formula: Formula): string {
  if (formula === "notes") return tones.map((t) => t.label).join(" · ");
  if (formula === "degrees") return degreeFormula(tones);
  if (formula === "slash") {
    const [upper] = symbol.split("/");
    const chordNotes = tones.filter((t) => !t.bass).map((t) => t.label);
    return `베이스 ${tones[0].label} + ${displayChord(upper)} 코드(${chordNotes.join("·")})`;
  }
  return `${tones.map((t) => t.label).join(" · ")} (${BOTTOM_NAME[tones[0].group]}가 맨 아래)`;
}

interface PanelProps {
  chord: string;
  formula?: Formula;
  /** 제목. 없으면 코드 기호 (showType이면 "C (Major)") */
  title?: string;
  showType?: boolean;
  /** 자리바꿈 (1 = 1전위) */
  inversion?: number;
  /** 루트 옥타브 */
  octave?: number;
  /** 건반 범위 [낮은 midi, 높은 midi]. ChordGrid가 패널끼리 같은 범위를 쓰도록 넘깁니다. */
  range?: [number, number];
}

const voiced = (chord: string, inversion = 0, octave = 4) =>
  inversion ? invert(chordTones(chord, octave), inversion) : chordTones(chord, octave);

/** 코드 하나: 제목(누르면 한 음씩 → 화음으로 재생) + 건반 + 공식 */
export function ChordPanel({
  chord,
  formula = "notes",
  title,
  showType = false,
  inversion = 0,
  octave = 4,
  range,
}: PanelProps) {
  const tones = voiced(chord, inversion, octave);
  const [lo, hi] = range ?? keyRange(tones.map((t) => t.midi));
  const lay = pianoLayout(lo, hi, { kw: 40, kh: 130, bw: 26, bh: 80 });
  const { y0, kh, bh } = lay.dims;
  const name = displayChord(chord);
  const heading = title ?? (showType ? `${name} (${chordTypeName(chord)})` : name);
  const seq = useSequence(arpeggioThenChord(tones.map((t) => t.pitch)));
  // step 0..n-1 = 한 음씩, step n = 화음 전체
  const isOn = (i: number) => seq.step === i || seq.step === tones.length;
  const idle = seq.state === "idle";
  // 음 목록이나 도수 공식이면 지금 울리는 음을 공식에서도 강조합니다
  const parts =
    formula === "notes"
      ? tones.map((t) => t.label)
      : formula === "degrees" && !tones.some((t) => t.bass)
        ? tones.map((t) => (t.degree === "R" ? "1" : t.degree))
        : null;
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={seq.toggle}
        className="mb-2 inline-flex items-center gap-1.5 rounded-full px-2 font-semibold text-ink hover:text-accent"
        aria-label={idle ? `${heading} 한 음씩 듣고 화음으로 듣기` : "재생 멈추기"}
      >
        <span className="w-3 text-xs text-accent">{idle ? "▶" : seq.state === "loading" ? "…" : "■"}</span>
        {heading}
      </button>
      <Svg
        width={lay.width}
        height={kh + y0 * 2}
        label={`${heading}: ${tones.map((t) => t.label).join(", ")}`}
      >
        <PianoKeys layout={lay} pressed={tones.filter((_, i) => isOn(i)).map((t) => t.midi)} />
        {/* 표시는 클릭을 가로채지 않게 해서, 그 아래 건반을 누르면 한 음씩 들립니다 */}
        <g pointerEvents="none">
          {tones.map((t, i) => {
            const k = lay.key(t.midi);
            return (
              <g key={t.midi} className="press press-mark" data-pressed={isOn(i) || undefined}>
                <Dot
                  x={k.cx}
                  y={k.black ? y0 + bh - 19 : y0 + kh - 24}
                  r={k.black ? 15 : 17}
                  ring
                  fill={toneColor(t)}
                  label={t.label}
                />
              </g>
            );
          })}
        </g>
      </Svg>
      <div className="mt-1.5 text-sm font-medium text-muted">
        {parts
          ? parts.map((p, i) => (
              <span key={tones[i].midi}>
                {i > 0 && " · "}
                <span className={isOn(i) ? "font-bold text-accent" : undefined}>{p}</span>
              </span>
            ))
          : formulaText(chord, tones, formula)}
      </div>
    </div>
  );
}

/** 코드 구성음 그룹에 맞춘 범례 */
function chordLegend(chords: string[]): LegendItem[] {
  const all = chords.flatMap((c) => chordTones(c));
  const items: LegendItem[] = [];
  if (all.some((t) => t.bass)) items.push({ color: C.bass, label: "베이스 음 (슬래시 뒤)" });
  const groups = new Set(all.filter((t) => !t.bass).map((t) => t.group));
  for (const g of ["root", "third", "other", "fifth", "seventh"] as DegreeGroup[]) {
    if (!groups.has(g)) continue;
    const label =
      g === "other" ? `${GROUP_LEGEND.other}${groups.has("third") ? "" : ", 3도 대신"}` : GROUP_LEGEND[g];
    items.push({ color: GROUP_COLOR[g], label });
  }
  return items;
}

/** 여러 코드를 나란히. 예: <ChordGrid chords={["C", "Cm", "Cdim", "Caug"]} formula="degrees" showType /> */
export function ChordGrid({
  chords,
  cols = 2,
  ...panel
}: Omit<PanelProps, "chord" | "range"> & { chords: string[]; cols?: 1 | 2 | 3 | 4 }) {
  // 패널끼리 건반 범위를 맞춰 크기가 같게 보이도록
  const range = keyRange(chords.flatMap((c) => voiced(c, panel.inversion, panel.octave).map((t) => t.midi)));
  return (
    <>
      <PanelGrid cols={cols}>
        {chords.map((c) => (
          <ChordPanel key={c} chord={c} range={range} {...panel} />
        ))}
      </PanelGrid>
      <Legend
        items={chordLegend(chords)}
        note="코드 이름을 누르면 한 음씩 → 화음으로, 건반을 누르면 그 음만"
      />
    </>
  );
}

/** 기본형과 자리바꿈. 제목은 "1전위: C/E"처럼 맨 아래 음을 슬래시로 씁니다. */
export function InversionGrid({ chord }: { chord: string }) {
  const tones = chordTones(chord);
  const range = keyRange(tones.flatMap((_, i) => voiced(chord, i).map((t) => t.midi)));
  return (
    <>
      <PanelGrid cols={tones.length === 3 ? 3 : 4}>
        {tones.map((t, i) => (
          <ChordPanel
            key={t.note}
            chord={chord}
            inversion={i}
            range={range}
            formula="inversion"
            title={`${INVERSION_NAME[i]}: ${i === 0 ? displayChord(chord) : `${displayChord(chord)}/${t.label}`}`}
          />
        ))}
      </PanelGrid>
      <Legend items={chordLegend([chord])} />
    </>
  );
}

/** 베이스 A·D·G줄(기타 5·4·3번줄과 같음)에서 본 코드 종류별 코드톤 모양. 루트는 A줄 rootFret */
export function ChordShapes({ chords, rootFret = 3 }: { chords: string[]; rootFret?: number }) {
  const strings = BASS.slice(0, 3);
  const root = { string: 2, fret: rootFret };
  return (
    <>
      <PanelGrid cols={2}>
        {chords.map((c) => {
          const ch = Chord.get(c);
          const lay = fretLayout(strings, 6, { fw: 46, sg: 34, xNut: 50, y0: 14, pad: 12 });
          const title = `${chordTypeName(c, { short: true })} (${displayChord(c)})`;
          return (
            <div key={c} className="flex flex-col items-center">
              <div className="mb-1 font-semibold text-ink">{title}</div>
              <Svg width={lay.width} height={lay.height - 10} label={`${title} 코드톤 위치`}>
                <FretboardBase layout={lay} />
                {chordTones(c).map((t, i) => {
                  const p = positionFrom(strings, root, ch.intervals[i], { startString: 1, minFret: 1 });
                  return (
                    <FretMark
                      key={t.note}
                      layout={lay}
                      string={p.string}
                      fret={p.fret}
                      r={14}
                      fill={GROUP_COLOR[t.group]}
                      label={t.degree}
                    />
                  );
                })}
              </Svg>
            </div>
          );
        })}
      </PanelGrid>
      <Legend
        items={chordLegend(chords)}
        note={`루트 = A줄 ${rootFret}프렛 (${displayNote(Note.pitchClass(pitchAt(strings[2], rootFret)))})`}
      />
    </>
  );
}
