import type { ReactNode } from "react";
import { metadataFor } from "../../lib/metadata";

export const metadata = metadataFor("/privacidade");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
