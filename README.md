# 밴드를 위한 화성학 – 웹사이트

교재 「밴드를 위한 화성학 – 기초편」을 정적 웹사이트로 만드는 프로젝트입니다. GitHub Pages로 배포합니다.

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # build/client 에 정적 파일 생성
```

- `app/content/` : 장별 본문(MDX)과 장 목록(`chapters.json`)
- `app/components/figures/` : 건반·지판 그림 컴포넌트 (TypeScript)
- `content/harmony-basics.md` : 원본 문서(Claude Doc) 마크다운 내보내기
- `figures/` : 예전 그림 생성 스크립트 (Python, 참고용)
- `book/` : 예전 PDF 조판 스크립트 (참고용)

원본 문서: https://claude.ai/artifact/MY8KGhYPq8FXQdFw5baRk7
