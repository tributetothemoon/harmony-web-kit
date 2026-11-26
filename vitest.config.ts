import { defineConfig } from "vitest/config";

// 테스트에는 React Router/MDX 플러그인이 필요 없어 vite.config.ts와 분리합니다.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["app/**/*.test.{ts,tsx}"],
  },
});
