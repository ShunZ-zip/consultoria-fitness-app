"use client";
import Link from "next/link";
import { backToPersonalScreen } from "../site-navigation";

export default function BackLink() {
  return <p><Link href="/personal" onClick={(event) => {
    if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (backToPersonalScreen()) event.preventDefault();
  }}>← Voltar</Link></p>;
}
