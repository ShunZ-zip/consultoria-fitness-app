import { createContext, useContext, useMemo, useSyncExternalStore } from "react";

const routeEvent = "fisiq-route";

function subscribe(notify: () => void) {
  window.addEventListener("popstate", notify);
  window.addEventListener(routeEvent, notify);
  return () => {
    window.removeEventListener("popstate", notify);
    window.removeEventListener(routeEvent, notify);
  };
}

function readLocation() {
  return window.location.pathname + window.location.search;
}

function savedScreens(): string[] {
  return window.history.state?.fisiqScreens ?? [];
}

export function backToPersonalScreen() {
  const navigation = window.navigation;
  const entry = navigation?.currentEntry;
  const current = readLocation();
  const previous = entry && entry.index >= 0
    ? navigation.entries().slice(0, entry.index).map(({ url }) => {
        if (!url) return "";
        const address = new URL(url);
        return address.origin === window.location.origin ? address.pathname + address.search : "";
      })
    : savedScreens();
  const index = previous.findLastIndex((screen) => screen !== current);
  if (index < 0 || !/^\/personal(?:[/?]|$)/.test(previous[index])) return false;

  window.history.go(index - previous.length);
  return true;
}

export function useLocation() {
  const target = useSyncExternalStore(subscribe, readLocation);
  return useMemo(() => new URL(target, window.location.origin), [target]);
}

export const RouteParams = createContext<Record<string, string>>({});
export function useParams<T extends Record<string, string>>() {
  return useContext(RouteParams) as T;
}
export const usePathname = () => useLocation().pathname;
export const useSearchParams = () => useLocation().searchParams;

function navigate(path: string, mode: "pushState" | "replaceState") {
  const target = new URL(path, window.location.href);
  if (target.origin !== window.location.origin || target.href === window.location.href) return;
  const previous = savedScreens();
  const fisiqScreens = mode === "pushState" ? [...previous, readLocation()].slice(-32) : previous;
  window.history[mode]({ fisiqScreens }, "", target.href);
  window.dispatchEvent(new Event(routeEvent));
}

const router = {
  push: (path: string) => navigate(path, "pushState"),
  replace: (path: string) => navigate(path, "replaceState"),
};

export const useRouter = () => router;
