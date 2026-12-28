import type { ReactNode } from "react";
import { metadataFor } from "../../lib/metadata";

export const metadata = metadataFor("/esqueci-senha");

export default function Layout({ children }: { children: ReactNode }) {
  return children;
}
