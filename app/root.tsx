import { MDXProvider } from "@mdx-js/react";
import { isRouteErrorResponse, Link, Links, Meta, Outlet, Scripts, ScrollRestoration } from "react-router";
import type { Route } from "./+types/root";
import "./app.css";
import { MobileNav, Sidebar } from "./components/ChapterNav";
import { mdxComponents } from "./components/mdx-components";
import { ThemeToggle } from "./components/ThemeToggle";
import { themeInitScript } from "./lib/theme";

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {/* biome-ignore lint/security/noDangerouslySetInnerHtml: 고정 문자열인 테마 초기화 스크립트입니다. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return (
    <MDXProvider components={mdxComponents}>
      <header className="sticky top-0 z-30 h-14 border-b border-line bg-paper/90 backdrop-blur">
        <div className="flex h-full items-center justify-between gap-2 px-4">
          <div className="flex items-center gap-2">
            <MobileNav />
            <Link to="/" className="font-bold tracking-tight">
              밴드를 위한 화성학
            </Link>
          </div>
          <ThemeToggle />
        </div>
      </header>
      <div className="flex">
        <Sidebar />
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </MDXProvider>
  );
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  let message = "문제가 생겼어요";
  let details = "예상하지 못한 오류가 발생했습니다.";
  let stack: string | undefined;

  if (isRouteErrorResponse(error)) {
    message = error.status === 404 ? "404" : "오류";
    details = error.status === 404 ? "페이지를 찾을 수 없습니다." : error.statusText || details;
  } else if (import.meta.env.DEV && error instanceof Error) {
    details = error.message;
    stack = error.stack;
  }

  return (
    <main className="mx-auto max-w-3xl p-4 pt-16">
      <h1 className="text-2xl font-bold">{message}</h1>
      <p>{details}</p>
      {stack && (
        <pre className="w-full overflow-x-auto p-4">
          <code>{stack}</code>
        </pre>
      )}
    </main>
  );
}
