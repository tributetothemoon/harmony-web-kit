# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 언어

이 저장소에서는 **한국어가 기본 언어**입니다. 사용자에게 하는 답변, 문서, 코드 주석, 그림 라벨, 본문은 모두 한국어로 씁니다. 코드 식별자와 파일 이름은 영어로 둡니다.

## 개요

한국어 화성학 교재 **「밴드를 위한 화성학 – 기초편」**을 정적 웹사이트로 만드는 프로젝트입니다. 런타임 서버 없이 GitHub Pages에 배포합니다.

- **스택**: Vite + React 19 + TypeScript, React Router v8 프레임워크 모드(`ssr: false` + `prerender: true`), MDX, Tailwind CSS v4(+ typography), tonal(음악 이론 계산), smplr(악기 샘플 소리), abcjs(오선 악보), Biome(린트·포맷), Vitest
- **원칙**: 음이름·코드 구성음·음정·스케일·다이아토닉 코드는 손으로 적지 말고 `tonal`로 계산합니다. 새 기능도 쓸 만한 라이브러리가 있으면 먼저 검토합니다. 건반·지판 SVG는 쓸 만한 라이브러리가 없어(관리 중단, React 19 미지원, 라벨·색 지정 불가) 직접 그립니다(사용자와 합의).
- React Router 사용법은 `.claude/skills/react-router/` 스킬을 참고하세요. 버전별 공식 문서는 `node_modules/react-router/docs/`에 있습니다.

## 명령어

```bash
pnpm dev                 # 개발 서버 (http://localhost:5173)
pnpm build               # 정적 빌드 + 사전 렌더링 -> build/client
pnpm build:pages         # GitHub Pages용 빌드 (BASE_PATH=/<repo>/ 와 함께; CI가 사용)
pnpm typecheck           # 라우트 타입 생성(react-router typegen) + tsc
pnpm lint / pnpm format  # Biome 검사 / 자동 수정
pnpm test                # Vitest 전체
pnpm vitest run app/lib/theory.test.ts -t "슬래시"   # 테스트 하나만
```

`vite preview`는 `/ch1`을 `ch1/index.html`로 연결하지 않으므로 로컬 미리보기에서는 끝에 `/`를 붙여 확인합니다(GitHub Pages는 자동으로 처리).

## 구조

