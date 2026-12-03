import { ImageResponse } from "next/og";
import { SITE } from "@/lib/constants";

export const alt = "AI Ad Creative Studio: turn any photo into pro ads";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Generated at build time. SLOT: replace with a designed app/opengraph-image.png if you prefer. */
export default function OgImage() {
  const cards = [
    { bg: "linear-gradient(180deg,#3A1607,#100503)", accent: "#FF9F1C", title: "Smash burger Fridays", price: "Food" },
    { bg: "linear-gradient(180deg,#40102A,#12030C)", accent: "#F6C453", title: "The festive edit", price: "Fashion" },
    { bg: "linear-gradient(180deg,#18264A,#F2A35E)", accent: "#FF9F1C", title: "3 BHK villas", price: "Homes" },
  ];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "radial-gradient(60% 70% at 80% 30%, rgba(124,92,255,0.45), transparent 70%), radial-gradient(40% 50% at 20% 100%, rgba(34,211,238,0.25), transparent 70%), #07070B",
          color: "#F4F4F8",
          padding: 72,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 600 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 26, fontWeight: 600 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: "linear-gradient(135deg,#8B6CFF,#22D3EE)", display: "flex" }} />
            {SITE.name}
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 68, fontWeight: 700, lineHeight: 1.04, letterSpacing: -2 }}>Turn any photo into a pro ad in seconds.</div>
            <div style={{ fontSize: 28, color: "#A6A6BB", marginTop: 24 }}>{SITE.tagline}</div>
          </div>
          <div style={{ fontSize: 22, color: "#7C7C92" }}>{`by ${SITE.company}`}</div>
        </div>
        <div style={{ display: "flex", position: "relative", flex: 1, marginLeft: 40 }}>
          {cards.map((c, i) => (
            <div
              key={c.title}
              style={{
                position: "absolute",
                top: 40 + i * 30,
                left: 20 + i * 120,
                width: 250,
                height: 312,
                borderRadius: 24,
                background: c.bg,
                border: "1px solid rgba(255,255,255,0.18)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                padding: 22,
                transform: `rotate(${(i - 1) * 6}deg)`,
                boxShadow: "0 30px 80px rgba(0,0,0,0.5)",
              }}
            >
              <div style={{ fontSize: 30, fontWeight: 700, lineHeight: 1.05 }}>{c.title}</div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ background: "#fff", color: "#111", borderRadius: 999, padding: "8px 16px", fontSize: 18, fontWeight: 700 }}>Order now</div>
                <div style={{ background: c.accent, color: "#1E0F00", borderRadius: 999, padding: "10px 14px", fontSize: 20, fontWeight: 800 }}>{c.price}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
