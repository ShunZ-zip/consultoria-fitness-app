"use client";
import DepthCarousel from "../components/motion/DepthCarousel";
import LegalLinks from "../components/LegalLinks";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Backdrop from "../components/Backdrop";
import { ExpandableScreen, ExpandableScreenContent, ExpandableScreenTrigger } from "../components/ExpandableScreen";
import Fx from "../components/Fx";
import Icon, { type IconName } from "../components/Icon";
import LoginForm from "../components/LoginForm";
import ThemeToggle from "../components/ThemeToggle";
import Wordmark from "../components/Wordmark";
import { api, type Me } from "../lib/client";

const STEPS: { icon: IconName; title: string; text: string }[] = [
  { icon: "clipboard", title: "Seu personal prescreve", text: "Sua ficha chega pronta no celular." },
  { icon: "dumbbell", title: "Você registra o que fez", text: "Marque cada série, mesmo sem internet." },
  { icon: "chart", title: "Vocês acompanham a evolução", text: "Veja a carga subir e converse sobre ajustes." },
];
/** Tela inicial pública. Quem já tem sessão é levado direto para a sua área. */
export default function Home() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    api<Me>("/me").then((r) => { if (r.ok) router.replace(r.data.role === "trainer" ? "/personal" : "/aluno/consultorias"); else setReady(true); }).catch(() => setReady(true));
  }, [router]);

  if (!ready) return <p className="muted" role="status" style={{ padding: 24 }}>Carregando…</p>;
  return (
    <ExpandableScreen triggerRadius="4px" contentRadius="6px">
      <div className="shell-root land">
        <Backdrop />

        <header className="land-top wrap row between"><Wordmark /><ThemeToggle /></header>

        <section className="land-hero wrap" aria-labelledby="titulo">
          <Fx animation="fade-up" stagger={110} distance={26} duration={650} className="land-hero-in">
            <h1 id="titulo" className="land-h1">Seu treino de musculação, série a série.</h1>
            <p className="land-lead">Seu personal monta, você registra, os dois acompanham.</p>
            <div className="land-cta">
              <ExpandableScreenTrigger className="btn big"><Icon name="user" />Entrar</ExpandableScreenTrigger>
            </div>
            <p className="muted land-hint">Aluno novo? Abra o link que seu personal enviou.<br /><Link href="/register">Sou personal e quero criar meu espaço</Link></p>
          </Fx>
        </section>

        <section className="land-section wrap" aria-labelledby="como">
          <Fx animation="mask-up"><h2 id="como" className="land-h2">Como funciona</h2></Fx>
          <DepthCarousel label="Como funciona, em três passos" slides={STEPS.map((s, i) => ({
            key: s.title,
            content: (
              <article className="card step ic-host">
                <span className="step-n">0{i + 1}</span>
                <h3><Icon name={s.icon} />{s.title}</h3>
                <p>{s.text}</p>
              </article>
            ),
          }))} />
        </section>


        <footer className="land-foot wrap">
          <p className="muted">Conteúdo educativo: cada pessoa responde de um jeito. Não substitui orientação individualizada.</p>
          <LegalLinks />
          <div className="signature">Cauã Henry | Musculação baseada em evidências</div>
        </footer>
      </div>

      <ExpandableScreenContent label="Entrar na minha área">
        <div className="exs-grid">
          <div className="exs-copy">
            <h2 className="exs-h2">Entrar na sua área</h2>
            <p className="muted exs-note">Primeiro acesso? Use o link que seu personal enviou.</p>
          </div>
          <div className="exs-form"><LoginForm idPrefix="home" /></div>
        </div>
      </ExpandableScreenContent>
    </ExpandableScreen>
  );
}
