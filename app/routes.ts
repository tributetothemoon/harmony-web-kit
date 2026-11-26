import { index, layout, type RouteConfig, route } from "@react-router/dev/routes";
import chapters from "./content/chapters.json";

// 장 목록은 app/content/chapters.json 하나에서 관리합니다. 각 장의 MDX 파일이 그대로 라우트 모듈입니다.
export default [
  index("routes/home.tsx"),
  layout(
    "routes/chapter-layout.tsx",
    chapters.map((c) => route(c.slug, `content/${c.file}`)),
  ),
] satisfies RouteConfig;
