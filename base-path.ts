/**
 * 배포 경로. GitHub Pages 프로젝트 사이트는 https://<user>.github.io/<repo>/ 아래에 놓이므로
 * CI에서 BASE_PATH=/<repo>/ 를 넘깁니다. 로컬 개발은 "/".
 */
const raw = process.env.BASE_PATH ?? "/";
export const basePath = raw.endsWith("/") ? raw : `${raw}/`;
