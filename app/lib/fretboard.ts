/** 지판 계산: 줄의 개방현 음 + 프렛 번호 → 음높이, 음을 칠 자리 찾기. */
import { Interval, Note } from "tonal";

export interface StringDef {
  /** 화면 라벨 (예: "A", "5번 A") */
  label: string;
  /** 개방현 음높이 (예: "A2") */
  open: string;
}

// 위 → 아래 순서 (높은 줄이 위, 타브와 같은 방향)
export const BASS: StringDef[] = [
  { label: "G", open: "G2" },
  { label: "D", open: "D2" },
  { label: "A", open: "A1" },
  { label: "E", open: "E1" },
];

export const GUITAR: StringDef[] = [
  { label: "1번 e", open: "E4" },
  { label: "2번 B", open: "B3" },
  { label: "3번 G", open: "G3" },
  { label: "4번 D", open: "D3" },
  { label: "5번 A", open: "A2" },
  { label: "6번 E", open: "E2" },
];

/** 그 줄 그 프렛의 음높이 (샵 표기) */
export function pitchAt(s: StringDef, fret: number): string {
  return Note.fromMidiSharps((Note.midi(s.open) ?? 0) + fret);
}

export interface Position {
  string: number;
  fret: number;
}

const openMidi = (s: StringDef) => Note.midi(s.open) ?? 0;

/**
 * 루트 자리에서 `interval`만큼 위의 음을 칠 자리. `startString`(기본: 루트 줄)에서 찾고,
 * 프렛이 maxFret을 넘으면 위 줄로, minFret보다 낮으면 아래 줄로 옮깁니다.
 * 베이스·기타 공통의 "한 손 모양" 규칙입니다.
 */
export function positionFrom(
  strings: StringDef[],
  root: Position,
  interval: string,
  { startString = root.string, maxFret = 6, minFret = 0 } = {},
): Position {
  const target = openMidi(strings[root.string]) + root.fret + (Interval.semitones(interval) ?? 0);
  let si = startString;
  while (target - openMidi(strings[si]) > maxFret && si > 0) si -= 1;
  while (target - openMidi(strings[si]) < minFret && si < strings.length - 1) si += 1;
  const fret = target - openMidi(strings[si]);
  if (fret < 0) throw new Error(`손 모양 범위 밖: ${interval}`);
  return { string: si, fret };
}

/**
 * 스케일을 으뜸음부터 한 옥타브 위 으뜸음까지 차례로 칠 자리. 각 음마다 가장 낮은 프렛(개방현 포함)을 고르면
 * 개방 포지션의 표준 스케일 운지가 됩니다. 으뜸음은 지판에서 칠 수 있는 가장 낮은 자리에서 시작합니다.
 * intervals에 "8P"가 없으면 끝에 붙입니다. (예: C 메이저 = A줄 3프렛 → D줄 0·2·3 → G줄 0·2 → B줄 0·1)
 */
export function scalePath(
  strings: StringDef[],
  tonic: string,
  intervals: string[],
  { maxFret = 12 } = {},
): Position[] {
  const lowest = Math.min(...strings.map(openMidi));
  const tonicChroma = Note.chroma(tonic);
  let root = lowest;
  while (root % 12 !== tonicChroma) root += 1;
  const ivs = intervals.includes("8P") ? intervals : [...intervals, "8P"];
  return ivs.map((iv) => {
    const target = root + (Interval.semitones(iv) ?? 0);
    let best: Position | undefined;
    strings.forEach((s, string) => {
      const fret = target - openMidi(s);
      if (fret >= 0 && fret <= maxFret && (!best || fret < best.fret)) best = { string, fret };
    });
    if (!best) throw new Error(`칠 자리가 없습니다: ${tonic} ${iv}`);
    return best;
  });
}
