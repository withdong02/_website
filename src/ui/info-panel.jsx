import { useEffect } from "react";
import "./info-panel.css";
import { useExperienceStore } from "../stores/experience.js";
import { useCurveProgressStore } from "../stores/curve-progress.js";
import { useCameraStore } from "../stores/camera.js";
import { useResponsiveStore } from "../stores/responsive.js";
import { blogPages, rememberScene, sceneSeason } from "../scene/navigation.js";

// The narrow summer view centres the Articles card, the wider view fits all four.
const stops = [
  { id: "spring", name: "Spring", label: "About me", desktop: .335, mobile: .26 },
  { id: "summer", name: "Summer", label: "Blog", desktop: .612, mobile: .542, href: blogPages.articles },
  { id: "autumn", name: "Autumn", label: "Albums", desktop: .814, mobile: .841, href: "/albums/" },
  { id: "winter", name: "Winter", label: "Contact", desktop: .055, mobile: .061, href: "/contact/" },
];

const illustrations = {
  spring: <>
    <path fill="#f5b7b0" d="M19 10C14 -2 3 7 10 15C-2 15 2 28 12 24C8 35 23 37 22 25C32 32 38 19 27 17C37 9 24 2 19 10Z" />
    <path fill="#f9da84" d="M22 18a4 4 0 1 1-8 0a4 4 0 1 1 8 0Z" />
    <path fill="#a7c588" d="M24 27q8-4 10-1q-3 8-10 1Z" />
  </>,
  summer: <>
    <path fill="#f9e6c6" d="M18 3L5 21l13-1z" />
    <path fill="#f4aa7c" d="M21 8v12l9-1z" />
    <path fill="#9fcdd2" d="M3 23l30-1l-7 8H10z" />
    <path d="M2 32q4-3 8 0t8 0t8 0t8 0" />
  </>,
  autumn: <>
    <path fill="#efb65c" d="M7 28Q0 9 30 4Q34 33 7 28Z" />
    <path d="M3 33L25 10M12 24l-1-9M17 19l9 1" />
  </>,
  winter: <>
    <path fill="#fdf1d9" d="M3 9l28-2l2 20l-28 2z" />
    <path d="M4 10l15 11L31 8M6 28l9-10m7 1l10 7" />
    <path fill="#d88874" d="M22 20a4 4 0 1 1-8 0a4 4 0 1 1 8 0Z" />
  </>,
};

function closeGuide() {
  useExperienceStore.getState().setIsInfoPanelOpen(false);
  document.getElementById("info-button").focus({ preventScroll: true });
}

function openPage(event) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  rememberScene(useCurveProgressStore.getState().scrollProgress, useCameraStore.getState().zoom);
  if (useExperienceStore.getState().isInfoPanelOpen) closeGuide();
}

export default function InfoPanel({ onVisit }) {
  const open = useExperienceStore(state => state.isInfoPanelOpen);
  const ready = useExperienceStore(state => state.isExperienceReady);
  const season = useCurveProgressStore(state => sceneSeason(state.scrollProgress));
  const mobile = useResponsiveStore(state => state.isMobile);

  useEffect(() => {
    if (!open) return;
    const escape = event => {
      if (event.key === "Escape") closeGuide();
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [open]);

  useEffect(() => {
    if (!ready) return;
    const blog = document.querySelector(".direct-blog");
    blog.addEventListener("click", openPage);
    return () => blog.removeEventListener("click", openPage);
  }, [ready]);

  return (
    <section id="info-panel" className="info-panel" data-season={season}
      aria-labelledby="info-title" inert={!open}>
      <div className="info-box" data-lenis-prevent="">
        <div className="info-box-content">
          <h2 id="info-title" className="info-box-title">Season guide</h2>
          <p className="info-intro">Visit a season or open a page.</p>
          <nav aria-label="Season guide">
            {stops.map(stop => (
              <div key={stop.id} className="guide-stop">
                <button type="button" onClick={() => {
                  onVisit(mobile ? stop.mobile : stop.desktop);
                  closeGuide();
                }} aria-current={season === stop.id ? "location" : undefined}
                  aria-label={`Visit ${stop.name}${stop.href ? "" : " · About me"}`}>
                  <svg aria-hidden="true" viewBox="0 0 36 36" stroke="#193749"
                    fill="none" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    {illustrations[stop.id]}
                  </svg>
                  <span>{stop.name}</span>
                  {!stop.href && <span className="guide-page">{stop.label}</span>}
                </button>
                {stop.href && <a className="guide-page" href={stop.href} onClick={openPage}>
                  {stop.label}
                </a>}
              </div>
            ))}
          </nav>
        </div>
      </div>
    </section>
  );
}
