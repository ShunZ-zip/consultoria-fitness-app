"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import LoginForm from "../../components/LoginForm";
import LegalLinks from "../../components/LegalLinks";
import Stage from "../../components/Stage";
import Wordmark from "../../components/Wordmark";

export default function Login() {
  const [resetDone, setResetDone] = useState(false);
  useEffect(() => { setResetDone(new URLSearchParams(window.location.search).get("senha") === "redefinida"); }, []);
  return (
    <Stage>
      <div style={{ marginBottom: 20 }}><Wordmark /></div>
      <h1>Entrar</h1>
      <LoginForm notice={resetDone ? "Senha redefinida. Entre com a nova senha." : undefined} />
      <p className="muted">Aluno novo? Use o link do convite.<br />Personal? <Link href="/register">Criar meu espaço</Link></p>
      <LegalLinks />
    </Stage>
  );
}
