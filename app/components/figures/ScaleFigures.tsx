/** 2장 그림: 스케일 건반, 베이스 스케일 패턴, 기타 지판 전체 스케일, 나라별 스케일 비교 */
import { Interval, Note, Scale } from "tonal";
import { BASS, GUITAR, pitchAt, positionFrom, scalePath } from "~/lib/fretboard";
import { pianoLayout } from "~/lib/piano";
import { degreeNumber, displayNote } from "~/lib/theory";
import { C } from "./colors";
import { FretboardBase, FretMark, fretLayout } from "./FretboardBase";
import { PianoKeys } from "./PianoKeys";
import { Bracket, Dot, Label, Legend, Playable, SequenceButton, Svg } from "./primitives";
import { useSequence } from "./useSequence";

interface ScaleNote {
  pitch: string;
  midi: number;
  label: string;
  /** "1", "♭3" … */
  degree: string;
  altered: boolean;
}

/** 스케일을 으뜸음부터 한 옥타브 위 으뜸음까지 (8음) 풉니다 */
function scaleNotes(tonic: string, type: string, octave = 4): ScaleNote[] {
  const s = Scale.get(`${tonic} ${type}`);
  if (s.empty) throw new Error(`알 수 없는 스케일: ${tonic} ${type}`);
  return [...s.intervals, "8P"].map((iv) => {
    const pitch = Note.transpose(`${tonic}${octave}`, iv);
    const alt = Interval.get(iv).alt;
    const num = degreeNumber(iv);
    return {
      pitch,
      midi: Note.midi(pitch) ?? 0,
      label: displayNote(Note.pitchClass(pitch)),
      degree: `${alt < 0 ? "♭".repeat(-alt) : "#".repeat(alt)}${num}`,
      altered: alt !== 0,
    };
  });
}

const TONIC_LEGEND = [
  { color: C.root, label: "으뜸음 (Tonic)" },
  { color: C.tone, label: "스케일 음 (Scale tone)" },
];

/** 스케일 건반: 으뜸음/스케일 음 표시, 아래에 도수와 반음·온음 간격 */
export function ScaleKeyboard({ tonic, type = "major" }: { tonic: string; type?: string }) {
  const notes = scaleNotes(tonic, type);
  const lay = pianoLayout(notes[0].midi, notes[7].midi, { kw: 50, kh: 190, bw: 30, bh: 118 });
  const { y0, kh, bh } = lay.dims;
  const yDeg = y0 + kh + 22;
  const yb = yDeg + 30;
  const name = `${displayNote(tonic)} ${type === "major" ? "메이저" : "마이너"} 스케일`;
  const seq = useSequence(notes.map((n) => n.pitch));
  const current = notes[seq.step];
  return (
    <>
      <Svg width={lay.width} height={yb + 34} label={`${name}: ${notes.map((n) => n.label).join(" ")}`}>
        <PianoKeys layout={lay} pressed={current ? [current.midi] : []} />
        {/* 표시는 클릭을 가로채지 않게 해서, 그 아래 건반을 누르면 한 음씩 들립니다 */}
        <g pointerEvents="none">
          {notes.map((n, i) => {
            const k = lay.key(n.midi);
            return (
              <g key={n.pitch} className="press press-mark" data-pressed={seq.step === i || undefined}>
                <Dot
                  x={k.cx}
                  y={k.black ? y0 + bh - 22 : y0 + kh - 28}
                  r={15}
                  ring
                  fill={i === 0 || i === 7 ? C.root : C.tone}
                  label={n.label}
                />
              </g>
            );
          })}
        </g>
        {notes.map((n, i) => (
          <Label
            key={n.pitch}
            x={lay.key(n.midi).cx}
            y={yDeg}
            size={seq.step === i ? 19 : 15}
            weight={seq.step === i ? 800 : 600}
            fill={seq.step === i || n.altered ? C.accent : C.ink}
          >
            {n.degree.replace(/8$/, "1")}
          </Label>
        ))}
        {notes.slice(0, -1).map((n, i) => {
          const half = notes[i + 1].midi - n.midi === 1;
          return (
            <Bracket
              key={n.pitch}
              x1={lay.key(n.midi).cx + 3}
              x2={lay.key(notes[i + 1].midi).cx - 3}
              y={yb}
              label={half ? "반" : "온"}
              color={half ? C.accent : C.muted}
              strong={half}
            />
          );
        })}
      </Svg>
      <SequenceButton state={seq.state} onClick={seq.toggle} label={name} />
      <Legend items={TONIC_LEGEND} note="숫자 = 도수 (Degree) · 건반을 눌러 한 음씩 듣기" />
    </>
  );
}

