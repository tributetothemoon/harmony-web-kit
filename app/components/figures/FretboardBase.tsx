import { type InstrumentName, play } from "~/lib/audio";
import { pitchAt, type StringDef } from "~/lib/fretboard";
import { C } from "./colors";
import { Dot, Label, Playable } from "./primitives";

export interface FretDims {
  /** 프렛 폭, 줄 간격, 너트 x, 첫 줄 y, 줄 라벨 영역 폭 */
  fw: number;
  sg: number;
  xNut: number;
  y0: number;
  /** 오른쪽 여백 */
  pad: number;
}

export interface FretLayout {
  strings: StringDef[];
  /** 4줄 = 베이스, 그 외 = 기타 소리 */
  instrument: InstrumentName;
  frets: number;
  dims: FretDims;
  width: number;
  /** 마지막 줄 y */
  bottom: number;
  /** 프렛 번호 영역까지 포함한 높이 */
  height: number;
  /** 프렛 칸 가운데 x. 0 = 개방현(너트 왼쪽) */
  x(fret: number): number;
  y(string: number): number;
}

export function fretLayout(strings: StringDef[], frets: number, partial: Partial<FretDims> = {}): FretLayout {
  const dims: FretDims = { fw: 92, sg: 44, xNut: 90, y0: 24, pad: 30, ...partial };
  const bottom = dims.y0 + dims.sg * (strings.length - 1);
  return {
    strings,
    instrument: strings.length === 4 ? "bass" : "guitar",
    frets,
    dims,
    width: dims.xNut + frets * dims.fw + dims.pad,
    bottom,
    height: bottom + 44,
    x: (f) => (f === 0 ? dims.xNut - dims.fw * 0.36 : dims.xNut + (f - 0.5) * dims.fw),
    y: (s) => dims.y0 + s * dims.sg,
  };
}

/** 지판 바탕: 너트, 프렛, 줄(아래로 갈수록 굵게), 프렛 번호, 포지션 마크 */
export function FretboardBase({
  layout,
  inlays = false,
  showOpenNumber = false,
  activeString,
}: {
  layout: FretLayout;
  /** 3·5·7·9·12프렛 포지션 마크 */
  inlays?: boolean;
  showOpenNumber?: boolean;
  /** 지금 울리는 줄 (재생 효과): 주황색으로 바뀌며 떨립니다 */
  activeString?: number;
}) {
  const { dims, strings, frets, bottom } = layout;
  const n = strings.length;
  const thick = (i: number) => (n <= 4 ? 1.5 + i * 1.4 : 1.2 + i * 0.5);
  const midY = (dims.y0 + bottom) / 2;
  return (
    <>
      {inlays &&
        [3, 5, 7, 9]
          .filter((f) => f <= frets)
          .map((f) => <circle key={f} cx={layout.x(f)} cy={midY} r={6} fill={C.inlay} />)}
      {inlays &&
        frets >= 12 &&
        [-1, 1].map((d) => <circle key={d} cx={layout.x(12)} cy={midY + d * dims.sg} r={6} fill={C.inlay} />)}
      <rect x={dims.xNut - 5} y={dims.y0} width={8} height={bottom - dims.y0} fill={C.ink} />
      {Array.from({ length: frets }, (_, i) => i + 1).map((f) => {
        const x = dims.xNut + f * dims.fw;
        return (
          <g key={f}>
            <line x1={x} y1={dims.y0} x2={x} y2={bottom} stroke={C.line} strokeWidth={2} />
            <Label x={x - dims.fw / 2} y={bottom + 26} size={13} fill={C.muted}>
              {f}
            </Label>
          </g>
        );
      })}
      {showOpenNumber && (
        <Label x={layout.x(0)} y={bottom + 26} size={13} fill={C.muted}>
          0
        </Label>
      )}
      {strings.map((s, i) => (
        // biome-ignore lint/a11y/noStaticElementInteractions: 줄 클릭(개방현 소리)은 보조 기능입니다.
        <g
          key={s.label}
          className="cursor-pointer"
          onClick={() => play([s.open], { instrument: layout.instrument })}
        >
          <line
            x1={dims.xNut}
            y1={layout.y(i)}
            x2={layout.width - dims.pad + 10}
            y2={layout.y(i)}
            className={i === activeString ? "string-vibrate" : undefined}
            stroke={i === activeString ? C.accent : C.muted}
            strokeWidth={i === activeString ? thick(i) + 0.8 : thick(i)}
          />
          <Label
            x={dims.xNut - (showOpenNumber ? 58 : 50)}
            y={layout.y(i)}
            size={14}
            fill={C.muted}
            anchor="end"
          >
            {s.label}
          </Label>
        </g>
      ))}
    </>
  );
}

/** 지판 위 음 표시. 누르면 그 자리의 소리가 납니다. */
export function FretMark({
  layout,
  string,
  fret,
  fill,
  label,
  note,
  r = 17,
  pressed = false,
}: {
  layout: FretLayout;
  string: number;
  fret: number;
  fill: string;
  label: string;
  /** 동그라미 오른쪽 위 작은 글자 (음이름 등) */
  note?: string;
  r?: number;
  /** 눌린 것처럼 보이게 (재생 효과) */
  pressed?: boolean;
}) {
  const x = layout.x(fret);
  const y = layout.y(string);
  const pitch = pitchAt(layout.strings[string], fret);
  return (
    <Playable pitches={[pitch]} label={note ?? label} instrument={layout.instrument}>
      <g className="press press-mark" data-pressed={pressed || undefined}>
        <Dot x={x} y={y} r={r} fill={fill} label={label} />
        {note && (
          <Label
            x={x + r + 5}
            y={y - r - 1}
            size={13}
            fill={fill}
            weight={pressed ? 800 : 600}
            anchor="start"
          >
            {note}
          </Label>
        )}
      </g>
    </Playable>
  );
}
