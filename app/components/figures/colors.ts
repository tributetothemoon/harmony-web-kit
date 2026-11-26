/**
 * 그림 색. 실제 값은 app/app.css의 CSS 변수(라이트/다크)이고, 여기서는 이름만 붙입니다.
 * SVG에 색을 직접 쓰지 말고 이 객체를 쓰세요.
 */
import type { DegreeGroup } from "~/lib/theory";

export const C = {
  ink: "var(--ink)",
  soft: "var(--soft)",
  muted: "var(--muted)",
  line: "var(--line)",
  paper: "var(--paper)",
  tint: "var(--paper-tint)",
  accent: "var(--accent)",
  onColor: "var(--on-color)",

  root: "var(--deg-root)",
  third: "var(--deg-third)",
  fifth: "var(--deg-fifth)",
  seventh: "var(--deg-seventh)",
  other: "var(--deg-other)",
  bass: "var(--deg-bass)",
  /** 스케일의 나머지 음 (회색) */
  tone: "var(--tone)",

  keyWhite: "var(--key-white)",
  keyBlack: "var(--key-black)",
  keyBlackSub: "var(--key-black-sub)",
  /** 흰 건반(및 흰 음 동그라미) 위 글자 */
  keyInk: "var(--key-ink)",
  keyMuted: "var(--key-muted)",
  keyPressed: "var(--key-pressed)",
  keyBlackPressed: "var(--key-black-pressed)",
  dotAccidental: "var(--dot-accidental)",
  inlay: "var(--inlay)",

  /** 음정 성질: 완전 = 보라, 장 = 초록, 단·증·감 = 주황 (3장) */
  perfect: "var(--deg-fifth)",
  major: "var(--deg-third)",
  altered: "var(--deg-root)",

  /** 코드 종류 (6·8장) */
  qMajor: "var(--q-major)",
  qMinor: "var(--q-minor)",
  qDom: "var(--q-dom)",
  qDim: "var(--q-dim)",
} as const;

export const GROUP_COLOR: Record<DegreeGroup, string> = {
  root: C.root,
  third: C.third,
  fifth: C.fifth,
  seventh: C.seventh,
  other: C.tone,
};

export const GROUP_LEGEND: Record<DegreeGroup, string> = {
  root: "루트 (Root)",
  third: "3도 (3rd)",
  fifth: "5도 (5th)",
  seventh: "7도 (7th)",
  other: "4도·2도 (4th·2nd)",
};
