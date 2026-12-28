"use client";
// Demonstração ao lado do exercício: a miniatura já aparece; o vídeo toca no mesmo lugar ao tocar nela.
import { useEffect, useRef, useState } from "react";
import { api } from "../lib/client";
import { isDirectVideoFile, isImageFile, youtubeId, type MediaItem, type ResolvedMedia } from "../lib/media";
import Icon from "./Icon";
import { MediaPanel } from "./MediaViewer";

interface Response { resolved: ResolvedMedia; official?: MediaItem[]; own?: MediaItem[] }

export default function SideDemo({ exerciseId, name }: { exerciseId: string; name: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  const [item, setItem] = useState<MediaItem | null>(null);
  const [open, setOpen] = useState(false);

  // só busca quando o exercício chega perto da tela
  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setSeen(true); io.disconnect(); } }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    let live = true;
    api<Response>(`/exercises/${exerciseId}/media`).then((r) => {
      if (!live || !r.ok) return;
      const all = [...r.data.resolved.items, ...((r.data.own ?? []) as MediaItem[]), ...((r.data.official ?? []) as MediaItem[])];
      setItem(all.find((m) => m.kind === "video") ?? all[0] ?? null);
    }).catch(() => undefined);
    return () => { live = false; };
  }, [seen, exerciseId]);

  const yt = item ? youtubeId(item.url) : null;
  const file = item && !yt && isDirectVideoFile(item.url) ? item.url : null;
  const image = item && isImageFile(item.url) ? item.url : null;

  return (
    <div ref={root} className={`side-demo${open ? " open" : ""}`}>
      {open && yt ? (
        <div className="side-demo-frame">
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?rel=0&autoplay=1&playsinline=1`} title={item!.title} allowFullScreen
            allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture" referrerPolicy="strict-origin-when-cross-origin" />
        </div>
      ) : file ? (
        <video className="side-demo-frame" controls preload="metadata" playsInline src={file} aria-label={item!.title} />
      ) : image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="side-demo-frame" src={image} alt={item!.title} />
      ) : open ? (
        <MediaPanel exerciseId={exerciseId} preferVideos />
      ) : (
        <button type="button" className="side-demo-frame side-demo-thumb" aria-label={`Ver a demonstração de ${name}`} onClick={() => setOpen(true)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {yt && <img src={`https://i.ytimg.com/vi/${yt}/mqdefault.jpg`} alt="" loading="lazy" referrerPolicy="no-referrer" />}
          <span className="media-play" aria-hidden="true"><Icon name="play" /></span>
        </button>
      )}
      {yt && <span className="side-demo-credit muted">{item!.license ? item!.license.replace(/^Vídeo de terceiros: /, "Vídeo: ").replace(/, exibido.*$/, "") : item!.title}</span>}
      {open && <button type="button" className="btn ghost small" onClick={() => setOpen(false)}>Fechar vídeo</button>}
    </div>
  );
}