- **본문**: `app/content/chapters/chN.mdx`가 원본입니다. **각 MDX 파일이 그대로 라우트 모듈**이고, 파일 안의 `export const meta`가 페이지 제목이 됩니다. 장 목록은 `app/content/chapters.json` 하나에서 관리하며 `app/routes.ts`(라우트 생성), 목차 사이드바, 이전/다음 장 이동이 모두 이 파일을 읽습니다. 장을 추가하면 MDX와 `chapters.json`을 함께 고칩니다.
- `content/harmony-basics.md`는 원본 Claude Doc(https://claude.ai/artifact/MY8KGhYPq8FXQdFw5baRk7) 내보내기입니다. `scripts/split-chapters.ts`로 장별 MDX로 한 번 나눴고, 이제 MDX를 직접 고칩니다. (스크립트를 다시 돌리면 기존 파일은 건너뛰고, `--force`를 주면 덮어씁니다.)
- **목차(내비게이션)**: `app/components/ChapterNav.tsx`. 넓은 화면(lg 이상)은 왼쪽 고정 사이드바, 좁은 화면은 상단 ☰ 버튼으로 여는 서랍(Radix Dialog)입니다. 둘 다 `chapters.json`을 읽고, 현재 장 강조는 `NavLink`가 합니다. 현재 장 정보가 필요하면 `app/lib/chapters.ts`의 `useCurrentChapter()`를 씁니다.
- **MDX 컴포넌트**: `app/components/mdx-components.tsx`에 등록한 컴포넌트는 MDX에서 import 없이 씁니다(`MDXProvider`, `root.tsx`). 새 그림 컴포넌트는 여기에 등록합니다.
- **그림**: 본문 그림은 `<Figure caption="…"><ChordGrid chords={["C", "Cm"]} formula="degrees" /></Figure>`처럼 캡션 + 그림 컴포넌트입니다(35개 모두 옮김. 비어 있으면 "그림 준비 중"). 그림 컴포넌트는 `app/components/figures/`에 있고 장별로 묶여 있습니다: `NoteFigures`(1장), `ScaleFigures`·`KeySignatureCompare`(2장), `IntervalFigures`(3장), `ChordFigures`(4·5·8장), `DiatonicLadder`(6·8장), `SemitoneClock`(7장). 대부분 코드 기호·으뜸음 같은 데이터만 받고 나머지는 tonal로 계산합니다.
  - 공용 부품: `primitives.tsx`(Svg, Label, Dot, Tag, Bracket, Playable, Legend, PanelGrid), `PianoKeys.tsx` + `app/lib/piano.ts`(건반 배치, `keyRange`로 범위 자동 결정), `FretboardBase.tsx` + `app/lib/fretboard.ts`(지판 배치, `positionFrom`으로 "한 손 모양" 자리 찾기).
  - 범례는 SVG 밖 HTML(`Legend`)이라 화면 폭에 맞춰 줄바꿈됩니다. 여러 패널은 `PanelGrid`로 배치하고, `ChordGrid`는 패널끼리 건반 범위를 맞춥니다.
  - 그림 속 음·코드·음정 표시는 누르면 소리가 납니다(`Playable`, 건반·줄 클릭).
  - 재생 효과(건반이 차례로 눌림 등)는 `playSequence`(app/lib/audio.ts) + `useSequence`(figures/useSequence.ts)로 만듭니다. 단계는 음 하나 또는 화음 배열이고, 훅의 `step`으로 화면을 강조합니다. 눌림 표시는 `PianoKeys`의 `pressed`와 `.press`/`.press-mark`(`data-pressed`, app.css)입니다. 지판 그림은 `FretMark`의 `pressed`와 `FretboardBase`의 `activeString`(울리는 줄이 주황색으로 떨림, `.string-vibrate`)을 쓰고, 재생 버튼은 `SequenceButton`입니다. 기타 지판의 칠 자리는 `scalePath`(각 음마다 가장 낮은 프렛 = 개방 포지션 운지)로 정하고, 소리 높이는 라벨이 아니라 `pitchAt(줄, 프렛)`으로 계산합니다. 스케일 = 한 음씩, 코드 = `arpeggioThenChord`(한 음씩 → 화음), 다이아토닉 = 코드를 차례로(tag "all") 또는 칸 하나를 한 음씩(tag "k").
  - 다크 모드에서도 흰 건반은 밝으므로, 흰 건반이나 흰 음 동그라미 위 글자는 `C.ink`가 아니라 `C.keyInk`/`C.keyMuted`를 씁니다.
- **음악 이론**: `app/lib/theory.ts`가 tonal 결과를 교재 표기(도수 `R`/`♭3`/`♯5`, `♭` 기호)로 바꿉니다. 슬래시 코드는 베이스 음을 맨 아래에 둡니다. 테스트는 `theory.test.ts`.
- **소리**: `app/lib/audio.ts`의 `play(pitches, { instrument })`. smplr의 피아노 샘플(`SplendidGrandPiano`), 베이스·기타는 사운드폰트를 씁니다(지판 그림은 4줄이면 베이스, 아니면 기타 소리). 샘플은 처음 재생할 때 smplr CDN에서 받습니다. smplr는 처음 소리를 낼 때 동적 import합니다. 사전 렌더링(Node)에서 깨지지 않게 하고 첫 로딩을 가볍게 하려는 것이므로 정적으로 import하지 마세요. 피아노 샘플은 `notesToLoad`로 쓰는 음역·세기만 받습니다(전체는 약 230개).
- **동적 import 라이브러리 추가 시**: `vite.config.ts`의 `optimizeDeps.include`에도 넣으세요. 빠뜨리면 개발 서버가 첫 사용 때 의존성을 다시 최적화하면서 `504 (Outdated Optimize Dep)`와 페이지 새로고침이 생깁니다(smplr·abcjs에서 실제로 발생).
- **악보**: `Staff.tsx`(abcjs, ABC 표기). abcjs는 DOM에 그리므로 브라우저에서만 렌더링되고(동적 import, 약 500KB 별도 청크), 사전 렌더링 HTML에는 같은 높이의 빈 자리만 있습니다.
- **테마·색**: 디자인 토큰은 `app/app.css`의 CSS 변수(`:root` / `[data-theme="dark"]`)이고, Tailwind 색(`text-ink`, `bg-paper`, `fill`에 쓰는 `var(--color-deg-root)` 등)으로 연결됩니다. 다크 모드는 `<html data-theme>`이며 `app/lib/theme.ts`의 인라인 스크립트가 첫 화면 전에 정합니다. 도수 색(루트 주황, 3도 초록, 5도 보라, 7도 황토)은 모든 그림에서 같은 뜻이므로 일관되게 씁니다. 3장 음정 성질 색은 완전 = 보라, 장 = 초록, 단·증·감 = 주황입니다. SVG에는 색을 하드코딩하지 말고 `app/components/figures/colors.ts`의 `C`(CSS 변수 이름표)를 씁니다.

## 배포 (GitHub Pages)

`.github/workflows/deploy.yml`이 main에 push하면 lint, typecheck, test, `build:pages`를 차례로 돌리고 `build/client`를 Pages에 올립니다. PR에서는 빌드까지만 합니다. 저장소 설정에서 Pages 소스를 "GitHub Actions"로 지정해야 합니다.

- 배포 경로는 `base-path.ts`가 `BASE_PATH` 환경변수로 정하고, Vite `base`와 React Router `basename`이 함께 씁니다. 링크는 항상 `<Link to="/ch1">`처럼 basename을 뺀 경로로 씁니다.
- basename을 쓰면 React Router가 HTML을 `build/client/<repo>/` 아래에 씁니다. `scripts/postbuild-pages.ts`가 그 폴더를 끌어올리고 SPA 대체 페이지를 `404.html`로 바꿉니다.

## 기존 자료 (참고용)

- `figures/*.py`: 예전 그림 생성기(Python + rsvg-convert). 웹 그림은 모두 TS로 옮겼고, 배치·색·라벨을 바꿀 때 원래 의도를 확인하는 참고용입니다. `gen.py`의 `DEGREE` 색이 웹 토큰 `--deg-*`와 같습니다. **그림 파일 접두어는 문서 장 번호와 다릅니다**(예전 장 순서): 문서 4장(코드) = `ch5_*`, 5장(슬래시) = `ch5s_*`, 2장의 마이너 스케일 = `ch4_*`. 결과 SVG는 `figures/out/`에 있습니다.
- `book/`: 예전 PDF 조판(paged.js). `book.css`의 토큰과 조판 설정은 이미 `app/app.css`로 옮겼습니다. 경로가 원래 샌드박스 기준이라 그대로는 실행되지 않습니다.
