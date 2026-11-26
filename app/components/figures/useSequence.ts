import { useCallback, useEffect, useRef, useState } from "react";
import { type InstrumentName, playSequence, type Step } from "~/lib/audio";

/** 코드톤을 아래 음부터 한 음씩, 마지막에 모두 함께 울리는 단계 (예: C → E → G → C+E+G) */
export const arpeggioThenChord = (pitches: string[]): Step[] => [...pitches, pitches];

export type SequenceState = "idle" | "loading" | "playing";

interface Options {
  interval?: number;
  instrument?: InstrumentName;
}

/**
 * 단계를 차례로 재생하면서 지금 울리는 단계의 순번(step)을 알려 줍니다. 화면 효과(건반 눌림 등)에 씁니다.
 * step은 재생 중이 아닐 때 -1입니다.
 *
 * - toggle(): 기본 단계를 재생하거나, 재생 중이면 멈춥니다.
 * - play(steps, { tag, interval }): 다른 단계를 재생합니다(진행 중인 재생은 멈춤). tag로 무엇을 재생 중인지 구분합니다.
 *   예: 다이아토닉 그림은 "전체 차례로"와 "코드 하나"를 한 훅으로 재생합니다.
 */
export function useSequence(defaultSteps: Step[], { interval = 0.45, instrument }: Options = {}) {
  const [step, setStep] = useState(-1);
  const [state, setState] = useState<SequenceState>("idle");
  const [tag, setTag] = useState<string | undefined>();
  const cancel = useRef<(() => void) | null>(null);
  const pending = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    pending.current?.abort(); // 샘플을 받는 중이면 재생 예약 자체를 취소
    cancel.current?.();
    cancel.current = null;
    setState("idle");
    setStep(-1);
    setTag(undefined);
  }, []);

  // 화면을 벗어나면 남은 소리와 타이머를 정리
  useEffect(
    () => () => {
      pending.current?.abort();
      cancel.current?.();
    },
    [],
  );

  const play = useCallback(
    async (steps: Step[], opts: { tag?: string; interval?: number } = {}) => {
      stop();
      setState("loading");
      setTag(opts.tag);
      const ac = new AbortController();
      pending.current = ac;
      try {
        const c = await playSequence(steps, {
          interval: opts.interval ?? interval,
          instrument,
          signal: ac.signal,
          onStep: (i) => {
            if (ac.signal.aborted) return;
            setStep(i);
            if (i === -1) {
              cancel.current = null;
              setState("idle");
              setTag(undefined);
            }
          },
        });
        if (ac.signal.aborted) return c();
        cancel.current = c;
        setState("playing");
      } catch {
        setState("idle"); // 샘플을 받지 못한 경우 (네트워크 등)
      }
    },
    [stop, interval, instrument],
  );

  const toggle = useCallback(
    () => (state === "idle" ? play(defaultSteps) : stop()),
    [state, play, stop, defaultSteps],
  );

  return { step, state, tag, play, stop, toggle };
}
