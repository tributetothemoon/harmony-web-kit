/** 건반 배치 계산. 어떤 그림이든 midi 범위만 주면 건반 위치를 돌려줍니다. */
import { Note } from "tonal";

export interface PianoDims {
  /** 흰 건반 폭/높이, 검은 건반 폭/높이 */
  kw: number;
  kh: number;
  bw: number;
  bh: number;
  /** 왼쪽 여백, 건반 윗변 y */
  x0: number;
  y0: number;
}

export const DEFAULT_DIMS: PianoDims = { kw: 56, kh: 190, bw: 34, bh: 118, x0: 4, y0: 4 };

export interface PianoKey {
  midi: number;
  /** 샵 표기 음높이 (예: "C#4") */
  pitch: string;
  /** 흰 건반 음이름 또는 검은 건반의 왼쪽 흰 건반 음이름 */
  letter: string;
  black: boolean;
  x: number;
  w: number;
  h: number;
  /** 건반 가운데 x */
  cx: number;
}

export interface PianoLayout {
  dims: PianoDims;
  keys: PianoKey[];
  whites: PianoKey[];
  blacks: PianoKey[];
  /** 건반 전체 폭 (x0 포함, 오른쪽 여백 x0 포함) */
  width: number;
  key(midi: number): PianoKey;
}

export const isBlack = (midi: number) => [1, 3, 6, 8, 10].includes(((midi % 12) + 12) % 12);

/** from~to(midi, 포함) 범위의 건반. 양 끝이 검은 건반이면 흰 건반까지 넓힙니다. */
export function pianoLayout(from: number, to: number, partial: Partial<PianoDims> = {}): PianoLayout {
  const dims = { ...DEFAULT_DIMS, ...partial };
  const lo = isBlack(from) ? from - 1 : from;
  const hi = isBlack(to) ? to + 1 : to;
  const keys: PianoKey[] = [];
  let wi = 0;
  for (let m = lo; m <= hi; m++) {
    const pitch = Note.fromMidiSharps(m);
    const black = isBlack(m);
    if (black) {
      const x = dims.x0 + wi * dims.kw - dims.bw / 2;
      keys.push({ midi: m, pitch, letter: pitch[0], black, x, w: dims.bw, h: dims.bh, cx: x + dims.bw / 2 });
    } else {
      const x = dims.x0 + wi * dims.kw;
      keys.push({ midi: m, pitch, letter: pitch[0], black, x, w: dims.kw, h: dims.kh, cx: x + dims.kw / 2 });
      wi++;
    }
  }
  const byMidi = new Map(keys.map((k) => [k.midi, k]));
  return {
    dims,
    keys,
    whites: keys.filter((k) => !k.black),
    blacks: keys.filter((k) => k.black),
    width: dims.x0 * 2 + wi * dims.kw,
    key(midi) {
      const k = byMidi.get(midi);
      if (!k) throw new Error(`건반 범위 밖의 음: ${midi}`);
      return k;
    },
  };
}

/**
 * 음들을 보여 줄 건반 범위: 가장 낮은 음 아래의 C 또는 F(검은 건반 묶음이 시작하는 자리)부터,
 * 가장 높은 음 바로 다음 흰 건반까지. 최소 한 옥타브. 예: C코드 → C4~C5, Am(A4 C5 E5) → F4~F5
 */
export function keyRange(midis: number[]): [number, number] {
  let lo = Math.min(...midis);
  while (lo % 12 !== 0 && lo % 12 !== 5) lo -= 1;
  let next = Math.max(...midis) + 1;
  if (isBlack(next)) next += 1;
  return [lo, Math.max(lo + 12, next)];
}
