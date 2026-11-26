import { describe, expect, it } from "vitest";
import { chordTones, degreeFormula, degreeLabel, displayChord, displayNote, invert } from "./theory";

describe("degreeLabel", () => {
  it.each([
    ["1P", "R"],
    ["3M", "3"],
    ["3m", "♭3"],
    ["5P", "5"],
    ["5d", "♭5"],
    ["5A", "#5"],
    ["7M", "7"],
    ["7m", "♭7"],
    ["4P", "4"],
    ["2M", "2"],
  ])("%s → %s", (iv, label) => {
    expect(degreeLabel(iv)).toBe(label);
  });
});

describe("chordTones", () => {
  const degrees = (s: string) => chordTones(s).map((t) => t.degree);
  const labels = (s: string) => chordTones(s).map((t) => t.label);

  it("트라이어드 4종류", () => {
    expect(degrees("C")).toEqual(["R", "3", "5"]);
    expect(degrees("Cm")).toEqual(["R", "♭3", "5"]);
    expect(degrees("Cdim")).toEqual(["R", "♭3", "♭5"]);
    expect(degrees("Caug")).toEqual(["R", "3", "#5"]);
  });

  it("세븐스 코드", () => {
    expect(labels("Cm7b5")).toEqual(["C", "E♭", "G♭", "B♭"]);
    expect(degrees("CM7")).toEqual(["R", "3", "5", "7"]);
  });

  it("음높이가 루트부터 위로 쌓임", () => {
    expect(chordTones("G").map((t) => t.pitch)).toEqual(["G4", "B4", "D5"]);
  });

  it("슬래시 코드는 베이스 음이 맨 아래", () => {
    const t = chordTones("C/E");
    expect(t[0]).toMatchObject({ note: "E", degree: "3", midi: 52 });
    expect(t.slice(1).map((x) => x.note)).toEqual(["C", "E", "G"]);
  });
});

it("displayNote는 b를 ♭로", () => {
  expect(displayNote("Bb")).toBe("B♭");
  expect(displayNote("F#")).toBe("F#");
});

describe("자리바꿈·표기", () => {
  it("1전위는 3도가 맨 아래, 루트가 한 옥타브 위", () => {
    const t = invert(chordTones("C"), 1);
    expect(t.map((x) => x.pitch)).toEqual(["E4", "G4", "C5"]);
  });
  it("displayChord", () => {
    expect(displayChord("Bbm7b5")).toBe("B♭m7♭5");
    expect(displayChord("Bdim")).toBe("Bdim");
  });
  it("degreeFormula는 R을 1로", () => {
    expect(degreeFormula(chordTones("Cm7b5"))).toBe("1 · ♭3 · ♭5 · ♭7");
  });
});
