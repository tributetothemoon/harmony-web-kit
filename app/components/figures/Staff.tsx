/** 오선 악보 (abcjs). abcjs는 DOM에 직접 그리므로 브라우저에서만 렌더링하고, 그 전에는 같은 높이의 자리만 잡아 둡니다. */
import { useEffect, useRef } from "react";
import { play } from "~/lib/audio";

interface Props {
  /** ABC 악보 표기. 예: "K:G\nFAdf|" */
  abc: string;
  /** 강조할 음표 순번 (0부터). 주황색으로 칠합니다. */
  highlight?: number[];
  /** 누르면 재생할 음 */
  pitches?: string[];
  label: string;
  /** 오선 폭 (px) */
  width?: number;
}

export function Staff({ abc, highlight = [], pitches, label, width = 300 }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    import("abcjs").then((abcjs) => {
      if (cancelled || !ref.current) return;
      abcjs.renderAbc(ref.current, abc, {
        staffwidth: width,
        paddingtop: 0,
        paddingbottom: 0,
        paddingleft: 0,
        paddingright: 0,
        add_classes: true,
        foregroundColor: "currentColor",
      });
      for (const i of highlight) {
        for (const el of ref.current.querySelectorAll(`.abcjs-note.abcjs-n${i}, .abcjs-n${i} .abcjs-note`)) {
          (el as SVGElement).style.fill = "var(--accent)";
        }
      }
      for (const el of ref.current.querySelectorAll(".abcjs-key-signature")) {
        (el as SVGElement).style.fill = "var(--accent)";
      }
    });
    return () => {
      cancelled = true;
    };
  }, [abc, highlight, width]);

  const staff = <div ref={ref} aria-hidden className="text-ink" style={{ width, minHeight: 90 }} />;
  if (!pitches)
    return (
      <div role="img" aria-label={label}>
        {staff}
      </div>
    );
  return (
    <button
      type="button"
      onClick={() => play(pitches, { arpeggio: 0.35 })}
      aria-label={`${label} (눌러서 듣기)`}
      className="cursor-pointer rounded-lg"
    >
      {staff}
    </button>
  );
}