/** 베이스 A줄 rootFret에서 시작하는 메이저 스케일 손 모양 (한 프렛 한 손가락) */
export function BassScalePattern({ tonic, rootFret }: { tonic: string; rootFret: number }) {
  const notes = scaleNotes(tonic, "major", 1);
  const ivs = [...Scale.get(`${tonic} major`).intervals, "8P"];
  const root = { string: 2, fret: rootFret };
  const marks = ivs.map((iv, i) => ({
    ...positionFrom(BASS, root, iv, { maxFret: rootFret + 2 }),
    n: notes[i],
  }));
  const frets = Math.max(6, ...marks.map((m) => m.fret + 1));
  const lay = fretLayout(BASS, frets, { fw: frets <= 6 ? 96 : 80, sg: 58, y0: 36 });
  // 1 → 7 → 1 순서로 한 음씩. 소리 높이는 표시 라벨의 octave가 아니라 실제 줄·프렛에서 계산합니다.
  const seq = useSequence(
    marks.map((m) => pitchAt(BASS[m.string], m.fret)),
    { instrument: "bass" },
  );
  const active = marks[seq.step];
  const name = `베이스 A줄 ${rootFret}프렛에서 시작하는 ${tonic} 메이저 스케일`;
  return (
    <>
      <Svg width={lay.width} height={lay.height} label={name}>
        <FretboardBase layout={lay} activeString={active?.string} />
        {marks.map((m, i) => (
          <FretMark
            key={m.n.pitch}
            pressed={seq.step === i}
            layout={lay}
            string={m.string}
            fret={m.fret}
            fill={i === 0 || i === 7 ? C.root : C.tone}
            label={String((i % 7) + 1)}
            note={m.n.label}
          />
        ))}
      </Svg>
      <SequenceButton state={seq.state} onClick={seq.toggle} label={name} />
      <Legend items={[{ color: C.root, label: "1 = 으뜸음 (Tonic)" }]} note="숫자 = 도수, 옆 글자 = 음이름" />
    </>
  );
}

/** 기타 6줄 지판 0~12프렛 전체에 스케일 음 표시. 으뜸음만 주황 */
export function GuitarNeckScale({ tonic, type = "major" }: { tonic: string; type?: string }) {
  const scale = Scale.get(`${tonic} ${type}`);
  const byChroma = new Map(scale.notes.map((n) => [Note.chroma(n), n]));
  const tonicChroma = Note.chroma(tonic);
  const lay = fretLayout(GUITAR, 12, { fw: 66, sg: 40, xNut: 120, y0: 20, pad: 20 });
  // 지판에는 같은 음이 여러 곳이라, 한 옥타브를 가장 낮은 프렛(개방 포지션)으로 차례로 칩니다.
  const path = scalePath(GUITAR, tonic, scale.intervals);
  const seq = useSequence(
    path.map((p) => pitchAt(GUITAR[p.string], p.fret)),
    { instrument: "guitar" },
  );
  const active = path[seq.step];
  const name = `기타 지판 ${tonic} ${type === "major" ? "메이저" : "마이너"} 스케일`;
  return (
    <>
      <Svg width={lay.width} height={lay.height} label={`기타 지판 0~12프렛의 ${tonic} ${type} 스케일 음`}>
        <FretboardBase layout={lay} inlays showOpenNumber activeString={active?.string} />
        {GUITAR.flatMap((s, si) =>
          Array.from({ length: 13 }, (_, f) => {
            const midi = (Note.midi(s.open) ?? 0) + f;
            const name = byChroma.get(midi % 12);
            if (!name) return null;
            return (
              <FretMark
                key={`${s.label}@${midi}`}
                pressed={active?.string === si && active.fret === f}
                layout={lay}
                string={si}
                fret={f}
                r={15}
                fill={midi % 12 === tonicChroma ? C.root : C.tone}
                label={displayNote(name)}
              />
            );
          }),
        )}
      </Svg>
      <SequenceButton state={seq.state} onClick={seq.toggle} label={name} />
      <Legend
        items={[
          { color: C.root, label: `루트 (Root) = ${tonic}` },
          { color: C.tone, label: `${tonic} 메이저 스케일의 나머지 음` },
        ]}
        note="재생: 5번줄 3프렛 C에서 한 옥타브"
      />
    </>
  );
}

const FLAT_NAMES = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];

interface ScaleRow {
  name: string;
  /** tonal 스케일 이름 */
  scale: string;
  /** 그 스케일의 색깔을 만드는 음 (C로부터 반음 수) */
  colorTones?: number[];
}

const WORLD_SCALES: ScaleRow[] = [
  { name: "C 메이저 (비교용)", scale: "major" },
  { name: "스패니시 (프리지안 도미넌트)", scale: "phrygian dominant", colorTones: [1] },
  { name: "국악 계면조 ≈ 마이너 펜타토닉", scale: "minor pentatonic" },
  { name: "일본 미야코부시", scale: "kumoijoshi", colorTones: [1, 8] },
  { name: "블루스", scale: "minor blues", colorTones: [6] },
];

/** 왼쪽 재생 버튼의 크기. 이름 글자는 버튼 오른쪽에서 시작합니다. */
const PLAY_BTN = { w: 76, h: 32, gap: 12 };

