import type { MDXComponents } from "mdx/types";
import { Figure } from "./Figure";
import { ChordGrid, ChordPanel, ChordShapes, InversionGrid } from "./figures/ChordFigures";
import { DiatonicLadder } from "./figures/DiatonicLadder";
import { BassIntervals, IntervalKeyboard, IntervalRuler, QualityLadder } from "./figures/IntervalFigures";
import { KeySignatureCompare } from "./figures/KeySignatureCompare";
import { AccidentalNames, HalfWholeSteps, NoteNamesKeyboard, StringNotes } from "./figures/NoteFigures";
import { BassScalePattern, GuitarNeckScale, ScaleComparison, ScaleKeyboard } from "./figures/ScaleFigures";
import { SemitoneClock } from "./figures/SemitoneClock";

/** MDX 본문에서 import 없이 쓸 수 있는 컴포넌트. 새 그림 컴포넌트는 여기에 등록합니다. */
export const mdxComponents: MDXComponents = {
  Figure,
  // 1장
  NoteNamesKeyboard,
  HalfWholeSteps,
  StringNotes,
  AccidentalNames,
  // 2장
  ScaleKeyboard,
  BassScalePattern,
  GuitarNeckScale,
  ScaleComparison,
  KeySignatureCompare,
  // 3장
  IntervalKeyboard,
  QualityLadder,
  IntervalRuler,
  BassIntervals,
  // 4·5·8장
  ChordPanel,
  ChordGrid,
  InversionGrid,
  ChordShapes,
  // 6·8장
  DiatonicLadder,
  // 7장
  SemitoneClock,
};
