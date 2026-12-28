import Link from "next/link";

export default function LegalLinks() {
  return (
    <nav className="legal-links" aria-label="Informações legais">
      <Link href="/privacidade">Política de Privacidade</Link>
      <Link href="/termos">Termos e Condições</Link>
    </nav>
  );
}
