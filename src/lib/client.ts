"use client";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { loginUrl } from "./returnTo";

export interface Me { id: string; name: string; email: string; role: "trainer" | "student"; consultancyName: string }

/** Apaga o cache offline de dados (ao entrar e ao sair). A fila de envios pendentes NÃO é apagada. */
export async function clearOfflineCache() {
  // respostas guardadas pelo próprio app (apiCached); a fila de envios usa outra chave
  try { for (const k of Object.keys(localStorage)) if (k.startsWith("cache:")) localStorage.removeItem(k); } catch { /* sem armazenamento */ }
  try { if ("caches" in window) await caches.delete("cf-v1"); } catch { /* sem suporte */ }
}

/** GET com reserva offline: sem rede, usa a última resposta guardada para este usuário. */
export async function apiCached<T = any>(path: string, userId: string): Promise<{ ok: boolean; status: number; data: T; offline?: boolean }> {
  const key = `cache:${userId}:${path}`;
  try {
    const r = await api<T>(path);
    if (r.ok) { try { localStorage.setItem(key, JSON.stringify(r.data)); } catch { /* cheio */ } }
    return r;
  } catch {
    const raw = localStorage.getItem(key);
    if (raw) return { ok: true, status: 200, data: JSON.parse(raw) as T, offline: true };
    return { ok: false, status: 0, data: null as T, offline: true };
  }
}

export async function api<T = any>(path: string, method = "GET", body?: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  const res = await fetch(`/api${path}`, {
    method,
    headers: method === "GET" ? undefined : { "content-type": "application/json" },
    body: method === "GET" ? undefined : JSON.stringify(body ?? {}),
  });
  let data: any = null;
  try { data = await res.json(); } catch { /* sem corpo */ }
  return { ok: res.ok, status: res.status, data };
}

/** Quadro fixo (cabeçalho + abas) compartilhado pelas telas de uma área: o usuário é buscado UMA vez e as telas só trocam o conteúdo. */
export const FrameContext = createContext<{ me: Me | null; logout: () => void } | null>(null);

/** Busca o usuário; redireciona para /login sem sessão e para a área certa se o papel não bate. */
export function useSession(role?: "trainer" | "student", enabled = true) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  useEffect(() => {
    if (!enabled) return;
    api<Me>("/me").then((r) => {
      if (!r.ok) return router.replace(loginUrl(window.location.pathname + window.location.search));
      if (role && r.data.role !== role) return router.replace(r.data.role === "trainer" ? "/personal" : "/aluno");
      setMe(r.data);
    });
  }, [role, router, enabled]);
  // O perfil avisa quando o nome muda, para o cabeçalho acompanhar sem recarregar.
  useEffect(() => {
    if (!enabled) return;
    const h = () => { api<Me>("/me").then((r) => { if (r.ok) setMe(r.data); }); };
    window.addEventListener("cf-me-changed", h);
    return () => window.removeEventListener("cf-me-changed", h);
  }, [enabled]);
  const logout = useCallback(async () => { await api("/auth/logout", "POST"); await clearOfflineCache(); router.replace("/login"); }, [router]);
  return { me, logout };
}

/** Usuário da tela. Dentro do quadro fixo devolve o que já foi carregado (sem nova busca nem "carregando"). */
export function useMe(role?: "trainer" | "student") {
  const frame = useContext(FrameContext);
  const own = useSession(role, !frame);
  return frame ?? own;
}

export const fmt = (n: number | null | undefined, unit = "") => (n == null ? "—" : `${n}${unit}`);
export const fmtDiff = (n: number | null | undefined) => (n == null ? "—" : n > 0 ? `+${n}` : `${n}`);
export const diffClass = (n: number | null | undefined) => (n == null || n === 0 ? "zero" : n > 0 ? "pos" : "neg");
