import type { CSSProperties } from "react";
import { getTranslations } from "next-intl/server";
import type { Photo } from "@/lib/photos";

// Fotos im 12er-Raster, jedes im Originalformat und hoechstens so gross, wie
// seine Aufloesung es traegt. Daten in src/lib/photos.ts.

export default async function PhotoGroup({ photos }: { photos: Photo[] }) {
  const t = await getTranslations("photos.alt");
  return (
    <div className="container photos">
      {photos.map((p) => (
        // eslint-disable-next-line @next/next/no-img-element -- statisches Foto, unveraendert ausliefern
        <img
          key={p.key}
          className="photo"
          src={p.src}
          width={p.width}
          height={p.height}
          alt={t(p.key)}
          loading="lazy"
          style={{ "--px": `${p.width}px`, "--col": p.col, "--span": p.span } as CSSProperties}
          data-frame-in=""
        />
      ))}
    </div>
  );
}
