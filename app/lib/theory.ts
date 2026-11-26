/**
 * 음악 이론 계산은 tonal에 맡기고, 여기서는 교재 표기(도수 라벨, ♭ 기호)로 바꾸는 일만 합니다.
 * 교재 본문은 샵을 "#", 플랫을 "♭"로 씁니다.
 */
import { Chord, Interval, Note } from "tonal";

/** 그림 색 구분에 쓰는 도수 그룹. figures/gen.py의 DEGREE와 같은 의미입니다. */
export type DegreeGroup = "root" | "third" | "fifth" | "seventh" | "other";

export interface ChordTone {
  /** tonal 표기 음이름 (예: "Eb") */
  note: string;
  /** 화면 표기 음이름 (예: "E♭") */
  label: string;
  /** 음높이를 포함한 이름 (예: "Eb4") */
  pitch: string;
  midi: number;
  /** 교재 표기 도수 (예: "R", "♭3", "5", "♭7") */
  degree: string;
  group: DegreeGroup;
  /** 슬래시 코드의 베이스 음 */
  bass?: boolean;
}

/** 음이름의 b를 ♭로 바꿉니다. "Bb" → "B♭", "B" → "B" */
export function displayNote(name: string): string {
  return name.slice(0, 1) + name.slice(1).replace(/b/g, "♭");
}

/** 코드 기호 표기. "Bbm7b5" → "B♭m7♭5", "Bdim" → "Bdim" */
export function displayChord(symbol: string): string {
  return symbol.replace(/([A-G])b/g, "$1♭").replace(/b(\d)/g, "♭$1");
}

/** 도수 번호 (1~7). 옥타브 위 음정도 접습니다: 9도 → 2 */
export function degreeNumber(interval: string): number {
  return ((Interval.get(interval).num - 1) % 7) + 1;
}

/** "3m" → "♭3", "5P" → "5", "5A" → "#5", "1P" → "R" */
export function degreeLabel(interval: string): string {
  const i = Interval.get(interval);
  if (i.empty) return interval;
  const num = degreeNumber(interval);
  if (num === 1) return "R";
  // tonal의 alt는 장/완전 음정 기준으로 몇 반음 바뀌었는지입니다 (단3도 = -1, 증5도 = +1).
  const sign = i.alt < 0 ? "♭".repeat(-i.alt) : "#".repeat(i.alt);
  return `${sign}${num}`;
}

/** 근음 R을 1로 쓴 공식 표기: "1 · ♭3 · 5" */
export function degreeFormula(tones: ChordTone[]): string {
  return tones
    .filter((t) => !t.bass)
    .map((t) => (t.degree === "R" ? "1" : t.degree))
    .join(" · ");
}

export function degreeGroup(interval: string): DegreeGroup {
  const num = degreeNumber(interval);
  if (num === 1) return "root";
  if (num === 3) return "third";
  if (num === 5) return "fifth";
  if (num === 7) return "seventh";
  return "other";
}

function tone(tonic: string, octave: number, iv: string): ChordTone {
  const pitch = Note.transpose(`${tonic}${octave}`, iv);
  const note = Note.pitchClass(pitch);
  return {
    note,
    label: displayNote(note),
    pitch,
    midi: Note.midi(pitch) ?? 0,
    degree: degreeLabel(iv),
    group: degreeGroup(iv),
  };
}

/**
 * 코드 기호를 구성음 목록으로 풉니다. 루트를 `octave`에 두고 위로 쌓습니다.
 * 슬래시 코드(C/E)는 베이스 음을 한 옥타브 아래 맨 앞에 둡니다.
 */
export function chordTones(symbol: string, octave = 4): ChordTone[] {
  const chord = Chord.get(symbol);
  if (chord.empty || !chord.tonic) throw new Error(`알 수 없는 코드: ${symbol}`);
  const tonic = chord.tonic;
  // 슬래시 코드는 intervals가 베이스 기준이라, 원래 코드로 다시 구합니다.
  const base = chord.bass ? Chord.get(symbol.split("/")[0]) : chord;
  const tones = base.intervals.map((iv) => tone(tonic, octave, iv));

  if (chord.bass) {
    const bassPitch = `${chord.bass}${octave - 1}`;
    tones.unshift({
      ...tone(tonic, octave, Interval.distance(tonic, chord.bass)),
      pitch: bassPitch,
      midi: Note.midi(bassPitch) ?? 0,
      bass: true,
    });
  }
  return tones;
}

/** 자리바꿈: 아래 음부터 `inversion`개를 한 옥타브 위로 올립니다. (1전위 = 3도가 맨 아래) */
export function invert(tones: ChordTone[], inversion: number): ChordTone[] {
  const n = inversion % tones.length;
  const up = tones.slice(0, n).map((t) => {
    const pitch = Note.transpose(t.pitch, "8P");
    return { ...t, pitch, midi: t.midi + 12 };
  });
  return [...tones.slice(n), ...up];
}

const SHORT_TYPE: Record<string, string> = {
  major: "Major",
  minor: "minor",
  diminished: "dim",
  augmented: "aug",
  "suspended fourth": "sus4",
  "suspended second": "sus2",
};

/** 코드 종류 이름. 교재 관례대로 Major만 대문자: "Major", "minor", "diminished" … short면 "dim", "sus4" */
export function chordTypeName(symbol: string, { short = false } = {}): string {
  const type = Chord.get(symbol).type;
  if (short) return SHORT_TYPE[type] ?? type;
  return type === "major" ? "Major" : type;
}
