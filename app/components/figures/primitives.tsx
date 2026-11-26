/** 그림 공용 SVG 부품. 좌표는 viewBox 단위이고, 화면 폭에 맞춰 함께 줄어듭니다. */
import type { ReactNode } from "react";
import { type InstrumentName, play } from "~/lib/audio";
import { C } from "./colors";
import type { SequenceState } from "./useSequence";

export function Svg({
  width,
  height,
  label,
  children,
}: {
  width: number;
  height: number;
  /** 스크린리더용 설명 */
  label: string;
  children: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={label}
      className="mx-auto block h-auto w-full select-none"
      style={{ maxWidth: width }}
    >
      <title>{label}</title>
      {children}
    </svg>
  );
}

export function Label({
  x,
  y,
  children,
  size = 15,
  fill = C.ink,
  weight = 400,
  anchor = "middle",
}: {
  x: number;
  y: number;
  children: ReactNode;
  size?: number;
  fill?: string;
  weight?: number;
  anchor?: "start" | "middle" | "end";
}) {
  return (
    <text
      x={x}
      y={y}
      fontSize={size}
      fill={fill}
      fontWeight={weight}
      textAnchor={anchor}
      dominantBaseline="central"
    >
      {children}
    </text>
  );
}

/** 색 동그라미 + 흰 글자 (음 표시) */
export function Dot({
  x,
  y,
  r = 17,
  fill,
  label,
  size,
  ring = false,
}: {
  x: number;
  y: number;
  r?: number;
  fill: string;
  label?: ReactNode;
  size?: number;
  /** 흰 테두리 (건반 위에서 구분용) */
  ring?: boolean;
}) {
  const text = typeof label === "string" ? label : "";
  const fs = size ?? (text.length > 1 ? r * 0.75 : r * 0.88);
  return (
    <>
      <circle cx={x} cy={y} r={r} fill={fill} stroke={ring ? C.paper : "none"} strokeWidth={2} />
      {label !== undefined && (
        <Label x={x} y={y} size={fs} fill={C.onColor} weight={600}>
          {label}
        </Label>
      )}
    </>
  );
}

/** 둥근 사각형 + 흰 글자 (음정 약어 표시) */
export function Tag({
  x,
  y,
  w,
  h = 26,
  fill,
  label,
  size = 14,
}: {
  x: number;
  y: number;
  w: number;
  h?: number;
  fill: string;
  label: ReactNode;
  size?: number;
}) {
  return (
    <>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} fill={fill} />
      <Label x={x} y={y} size={size} fill={C.onColor} weight={600}>
        {label}
      </Label>
    </>
  );
}

/** ㄷ자 괄호 + 라벨 (반음/온음 표시). up = 괄호가 위로 열림 */
export function Bracket({
  x1,
  x2,
  y,
  label,
  color,
  strong = false,
  open = "up",
}: {
  x1: number;
  x2: number;
  y: number;
  label: string;
  color: string;
  strong?: boolean;
  open?: "up" | "down";
}) {
  const d = open === "up" ? -8 : 8;
  return (
    <>
      <path
        d={`M${x1} ${y + d} V${y} H${x2} V${y + d}`}
        fill="none"
        stroke={color}
        strokeWidth={strong ? 2.5 : 1.5}
      />
      <Label x={(x1 + x2) / 2} y={y - d * 2.2} size={14} fill={color} weight={strong ? 600 : 400}>
        {label}
      </Label>
    </>
  );
}

/** 누르면 소리가 나는 SVG 그룹. onPlay를 주면 pitches 대신 그 동작을 합니다 (재생 효과 등). */
export function Playable({
  pitches = [],
  label,
  arpeggio,
  instrument,
  onPlay: custom,
  children,
}: {
  pitches?: string[];
  label: string;
  arpeggio?: number;
  instrument?: InstrumentName;
  onPlay?: () => void;
  children: ReactNode;
}) {
  const onPlay = custom ?? (() => play(pitches, { arpeggio, instrument }));
  return (
    // biome-ignore lint/a11y/useSemanticElements: SVG 안에서는 <button>을 쓸 수 없습니다.
    <g
      role="button"
      tabIndex={0}
      aria-label={`${label} 듣기`}
      className="cursor-pointer outline-none [&:focus-visible>*:first-child]:stroke-accent"
      onClick={onPlay}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPlay();
        }
      }}
    >
      {children}
    </g>
  );
}

export interface LegendItem {
  color: string;
  label: string;
  shape?: "dot" | "square" | "ring";
}

/** 그림 아래 범례 (HTML이라 화면 폭에 맞춰 줄바꿈됩니다) */
export function Legend({ items, note }: { items: LegendItem[]; note?: string }) {
  return (
    <div className="not-prose mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-sm text-soft">
      {items.map((it) => (
        <span key={it.label} className="inline-flex items-center gap-1.5">
          <span
            className={it.shape === "square" ? "size-3.5 rounded" : "size-3.5 rounded-full"}
            style={
              it.shape === "ring"
                ? { border: `1.5px solid ${C.ink}`, background: it.color }
                : { background: it.color }
            }
          />
          {it.label}
        </span>
      ))}
      {note && <span className="text-muted">{note}</span>}
    </div>
  );
}

/** 여러 패널을 화면 폭에 맞춰 배치 */
export function PanelGrid({ cols = 2, children }: { cols?: 1 | 2 | 3 | 4; children: ReactNode }) {
  const cls = {
    1: "grid-cols-1",
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[cols];
  return <div className={`not-prose grid grid-cols-1 gap-x-6 gap-y-6 ${cls}`}>{children}</div>;
}

export function PanelTitle({ title, sub }: { title: ReactNode; sub?: ReactNode }) {
  return (
    <div className="mb-2 text-center">
      <div className="font-semibold text-ink">{title}</div>
      {sub && <div className="text-sm text-muted">{sub}</div>}
    </div>
  );
}

/** 그림 아래 "▶ 재생하기" 버튼. 샘플을 받는 동안 "불러오는 중…", 재생 중에는 "■ 정지". */
export function SequenceButton({
  state,
  onClick,
  label,
}: {
  state: SequenceState;
  onClick: () => void;
  /** 접근성 이름에 쓰는 그림 이름 (예: "C 메이저 스케일") */
  label: string;
}) {
  return (
    <div className="not-prose mt-3 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        aria-label={state === "idle" ? `${label} 차례로 재생하기` : "재생 멈추기"}
        className="min-w-32 rounded-full bg-accent px-4 py-1.5 text-sm font-semibold text-white hover:opacity-90"
      >
        {state === "idle" ? "▶ 재생하기" : state === "loading" ? "불러오는 중…" : "■ 정지"}
      </button>
    </div>
  );
}