/** 비교 그림의 한 줄: [▶ 듣기 버튼] + 스케일 이름 + 12반음 띠. 줄 어디를 눌러도 재생됩니다. */
function ScaleBandRow({
  row,
  tonic,
  y,
  x0,
  cw,
  bold,
}: {
  row: ScaleRow;
  tonic: string;
  y: number;
  x0: number;
  cw: number;
  bold: boolean;
}) {
  const semis = Scale.get(`${tonic} ${row.scale}`).intervals.map((iv) => Interval.semitones(iv) ?? 0);
  const base = Note.midi(`${tonic}4`) ?? 60;
  const seq = useSequence(
    [...semis, 12].map((s) => Note.fromMidi(base + s)),
    { interval: 0.35 },
  );
  // 마지막 단계(한 옥타브 위 으뜸음)는 으뜸음 점이 다시 눌립니다
  const pressed = seq.step < 0 ? undefined : seq.step < semis.length ? semis[seq.step] : 0;
  const { w: bw, h: bh } = PLAY_BTN;
  const icon = 14; // 버튼 안 아이콘 왼쪽 x
  return (
    <Playable label={row.name} onPlay={seq.toggle}>
      <rect x={x0} y={y - 22} width={12 * cw} height={44} rx={8} fill={C.tint} stroke={C.line} />
      {FLAT_NAMES.slice(1).map((n, i) => (
        <line
          key={n}
          x1={x0 + (i + 1) * cw}
          y1={y - 22}
          x2={x0 + (i + 1) * cw}
          y2={y + 22}
          stroke={C.line}
          strokeOpacity={0.6}
        />
      ))}
      <Label x={bw + PLAY_BTN.gap} y={y} anchor="start" weight={bold ? 600 : 400}>
        {row.name}
      </Label>
      {semis.map((s) => (
        <g key={s} className="press press-mark" data-pressed={pressed === s || undefined}>
          <Dot
            x={x0 + (s + 0.5) * cw}
            y={y}
            fill={s === 0 ? C.root : row.colorTones?.includes(s) ? C.seventh : C.tone}
            label={FLAT_NAMES[s]}
            size={13}
          />
        </g>
      ))}
      {/*
        재생 버튼. 루트 점(주황 원)과 헷갈리지 않게 알약 모양 + 글자색 반전 색으로 하고, "듣기" 글자를 함께 둡니다.
        ▶ 듣기 (대기) → … (불러오는 중) → ■ 정지 (재생 중, 주황)
      */}
      <g className="transition-opacity hover:opacity-80">
        <rect
          x={0}
          y={y - bh / 2}
          width={bw}
          height={bh}
          rx={bh / 2}
          fill={seq.state === "playing" ? C.accent : C.ink}
        />
        {seq.state === "idle" && (
          <path d={`M${icon} ${y - 7} L${icon + 11} ${y} L${icon} ${y + 7} Z`} fill={C.paper} />
        )}
        {seq.state === "playing" && (
          <rect x={icon} y={y - 6} width={12} height={12} rx={2} fill={C.onColor} />
        )}
        {seq.state === "loading" ? (
          <Label x={bw / 2} y={y - 2} size={18} fill={C.paper} weight={700}>
            …
          </Label>
        ) : (
          <Label
            x={icon + 20 + (bw - icon - 20 - 10) / 2}
            y={y}
            size={14}
            fill={seq.state === "playing" ? C.onColor : C.paper}
            weight={700}
          >
            {seq.state === "playing" ? "정지" : "듣기"}
          </Label>
        )}
      </g>
    </Playable>
  );
}

/** 같은 으뜸음 위에서 여러 스케일을 12반음 띠로 비교. 줄 왼쪽의 "▶ 듣기" 버튼(또는 줄)을 누르면 그 스케일이 한 음씩 납니다. */
export function ScaleComparison({ tonic = "C", rows = WORLD_SCALES }: { tonic?: string; rows?: ScaleRow[] }) {
  const cw = 52;
  const rh = 62;
  const y0 = 40;
  const x0 = PLAY_BTN.w + PLAY_BTN.gap + 215; // 버튼 + 이름(가장 긴 이름 약 205) 다음부터 띠
  const W = x0 + 12 * cw + 4;
  return (
    <>
      <Svg width={W} height={y0 + rows.length * rh + 4} label="같은 C 위에서 비교한 여러 나라의 스케일">
        {FLAT_NAMES.map((n, i) => (
          <Label key={n} x={x0 + (i + 0.5) * cw} y={y0 - 18} size={14} fill={C.muted}>
            {n}
          </Label>
        ))}
        {rows.map((row, r) => (
          <ScaleBandRow
            key={row.name}
            row={row}
            tonic={tonic}
            y={y0 + r * rh + rh / 2}
            x0={x0}
            cw={cw}
            bold={r > 0}
          />
        ))}
      </Svg>
      <Legend
        items={[
          { color: C.root, label: "루트 (Root)" },
          { color: C.tone, label: "스케일 음" },
          { color: C.seventh, label: "그 스케일의 색깔을 만드는 음" },
        ]}
      />
    </>
  );
}
