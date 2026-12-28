"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { api, FrameContext, useSession, type Me } from "../lib/client";
import Backdrop from "./Backdrop";
import Fx from "./Fx";
import Icon, { type IconName } from "./Icon";
import PullToRefresh from "./PullToRefresh";
import Skeleton from "./Skeleton";
import ThemeToggle from "./ThemeToggle";
import Wordmark from "./Wordmark";
import { useTitleFromH1 } from "../lib/useTitle";

interface NavItem { href: string; label: string; icon: IconName; active: (p: string) => boolean; chat?: boolean; fb?: boolean }
const NAV: Record<Me["role"], NavItem[]> = {
  trainer: [
    { href: "/personal", label: "Alunos", icon: "user", active: (p) => p === "/personal" || p.startsWith("/personal/alunos") || p.startsWith("/personal/treinos") },
    { href: "/personal/biblioteca", label: "Biblioteca", icon: "dumbbell", active: (p) => p.startsWith("/personal/biblioteca") },
    { href: "/personal/avaliacoes", label: "Avaliações", icon: "clipboard", active: (p) => p.startsWith("/personal/avaliacoes") },
    { href: "/personal/feedbacks", label: "Feedbacks", icon: "pulse", active: (p) => p.startsWith("/personal/feedbacks"), fb: true },
    { href: "/personal/chat", label: "Mensagens", icon: "chat", active: (p) => p.startsWith("/personal/chat"), chat: true },
    { href: "/personal/organizacao", label: "Organização", icon: "check", active: (p) => p.startsWith("/personal/organizacao") },
    { href: "/personal/financeiro", label: "Financeiro", icon: "card", active: (p) => p.startsWith("/personal/financeiro") || p.startsWith("/personal/assinatura") },
  ],
  student: [
    { href: "/aluno", label: "Início", icon: "dumbbell", active: (p) => p === "/aluno" || p.startsWith("/aluno/treino") },
    { href: "/aluno/evolucao", label: "Evolução", icon: "chart", active: (p) => p.startsWith("/aluno/evolucao") },
    { href: "/aluno/checkin", label: "Check-in", icon: "pulse", active: (p) => p.startsWith("/aluno/checkin") },
    { href: "/aluno/avaliacoes", label: "Avaliações", icon: "clipboard", active: (p) => p.startsWith("/aluno/avaliacoes") },
    { href: "/aluno/chat", label: "Conversa", icon: "chat", active: (p) => p.startsWith("/aluno/chat"), chat: true },
    { href: "/aluno/pagamentos", label: "Pagamentos", icon: "card", active: (p) => p.startsWith("/aluno/pagamentos") },
  ],
};

/** Quadro fixo de uma área (personal ou aluno): cabeçalho e abas ficam montados enquanto só o conteúdo muda ao trocar de aba. */
/** No celular só estas abas ficam na barra; o resto aparece quando ela cresce ("Mais"). Quem tem selo de aviso precisa estar aqui. */
const PRIMARY = new Set(["/personal", "/personal/feedbacks", "/personal/chat", "/personal/organizacao", "/aluno", "/aluno/evolucao", "/aluno/checkin", "/aluno/chat"]);

export function ShellFrame({ role, children }: { role: "trainer" | "student"; children: ReactNode }) {
  const { me, logout } = useSession(role);
  // a escolha de consultoria vem antes do app: sem cabeçalho nem abas
  const bare = usePathname() === "/aluno/consultorias";
  return (
    <FrameContext.Provider value={{ me, logout }}>
      {bare ? children : <ShellView me={me} logout={logout} frame>{children}</ShellView>}
    </FrameContext.Provider>
  );
}

/** Cada tela envolve seu conteúdo em <Shell>. Dentro do quadro fixo ele só anima a entrada do conteúdo; fora dele (telas soltas) desenha tudo. */
export default function Shell({ me, logout, children }: { me: Me | null; logout: () => void; children: ReactNode }) {
  const frame = useContext(FrameContext);
  if (frame) return <Fx animation="fade-up" stagger={35} distance={10} duration={260} once>{children}</Fx>;
  return <ShellView me={me} logout={logout}>{children}</ShellView>;
}

