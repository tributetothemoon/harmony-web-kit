/**
 * 소리 재생 (smplr: 실제 악기 샘플). 샘플은 처음 재생할 때 smplr의 CDN에서 받아 브라우저에 캐시합니다.
 * smplr와 AudioContext는 브라우저 전용이라, 처음 소리를 낼 때 동적으로 불러옵니다.
 * (빌드 시 사전 렌더링에서도 안전하고 첫 로딩도 가볍습니다.)
 */
export type InstrumentName = "piano" | "bass" | "guitar";

interface Playable {
  start(e: { note: string; time?: number; duration?: number; velocity?: number }): unknown;
}

let context: AudioContext | undefined;

/** play()가 쓰는 세기. 피아노 샘플도 이 세기 근처의 층만 받습니다. */
const VELOCITY = 80;

/** 교재 그림에 나오는 음역 (베이스 E1 ~ 건반 C6). 이 범위 밖의 샘플은 받지 않습니다. */
const NOTE_RANGE = Array.from({ length: 84 - 28 + 1 }, (_, i) => 28 + i);
const instruments = new Map<InstrumentName, Promise<Playable>>();

function load(name: InstrumentName): Promise<Playable> {
  let inst = instruments.get(name);
  if (!inst) {
    inst = import("smplr").then(async ({ SplendidGrandPiano, Soundfont }) => {
      context ??= new AudioContext();
      const s =
        name === "piano"
          ? new SplendidGrandPiano(context, {
              // 전체를 받으면 샘플이 230개 정도라 첫 소리가 늦습니다. 쓰는 음역·세기만 받습니다.
              notesToLoad: { notes: NOTE_RANGE, velocityRange: [VELOCITY - 10, VELOCITY + 10] },
            })
          : new Soundfont(context, {
              instrument: name === "bass" ? "electric_bass_finger" : "acoustic_guitar_steel",
            });
      return s.load;
    });
    // 실패하면 다음에 다시 시도할 수 있게 지웁니다 (네트워크 오류 등)
    inst.catch(() => instruments.delete(name));
    instruments.set(name, inst);
  }
  return inst;
}

export interface PlayOptions {
  /** 음 사이 간격(초). 0이면 동시에(화음) 칩니다. */
  arpeggio?: number;
  duration?: number;
  instrument?: InstrumentName;
}

/** 음 목록을 재생합니다. 예: play(["C4", "E4", "G4"]) */
export async function play(
  pitches: string[],
  { arpeggio = 0, duration = 1.5, instrument = "piano" }: PlayOptions = {},
) {
  const inst = await load(instrument);
  if (!context) return;
  if (context.state === "suspended") await context.resume(); // 사용자 제스처 안에서 활성화
  const now = context.currentTime;
  pitches.forEach((note, i) => {
    inst.start({ note, time: now + i * arpeggio, duration, velocity: VELOCITY });
  });
}

/** 순서대로 울릴 한 단계: 음 하나("C4") 또는 동시에 울릴 음들(["C4", "E4", "G4"]) */
export type Step = string | string[];

export interface SequenceOptions {
  /** 단계 사이 간격(초) */
  interval?: number;
  instrument?: InstrumentName;
  /** 각 단계가 울리는 순간 그 순번(0부터)으로, 모두 끝나면 -1로 호출됩니다. 화면 효과를 맞추는 데 씁니다. */
  onStep?: (index: number) => void;
  /** 샘플을 받는 동안 취소되면 아무 음도 예약하지 않습니다 */
  signal?: AbortSignal;
}

/**
 * 단계를 차례로 재생합니다. 소리는 AudioContext 시계로 정확히 예약하고, 화면 효과(onStep)는 같은 간격의
 * 타이머로 맞춥니다. 샘플을 다 받은 뒤에 시작하므로 첫 재생은 조금 늦을 수 있습니다.
 * 반환값을 호출하면 남은 음과 화면 효과를 멈춥니다.
 */
export async function playSequence(
  steps: Step[],
  { interval = 0.45, instrument = "piano", onStep, signal }: SequenceOptions = {},
): Promise<() => void> {
  const inst = await load(instrument);
  if (!context || signal?.aborted) return () => {};
  if (context.state === "suspended") await context.resume();
  const now = context.currentTime;
  const last = steps.length - 1;
  const stops = steps.flatMap((step, i) =>
    (typeof step === "string" ? [step] : step).map((note) =>
      inst.start({
        note,
        time: now + i * interval,
        // 마지막 단계(보통 화음)는 길게 울립니다
        duration: i === last ? Math.max(interval * 3, 1.4) : interval * 1.4,
        velocity: VELOCITY,
      }),
    ),
  );
  const timers = steps.map((_, i) => setTimeout(() => onStep?.(i), i * interval * 1000));
  // 마지막 단계가 보일 시간을 조금 더 준 뒤 효과를 끕니다
  timers.push(setTimeout(() => onStep?.(-1), (last * interval + Math.max(interval, 0.9)) * 1000));
  return () => {
    for (const t of timers) clearTimeout(t);
    for (const stop of stops) if (typeof stop === "function") stop();
    onStep?.(-1);
  };
}
