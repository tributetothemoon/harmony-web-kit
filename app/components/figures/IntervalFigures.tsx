/** 3장 그림: 음정 성질 건반, 성질 사다리, 음정 자, 베이스 음정 모양 */
import { Interval, Note } from "tonal";
import { BASS, positionFrom } from "~/lib/fretboard";
import { pianoLayout } from "~/lib/piano";
import { displayNote } from "~/lib/theory";
import { C } from "./colors";
import { FretboardBase, FretMark, fretLayout } from "./FretboardBase";
import { PianoKeys } from "./PianoKeys";
import { Label, Legend, type LegendItem, Playable, Svg, Tag } from "./primitives";

/** tonal "3m" → 교재 표기 "m3" */
export function intervalName(iv: string): string {
  const i = Interval.get(iv);
  return `${i.q}${i.num}`;
}

/** 반음 수 → 음정 이름. 트라이톤(6)과 8반음은 교재대로 두 이름을 모두 보여 줍니다. */
const ENHARMONIC: Record<number, string[]> = { 6: ["A4", "d5"], 8: ["A5", "m6"] };
export function intervalNamesFromSemitones(semis: number): string[] {
  return ENHARMONIC[semis] ?? [intervalName(Interval.fromSemitones(semis))];
}

/** 완전 = 보라, 장 = 초록, 단·증·감 = 주황 */
export function qualityColor(name: string): string {
  const q = name[0];
  return q === "P" ? C.perfect : q === "M" ? C.major : C.altered;
}

const QUALITY_LEGEND: LegendItem[] = [
  { color: C.perfect, label: "완전 (P)", shape: "square" },
  { color: C.major, label: "장 (M)", shape: "square" },
  { color: C.altered, label: "반음 이동: 단(m)·증(A)·감(d)", shape: "square" },
];

const DIMS = { kw: 64, kh: 200, bw: 44, bh: 130, y0: 50 };

/**
 * root부터 한 옥타브 건반 위에 root 기준 음정 이름을 붙입니다.
 * 흰 건반 위 = 기본 성질(P/M), 검은 건반 안 = 반음 이동한 음정. black=false면 흰 건반만.
 */
export function IntervalKeyboard({ root, black = true }: { root: string; black?: boolean }) {
  const base = Note.midi(`${root}4`) ?? 60;
  const lay = pianoLayout(base, base + 12, DIMS);
  const { y0, kh, bh } = lay.dims;
  const rootName = displayNote(root);
  return (
    <>
      <Svg
        width={lay.width}
        height={y0 + kh + 4}
        label={`${rootName} 기준 음정: 흰 건반은 기본 성질${black ? ", 검은 건반은 반음 이동한 음정" : ""}`}
      >
        <PianoKeys
          layout={lay}
          label={(k) => {
            if (!k.black)
              return (
                <Label x={k.cx} y={y0 + kh - 24} size={17} weight={600} fill={C.keyInk}>
                  {k.letter}
                </Label>
              );
            if (!black) return null;
            const pc = Note.pitchClass(k.pitch);
            return (
              <>
                <Label x={k.cx} y={y0 + 18} size={13} fill={C.onColor} weight={600}>
                  {pc}
                </Label>
                <Label x={k.cx} y={y0 + 36} size={13} fill={C.keyBlackSub}>
                  {displayNote(Note.enharmonic(pc))}
                </Label>
              </>
            );
          }}
        />
        {lay.whites.map((k) => {
          const name = intervalName(Interval.distance(`${root}4`, k.pitch));
          return (
            <Playable
              key={k.midi}
              pitches={[`${root}4`, k.pitch]}
              label={`${rootName}에서 ${name}`}
              arpeggio={0.4}
            >
              <Tag
                x={k.cx}
                y={y0 - 26}
                w={lay.dims.kw - 16}
                h={28}
                fill={qualityColor(name)}
                label={name}
                size={15}
              />
            </Playable>
          );
        })}
        {black &&
          lay.blacks.map((k) => {
            const names = intervalNamesFromSemitones(k.midi - base);
            return names.map((n, j) => (
              <Playable key={n} pitches={[`${root}4`, k.pitch]} label={`${rootName}에서 ${n}`} arpeggio={0.4}>
                <Tag
                  x={k.cx}
                  y={y0 + bh - 18 - 30 * (names.length - 1 - j)}
                  w={38}
                  h={24}
                  fill={qualityColor(n)}
                  label={n}
                  size={13}
                />
              </Playable>
            ));
          })}
      </Svg>
      <Legend items={black ? QUALITY_LEGEND : QUALITY_LEGEND.slice(0, 2)} note="음정 이름을 눌러 듣기" />
    </>
  );
}