function ShellView({ me, logout, children, frame = false }: { me: Me | null; logout: () => void; children: ReactNode; frame?: boolean }) {
  const path = usePathname();
  const [unread, setUnread] = useState(0);
  const [fbOpen, setFbOpen] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);   // muda ao puxar para atualizar: a tela remonta e busca os dados de novo

  useEffect(() => {
    if (!me) return;
    const load = () => api("/chat/unread").then((r) => r.ok && setUnread(r.data.count)).catch(() => undefined);
    const loadFb = () => { if (me.role === "trainer") api("/feedbacks/count").then((r) => r.ok && setFbOpen(r.data.open)).catch(() => undefined); };
    window.addEventListener("cf-feedbacks-changed", loadFb);
    load(); loadFb(); const t = setInterval(() => { load(); loadFb(); }, 20000);
    return () => { clearInterval(t); window.removeEventListener("cf-feedbacks-changed", loadFb); };
  }, [me, path]);

  useTitleFromH1();

  // Origem do toque: guarda onde a pessoa tocou para o diálogo crescer a partir dali (CSS .pk-dialog).
  useEffect(() => {
    const tap = (e: PointerEvent) => {
      const s = document.documentElement.style;
      s.setProperty("--tap-x", `${e.clientX}px`); s.setProperty("--tap-y", `${e.clientY}px`);
    };
    window.addEventListener("pointerdown", tap, { capture: true, passive: true });
    return () => window.removeEventListener("pointerdown", tap, { capture: true });
  }, []);

  // Barra flutuante do celular: cresce com "Mais" e encolhe ao rolar para baixo (o visual fica no CSS).
  const navRef = useRef<HTMLElement>(null);
  const [more, setMore] = useState(false);
  const [compact, setCompact] = useState(false);
  useEffect(() => { setMore(false); setCompact(false); }, [path]);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      if (Math.abs(y - last) < 8 && y > 60) return;
      setCompact(y > last && y > 60);
      if (y > last) setMore(false);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!more) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setMore(false); navRef.current?.querySelector<HTMLElement>(".nav-more")?.focus(); } };
    const out = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) setMore(false); };
    window.addEventListener("keydown", key); window.addEventListener("pointerdown", out);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("pointerdown", out); };
  }, [more]);

  // Indicador que DESLIZA até a aba ativa (a barra fica montada, então a posição anima de uma aba para a outra).
  const [pill, setPill] = useState<{ left: number; width: number; height: number; top: number } | null>(null);
  const useIso = typeof window !== "undefined" ? useLayoutEffect : useEffect;
  useIso(() => {
    const place = () => {
      const nav = navRef.current; let on = nav?.querySelector<HTMLElement>(".navlink.on");
      if (on && !on.offsetWidth) on = nav?.querySelector<HTMLElement>(".nav-more"); // aba ativa recolhida dentro de "Mais"
      if (!nav || !on) { setPill(null); return; }
      setPill({ left: on.offsetLeft, width: on.offsetWidth, height: on.offsetHeight, top: on.offsetTop });
      const l = on.offsetLeft - nav.scrollLeft, r = l + on.offsetWidth;
      if (l < 8 || r > nav.clientWidth - 8) nav.scrollTo({ left: on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2, behavior: "smooth" });
    };
    place();
    window.addEventListener("resize", place);
    // fontes, ícones e selos mudam a largura das abas depois da primeira medida: observa cada uma.
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(place) : null;
    if (navRef.current) ro?.observe(navRef.current);
    navRef.current?.querySelectorAll(".navlink").forEach((a) => ro?.observe(a));
    return () => { window.removeEventListener("resize", place); ro?.disconnect(); };
  }, [path, me, unread, fbOpen, more, compact]);

  return (
    <div className="shell-root">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <Fx fx="linked" effect="bar" target="body" start="top top" end="bottom bottom" className="read-progress" />
      <Backdrop />
      {frame && me && <PullToRefresh path={path ?? ""} onRefresh={() => setRefreshKey((k) => k + 1)} />}
      <div className="top">
        <Wordmark />
        {me && (
          <div className="who">
            <Link className="who-name" href={me.role === "trainer" ? "/personal/perfil" : "/aluno/perfil"} aria-label={`Meu perfil: ${me.name}`}><Icon name="user" /><span className="who-text">{me.name} · {me.role === "trainer" ? "Personal" : "Aluno"}</span></Link>
            <ThemeToggle />
            <button className="btn ghost small" onClick={logout}>Sair</button>
          </div>
        )}
      </div>
      {me && (
        <nav className={`mainnav${more ? " open" : ""}${compact && !more ? " compact" : ""}`} id="nav-principal" aria-label="Principal" ref={navRef}>
          {pill && <span className="nav-pill" aria-hidden="true" style={{ transform: `translate(${pill.left}px, ${pill.top}px)`, width: pill.width, height: pill.height }} />}
          {NAV[me.role].map((n) => {
            const on = n.active(path ?? "");
            return (
              <Link key={n.href} href={n.href} className={`navlink${on ? " on" : ""}${PRIMARY.has(n.href) ? "" : " extra"}`} onClick={() => setMore(false)} aria-current={on ? "page" : undefined}>
                <Icon name={n.icon} />
                <span className="navlabel">{n.label}</span>
                {n.fb && fbOpen > 0 && <><span className="navbadge" aria-hidden="true">{fbOpen > 99 ? "99+" : fbOpen}</span><span className="sr-only">, {fbOpen} {fbOpen === 1 ? "feedback aberto" : "feedbacks abertos"}</span></>}
                {n.chat && unread > 0 && <><span className="navbadge" aria-hidden="true">{unread}</span><span className="sr-only">, {unread} {unread === 1 ? "mensagem não lida" : "mensagens não lidas"}</span></>}
              </Link>
            );
          })}
          <button type="button" className={`nav-more${NAV[me.role].some((n) => !PRIMARY.has(n.href) && n.active(path ?? "")) ? " on" : ""}`} aria-expanded={more} aria-controls="nav-principal" onClick={() => setMore((v) => !v)}>
            <Icon name="more" />
            <span className="navlabel">{more ? "Fechar" : "Mais"}</span>
          </button>
        </nav>
      )}
      <main className="wrap" id="conteudo" tabIndex={-1}>
        {me ? (frame ? <div key={refreshKey}>{children}</div> : <Fx animation="fade-up" stagger={35} distance={10} duration={260}>{children}</Fx>) : <Skeleton />}
        <div className="signature">Cauã Henry | Musculação baseada em evidências{me ? ` · ${me.consultancyName}` : ""}{me?.role === "student" && <> · <Link href="/aluno/consultorias">Trocar consultoria</Link></>}</div>
      </main>
    </div>
  );
}
