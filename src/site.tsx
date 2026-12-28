import { lazy, Suspense, useEffect, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/inter/wght-italic.css";
import "./app/scrollfx.css";
import "./app/globals.css";
import "./app/motion.css";
import { pageSeo } from "./lib/seo";
import { ShellFrame } from "./components/Shell";
import Link from "./site-link";
import { RouteParams, useLocation } from "./site-navigation";

const pages = Object.entries(import.meta.glob<{ default: ComponentType }>("./app/**/page.tsx"))
  .map(([file, load]) => ({
    segments: file.slice("./app/".length, -"/page.tsx".length).split("/").filter(Boolean),
    Page: lazy(load),
  }))
  .sort((a, b) => Number(a.segments.some(isParameter)) - Number(b.segments.some(isParameter)));

function isParameter(segment: string) {
  return segment.startsWith("[") && segment.endsWith("]");
}

function matchRoute(pathname: string) {
  const segments = pathname.split("/").filter(Boolean);
  const page = pages.find((item) => item.segments.length === segments.length &&
    item.segments.every((segment, index) => isParameter(segment) || segment === segments[index]));
  if (!page) return null;
  try {
    const params = Object.fromEntries(page.segments.flatMap((segment, index) => (
      isParameter(segment) ? [[segment.slice(1, -1), decodeURIComponent(segments[index])]] : []
    )));
    return { Page: page.Page, params };
  } catch {
    return null;
  }
}

function Site() {
  const { pathname } = useLocation();
  const section = pathname.split("/")[1];
  const role = section === "personal" ? "trainer" : section === "aluno" ? "student" : null;
  const route = matchRoute(pathname);
  const Page = route?.Page;

  useEffect(() => {
    window.scrollTo(0, 0);
    const seo = pageSeo(pathname);
    if (!role) document.title = seo.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", seo.description);
    document.querySelector('meta[name="robots"]')?.setAttribute("content", seo.index ? "index, follow" : "noindex, nofollow");
  }, [pathname, role]);

  const screen = Page && route
    ? <RouteParams.Provider value={route.params}><Page key={pathname} /></RouteParams.Provider>
    : <main className="wrap"><h1>Página indisponível</h1><Link href="/">Ir para o início</Link></main>;

  return (
    <Suspense fallback={<p className="muted wrap" role="status">Carregando…</p>}>
      {role ? <ShellFrame key={role} role={role}>{screen}</ShellFrame> : screen}
    </Suspense>
  );
}

createRoot(document.getElementById("root")!).render(<Site />);
