import type { ComponentPropsWithoutRef } from "react";
import { useRouter } from "./site-navigation";

export default function Link({ href, onClick, target, ...props }: ComponentPropsWithoutRef<"a">) {
  const router = useRouter();
  return <a {...props} href={href} target={target} onClick={(event) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (target && target !== "_self") return;
    if (!href?.startsWith("/") || href.startsWith("//") || props.download !== undefined) return;
    event.preventDefault();
    router.push(href);
  }} />;
}
