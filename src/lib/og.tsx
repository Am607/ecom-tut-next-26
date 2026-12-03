import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/**
 * The OG renderer refuses to fetch private/localhost URLs (SSRF guard), so we download
 * the image ourselves and inline it as a data URI.
 */
async function inline(url?: string | null) {
  if (!url) return null;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "image/jpeg";
    if (!/^image\/(png|jpe?g|gif|webp)/.test(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

/** Shared branded Open Graph card. */
export async function ogCard(opts: {
  siteName: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  badge?: string;
  price?: string;
  fullBleed?: boolean;
}) {
  const image = await inline(opts.image);
  opts = { ...opts, image };
  if (opts.fullBleed && opts.image) {
    return new ImageResponse(
      // eslint-disable-next-line @next/next/no-img-element
      <img src={opts.image} alt="" width={1200} height={630} style={{ objectFit: "cover", width: "100%", height: "100%" }} />,
      OG_SIZE,
    );
  }
  return new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", background: "#0a0a0f", color: "white", fontFamily: "sans-serif", position: "relative" }}>
        <div style={{ position: "absolute", top: -160, right: -120, width: 520, height: 520, borderRadius: 9999, background: "rgba(99,102,241,0.45)", filter: "blur(80px)" }} />
        <div style={{ position: "absolute", bottom: -200, left: 80, width: 480, height: 480, borderRadius: 9999, background: "rgba(217,70,239,0.3)", filter: "blur(90px)" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 64, width: opts.image ? 680 : 1200 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, fontWeight: 700 }}>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: "linear-gradient(135deg,#6366f1,#d946ef)", display: "flex" }} />
            {opts.siteName}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {opts.eyebrow && <div style={{ fontSize: 24, color: "#a5b4fc", textTransform: "uppercase", letterSpacing: 4 }}>{opts.eyebrow}</div>}
            <div style={{ fontSize: opts.title.length > 50 ? 52 : 64, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5 }}>{opts.title}</div>
            {opts.subtitle && <div style={{ fontSize: 26, color: "#a1a1aa", lineHeight: 1.4 }}>{opts.subtitle}</div>}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {opts.price && <div style={{ fontSize: 44, fontWeight: 800 }}>{opts.price}</div>}
            {opts.badge && <div style={{ fontSize: 24, padding: "8px 18px", borderRadius: 9999, background: "#e11d48", fontWeight: 700 }}>{opts.badge}</div>}
          </div>
        </div>
        {opts.image && (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 520, padding: 48 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={opts.image} alt="" width={424} height={424} style={{ borderRadius: 40, objectFit: "cover" }} />
          </div>
        )}
      </div>
    ),
    OG_SIZE,
  );
}