const QUALITY_KO: Record<string, [string, string]> = {
  P: ["완전", "Perfect"],
  M: ["장", "Major"],
  m: ["단", "minor"],
  d: ["감", "dim."],
  A: ["증", "Aug."],
};

/** 기본 성질에서 반음 좁히고 넓히면 바뀌는 이름 (3도, 5도) */
export function QualityLadder({ root = "C" }: { root?: string }) {
  const rows = [
    { label: "3도", items: ["3m", "3M"], base: "3M" },
    { label: "5도", items: ["5d", "5P", "5A"], base: "5P" },
  ];
  const bw = 168;
  const bh = 66;
  const gap = 92;
  const x0 = 70;
  const W = x0 + 3 * bw + 2 * gap + 4;
  return (
    <Svg width={W} height={rows.length * (bh + 44)} label="반음을 좁히면 단·감, 넓히면 증이 됩니다">
      {rows.map((row, r) => {
        const y = 20 + r * (bh + 44);
        const baseK = row.items.indexOf(row.base);
        const xs = row.items.map((_, k) => x0 + k * (bw + gap));
        return (
          <g key={row.label}>
            <Label x={20} y={y + bh / 2} size={17} weight={600}>
              {row.label}
            </Label>
            {row.items.map((iv, k) => {
              const i = Interval.get(iv);
              const [ko, en] = QUALITY_KO[i.q];
              const target = Note.transpose(root, iv);
              const isBase = k === baseK;
              const color = isBase ? qualityColor(intervalName(iv)) : C.altered;
              return (
                <Playable
                  key={iv}
                  pitches={[`${root}4`, Note.transpose(`${root}4`, iv)]}
                  label={`${ko}${i.num}도`}
                  arpeggio={0.4}
                >
                  <rect
                    x={xs[k]}
                    y={y}
                    width={bw}
                    height={bh}
                    rx={8}
                    fill={isBase ? color : C.paper}
                    stroke={color}
                    strokeWidth={2}
                  />
                  <Label x={xs[k] + bw / 2} y={y + 23} weight={600} fill={isBase ? C.onColor : C.altered}>
                    {`${ko}${i.num}도 (${en} ${i.num === 3 ? "3rd" : "5th"})`}
                  </Label>
                  <Label x={xs[k] + bw / 2} y={y + 46} size={13} fill={isBase ? C.onColor : C.muted}>
                    {`${displayNote(root)}→${displayNote(target)} · 반음 ${i.semitones}`}
                  </Label>
                </Playable>
              );
            })}
            {row.items.map((iv, k) => {
              if (k === baseK) return null;
              const d = k < baseK ? -1 : 1;
              const bx = xs[baseK] + (d < 0 ? 0 : bw);
              const tx = xs[k] + (d < 0 ? bw : 0);
              const ym = y + bh / 2;
              return (
                <g key={`a-${iv}`}>
                  <line x1={bx} y1={ym} x2={tx - d * 4} y2={ym} stroke={C.altered} strokeWidth={2.5} />
                  <path
                    d={`M${tx - d * 12} ${ym - 7} L${tx - d * 2} ${ym} L${tx - d * 12} ${ym + 7}`}
                    fill="none"
                    stroke={C.altered}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                  />
                  <Label x={(bx + tx) / 2} y={ym - 16} size={13} fill={C.altered} weight={600}>
                    {d < 0 ? "반음 좁게" : "반음 넓게"}
                  </Label>
                </g>
              );
            })}
          </g>
        );
      })}
    </Svg>
  );
}

