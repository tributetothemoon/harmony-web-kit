/** 2장 그림: 조표로 쓴 악보와 음표마다 #을 붙인 악보 비교 */
import { PanelGrid, PanelTitle } from "./primitives";
import { Staff } from "./Staff";

const NOTES = ["F#", "A", "D", "F#"];
const PITCHES = ["F#4", "A4", "D5", "F#5"];
const F_INDEX = [0, 3];

export function KeySignatureCompare() {
  const panels = [
    { title: "조표로 쓰기", sub: "맨 앞 F 자리에 # 하나", abc: "L:1/4\nK:G\nFAdf|]" },
    { title: "조표 없이 쓰기", sub: "F가 나올 때마다 #", abc: "L:1/4\nK:C\n^FAd^f|]" },
  ];
  return (
    <div className="not-prose">
      <PanelGrid cols={2}>
        {panels.map((p) => (
          <div key={p.title} className="flex flex-col items-center">
            <PanelTitle title={p.title} sub={p.sub} />
            <Staff
              abc={p.abc}
              highlight={F_INDEX}
              pitches={PITCHES}
              label={`${p.title}: F# A D F#`}
              width={260}
            />
            <div className="mt-1 flex gap-7 text-sm">
              {NOTES.map((n, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: 고정된 음 목록입니다.
                <span key={i} className={F_INDEX.includes(i) ? "font-semibold text-accent" : "text-muted"}>
                  {n}
                </span>
              ))}
            </div>
          </div>
        ))}
      </PanelGrid>
      <p className="mt-4 text-center text-sm text-soft">
        두 악보는 같은 소리입니다. 옥타브가 달라도 F는 전부 F#이에요.
      </p>
    </div>
  );
}
