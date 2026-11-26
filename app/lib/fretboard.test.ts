import { describe, expect, it } from "vitest";
import { BASS, GUITAR, pitchAt, positionFrom, scalePath } from "./fretboard";
import { keyRange, pianoLayout } from "./piano";

describe("positionFrom (베이스, 루트 = A줄 3프렛 C)", () => {
  const root = { string: 2, fret: 3 };
  it("A줄 3프렛은 C", () => expect(pitchAt(BASS[2], 3)).toBe("C2"));
  it("메이저 스케일 손 모양 (한 프렛 한 손가락)", () => {
    const at = (iv: string) => positionFrom(BASS, root, iv, { maxFret: 5 });
    expect(at("2M")).toEqual({ string: 2, fret: 5 });
    expect(at("3M")).toEqual({ string: 1, fret: 2 });
    expect(at("6M")).toEqual({ string: 0, fret: 2 });
    expect(at("8P")).toEqual({ string: 0, fret: 5 });
  });
  it("코드톤 모양: D줄에서 찾고, D줄 개방현이 되면 A줄 (ChordShapes 규칙)", () => {
    const at = (iv: string) => positionFrom(BASS, root, iv, { startString: 1, minFret: 1 });
    expect(at("1P")).toEqual({ string: 2, fret: 3 });
    expect(at("3m")).toEqual({ string: 1, fret: 1 });
    expect(at("5A")).toEqual({ string: 1, fret: 6 });
    expect(at("2M")).toEqual({ string: 2, fret: 5 });
  });
  it("음정 모양: D줄에서 시작, 옥타브는 G줄", () => {
    expect(positionFrom(BASS, root, "3m", { startString: 1 })).toEqual({ string: 1, fret: 1 });
    expect(positionFrom(BASS, root, "8P", { startString: 1 })).toEqual({ string: 0, fret: 5 });
  });
});

describe("pianoLayout", () => {
  it("C4~C5는 흰 건반 8개, 검은 건반 5개", () => {
    const l = pianoLayout(60, 72);
    expect(l.whites).toHaveLength(8);
    expect(l.blacks).toHaveLength(5);
  });
  it("검은 건반은 두 흰 건반 경계 가운데", () => {
    const l = pianoLayout(60, 72, { kw: 50, x0: 0 });
    expect(l.key(61).cx).toBe(50);
  });
  it("keyRange: 낮은 음 아래 C/F부터 높은 음 다음 흰 건반까지, 최소 한 옥타브", () => {
    expect(keyRange([60, 64, 67])).toEqual([60, 72]); // C코드 → C4~C5
    expect(keyRange([67, 71, 74])).toEqual([65, 77]); // G코드 → F4~F5
    expect(keyRange([60, 64, 67, 74])).toEqual([60, 76]); // C·G 묶음 → C4~E5
    expect(keyRange([62, 66, 69])).toEqual([60, 72]); // D코드 → C4~C5
    expect(keyRange([52, 60, 64, 67])).toEqual([48, 69]); // C/E → C3~A4
  });
});

describe("scalePath (기타)", () => {
  const MAJOR = ["1P", "2M", "3M", "4P", "5P", "6M", "7M"];
  const at = (string: number, fret: number) => ({ string, fret });
  it("C 메이저 = 개방 포지션 표준 운지", () => {
    // GUITAR 줄 번호: 0 = 1번 e … 4 = 5번 A
    expect(scalePath(GUITAR, "C", MAJOR)).toEqual([
      at(4, 3), // 5번줄 3프렛 C
      at(3, 0),
      at(3, 2),
      at(3, 3), // 4번줄 D E F
      at(2, 0),
      at(2, 2), // 3번줄 G A
      at(1, 0),
      at(1, 1), // 2번줄 B C
    ]);
  });
  it("소리는 한 옥타브 위로 올라가며 C3 → C4", () => {
    const p = scalePath(GUITAR, "C", MAJOR).map((x) => pitchAt(GUITAR[x.string], x.fret));
    expect(p).toEqual(["C3", "D3", "E3", "F3", "G3", "A3", "B3", "C4"]);
  });
  it("으뜸음이 낮은 줄에 있으면 거기서 시작 (G = 6번줄 3프렛)", () => {
    const p = scalePath(GUITAR, "G", MAJOR);
    expect(p[0]).toEqual(at(5, 3));
    expect(pitchAt(GUITAR[p[0].string], p[0].fret)).toBe("G2");
  });
});