/** 음정 자: 건반 안 = root로부터의 반음 수, 아래 = 음정 약어 */
export function IntervalRuler({ root = "C" }: { root?: string }) {
  const base = Note.midi(`${root}4`) ?? 60;
  const lay = pianoLayout(base, base + 12, { ...DIMS, y0: 4 });
  const { y0, kh, bh } = lay.dims;
  const r1 = y0 + kh + 26;
  const r2 = r1 + 38;
  return (
    <>
      <Svg width={lay.width} height={r2 + 34 + 16} label={`${root} 기준 음정 자: 반음 수와 음정 약어`}>
        <PianoKeys
          layout={lay}
          label={(k) => (
            <Label
              x={k.cx}
              y={k.black ? y0 + bh - 20 : y0 + kh - 26}
              size={k.black ? 15 : 18}
              weight={600}
              fill={k.black ? C.onColor : C.keyInk}
            >
              {k.midi - base}
            </Label>
          )}
        />
        {[lay.whites[0], lay.whites[lay.whites.length - 1]].map((k) => (
          <Label key={k.midi} x={k.cx} y={y0 + kh - 56} size={14} fill={C.keyMuted}>
            {displayNote(root)}
          </Label>
        ))}
        {lay.keys.map((k) => {
          const s = k.midi - base;
          const names = s === 12 ? ["P8"] : s === 0 ? ["P1"] : intervalNamesFromSemitones(s);
          return names.map((n, j) => (
            <Playable key={n} pitches={[`${root}4`, k.pitch]} label={n} arpeggio={0.4}>
              <Tag x={k.cx} y={(k.black ? r2 : r1) + j * 34} w={44} fill={qualityColor(n)} label={n} />
            </Playable>
          ));
        })}
      </Svg>
      <Legend
        items={[
          { color: C.perfect, label: "완전 (P)", shape: "square" },
          { color: C.major, label: "장 (M)", shape: "square" },
          { color: C.altered, label: "단(m)·증(A)·감(d)", shape: "square" },
        ]}
        note={`건반 안 숫자 = ${root}로부터의 반음 수`}
      />
    </>
  );
}

/** 베이스 A줄 루트 기준 음정 모양 (3도·4도·5도는 D줄, 옥타브는 G줄) */
export function BassIntervals({ rootFret = 3 }: { rootFret?: number }) {
  const root = { string: 2, fret: rootFret };
  const rootPitch = Note.fromMidi((Note.midi(BASS[2].open) ?? 0) + rootFret);
  const ivs = ["3m", "3M", "4P", "5d", "5P", "5A", "8P"];
  const lay = fretLayout(BASS, 6, { sg: 62, y0: 40 });
  const color = (iv: string) => {
    const n = Interval.get(iv).num;
    return n === 3 ? C.third : n === 5 ? C.fifth : C.tone;
  };
  return (
    <>
      <Svg width={lay.width} height={lay.height} label={`베이스 A줄 ${rootFret}프렛을 루트로 한 음정 모양`}>
        <FretboardBase layout={lay} />
        <FretMark
          layout={lay}
          string={2}
          fret={rootFret}
          fill={C.root}
          label="R"
          note={displayNote(Note.pitchClass(rootPitch))}
          r={19}
        />
        {ivs.map((iv) => {
          const p = positionFrom(BASS, root, iv, { startString: 1 });
          return (
            <FretMark
              key={iv}
              layout={lay}
              string={p.string}
              fret={p.fret}
              fill={color(iv)}
              label={intervalName(iv)}
              note={displayNote(Note.pitchClass(Note.transpose(rootPitch, iv)))}
              r={19}
            />
          );
        })}
      </Svg>
      <Legend
        items={[
          { color: C.root, label: "R = 루트 (Root)" },
          { color: C.third, label: "3도 (3rd)" },
          { color: C.fifth, label: "5도 (5th)" },
          { color: C.tone, label: "4도·8도 (4th·Octave)" },
        ]}
      />
    </>
  );
}
