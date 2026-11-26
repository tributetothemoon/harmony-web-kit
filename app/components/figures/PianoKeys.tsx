import type { ReactNode } from "react";
import { play } from "~/lib/audio";
import type { PianoKey, PianoLayout } from "~/lib/piano";
import { displayNote } from "~/lib/theory";
import { C } from "./colors";

interface Props {
  layout: PianoLayout;
  /** 건반 위에 그릴 라벨 (건반 그림 위에 겹침) */
  label?: (key: PianoKey) => ReactNode;
  /** false면 눌러도 소리가 나지 않습니다 */
  playable?: boolean;
  /** 눌린 것처럼 보일 건반 (midi). 재생 효과에 씁니다. */
  pressed?: number[];
}

/** 건반 바탕. 각 건반을 누르면 그 음이 납니다. 표시(동그라미 등)는 그림 쪽에서 children으로 겹쳐 그립니다. */
export function PianoKeys({ layout, label, playable = true, pressed = [] }: Props) {
  const { dims } = layout;
  const key = (k: PianoKey) => {
    const down = pressed.includes(k.midi);
    return (
      // biome-ignore lint/a11y/noStaticElementInteractions: 건반 클릭은 보조 기능이고, 같은 소리를 버튼으로도 들을 수 있습니다.
      <g
        key={k.midi}
        className={`press ${playable ? "cursor-pointer" : ""}`}
        data-pressed={down || undefined}
        onClick={playable ? () => play([k.pitch]) : undefined}
      >
        <rect
          className="press-fill"
          x={k.x}
          y={dims.y0}
          width={k.w}
          height={k.h}
          rx={k.black ? 3 : 5}
          fill={k.black ? (down ? C.keyBlackPressed : C.keyBlack) : down ? C.keyPressed : C.keyWhite}
          stroke={k.black ? C.keyBlack : down ? C.accent : C.line}
          strokeWidth={1.5}
        >
          <title>{displayNote(k.pitch.replace(/\d+$/, ""))}</title>
        </rect>
        {label?.(k)}
      </g>
    );
  };
  return (
    <>
      {layout.whites.map(key)}
      {layout.blacks.map(key)}
    </>
  );
}
