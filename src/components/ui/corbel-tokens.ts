import seaChartBg from "@/assets/sea-chart-bg.svg";

export type CorbelTheme = "light" | "dark";
export type CorbelPalette = "bemssmi" | "ocean" | "sage" | "pastel" | "mono";

export const EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1];
export const BACK: [number, number, number, number] = [0.34, 1.4, 0.64, 1];

export const CORBEL_STYLE = `
.cb {
  --cb-bg: #0d4a7c;
  --cb-surface: #fffdf7;
  --cb-surface-2: #e3c98c;
  --cb-glass: #f4e4bc;
  --cb-glass-2: #fff9ea;
  --cb-glass-3: #fffdf7;
  --cb-well: rgba(227, 201, 140, 0.55);
  --cb-line: rgba(35, 48, 61, 0.18);
  --cb-line-2: rgba(35, 48, 61, 0.32);
  --cb-text: #23303d;
  --cb-muted: #4b5563;
  --cb-faint: #556270;
  --cb-dock: #082f52;
  --cb-on-dock: #f4e4bc;
  --cb-pill: #2e6f2c;
  --cb-on-pill: #f4e4bc;
  --cb-primary: #2e6f2c;
  --cb-primary-ink: #f4e4bc;
  --cb-primary-soft: rgba(46, 111, 44, 0.14);
  --cb-sea: #0d4a7c;
  --cb-sea-soft: rgba(13, 74, 124, 0.14);
  --cb-c1: #2e6f2c;
  --cb-c2: #2a5c94;
  --cb-c3: #b82e1f;
  --cb-c4: #d97706;
  --cb-up: #2b6a28;
  --cb-up-soft: #e5f2d6;
  --cb-down: #b82e1f;
  --cb-down-soft: #fce8e6;
  --cb-warn: #8c5a00;
  --cb-warn-soft: #fff2cc;
  --cb-sky: #f4e4bc;
  --cb-mint: #e5f2d6;
  --cb-lemon: #fff3c4;
  --cb-coral: #fce8e6;
  --cb-ocean: #e3f0f8;
  --cb-rim: #23303d;
  --cb-shadow-pop: 6px 8px 0 #082f52;
  --cb-heat-0: rgba(35, 48, 61, 0.08);
  --cb-heat-1: #d4e8c4;
  --cb-heat-2: #8ec97e;
  --cb-heat-3: #2e6f2c;
  --cb-heat-4: #1c4b1a;
  background-color: var(--cb-bg);
  color: var(--cb-text);
  font-family: "Nunito", system-ui, sans-serif;
  min-height: 100vh;
  position: relative;
  isolation: isolate;
}
.cb::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-color: var(--cb-bg);
  background-image:
    radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.08) 0%, transparent 45%),
    url("${seaChartBg}");
  background-size: auto, cover;
  background-position: center, center;
  background-repeat: no-repeat;
  transform: translate3d(0, 0, 0);
  backface-visibility: hidden;
  contain: strict;
}
.cb[data-palette="ocean"] { --cb-primary: #2a5c94; --cb-pill: #2a5c94; --cb-c1: #2a5c94; --cb-sea: #0d4a7c; }
.cb[data-palette="sage"] { --cb-primary: #234a3a; --cb-pill: #234a3a; --cb-c1: #234a3a; --cb-sea: #2d6a4f; }
.cb[data-palette="pastel"] { --cb-primary: #2b6a28; --cb-pill: #1f5c6e; --cb-c1: #2a5c94; --cb-sea: #2e6f2c; }
.cb[data-palette="mono"] { --cb-primary: #23303d; --cb-pill: #23303d; --cb-c1: #23303d; --cb-sea: #4b5563; }
.cb[data-theme="dark"] {
  --cb-bg: #071e36;
  --cb-surface: #0e2845;
  --cb-surface-2: #14365c;
  --cb-glass: #0f2c4a;
  --cb-glass-2: #133557;
  --cb-glass-3: #0d243d;
  --cb-well: rgba(244, 228, 188, 0.14);
  --cb-line: rgba(227, 201, 140, 0.18);
  --cb-line-2: rgba(227, 201, 140, 0.34);
  --cb-text: #f4e4bc;
  --cb-muted: #e3c98c;
  --cb-faint: #cbd5e1;
  --cb-dock: #051629;
  --cb-pill: #2e6f2c;
  --cb-on-pill: #f4e4bc;
  --cb-primary: #86efac;
  --cb-primary-ink: #082f52;
  --cb-primary-soft: rgba(134, 239, 172, 0.16);
  --cb-sky: #133557;
  --cb-mint: #123b2c;
  --cb-lemon: #2a2414;
  --cb-coral: #451c1d;
  --cb-ocean: #10324f;
  --cb-rim: rgba(227, 201, 140, 0.38);
  --cb-heat-0: rgba(244, 228, 188, 0.08);
  --cb-heat-1: #164e63;
  --cb-heat-2: #226646;
  --cb-heat-3: #2e6f2c;
  --cb-heat-4: #4ade80;
}
.cb[data-theme="dark"]::before {
  background-color: var(--cb-bg);
  background-image:
    radial-gradient(circle at 20% 0%, rgba(13, 74, 124, 0.4) 0%, transparent 60%),
    url("${seaChartBg}");
}
.cb-pane {
  background: var(--cb-glass);
  border: 2px solid var(--cb-rim);
  border-radius: 16px;
  box-shadow: 4px 5px 0 var(--cb-dock);
}
.cb-tile {
  border: 2px solid var(--cb-rim);
  border-radius: 16px;
  box-shadow: 4px 5px 0 var(--cb-dock);
}
.cb-sky { background: var(--cb-sky); }
.cb-mint { background: var(--cb-mint); }
.cb-lemon { background: var(--cb-lemon); }
.cb-coral { background: var(--cb-coral); }
.cb-ocean { background: var(--cb-ocean); }
.cb-well { background: var(--cb-well); }
.cb-muted { color: var(--cb-muted); }
.cb-faint { color: var(--cb-faint); }
.cb-float {
  background: var(--cb-glass-3);
  border: 2px solid var(--cb-rim);
  box-shadow: var(--cb-shadow-pop);
}
.cb-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
  color: var(--cb-text);
  background: var(--cb-surface);
  border: 2px solid var(--cb-rim);
  box-shadow: 0 2px 0 var(--cb-dock);
  cursor: pointer;
  transition: transform 0.14s ease, background-color 0.14s ease, box-shadow 0.14s ease;
  text-decoration: none;
}
.cb-btn:hover { background: var(--cb-surface-2); transform: translateY(-1px); box-shadow: 0 3px 0 var(--cb-dock); }
.cb-btn:active { transform: translateY(1px); box-shadow: 0 1px 0 var(--cb-dock); }
.cb-btn-sm { height: 32px; padding: 0 12px; font-size: 12.5px; }
.cb-btn-ink {
  background: var(--cb-pill);
  color: var(--cb-on-pill);
  border-color: var(--cb-rim);
}
.cb-btn-ink:hover { background: #357732; color: #f4e4bc; }
.cb-btn-ghost { background: transparent; border-color: transparent; box-shadow: none; }
.cb-btn-ghost:hover { background: var(--cb-well); box-shadow: none; }
.cb-input {
  width: 100%;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: 10px;
  border: 2px solid var(--cb-line-2);
  background: var(--cb-surface);
  color: var(--cb-text);
  font-size: 13.5px;
  outline: none;
}
.cb-input:focus { border-color: var(--cb-primary); box-shadow: 0 0 0 3px var(--cb-primary-soft); }
.cb-av {
  display: inline-grid;
  place-items: center;
  border-radius: 999px;
  font-weight: 800;
  color: #f4e4bc;
  background: #2e6f2c;
  border: 1.5px solid #23303d;
  flex-shrink: 0;
}
.cb-row { transition: background-color 0.14s ease; }
.cb-row:hover { background: rgba(255, 253, 247, 0.55); }
.cb[data-theme="dark"] .cb-row:hover { background: rgba(244, 228, 188, 0.08); }
.cb-delta {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
}
.cb-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
.cb-scroll::-webkit-scrollbar-thumb { background: var(--cb-line-2); border-radius: 999px; }
.cb-noscroll { scrollbar-width: none; }
.cb-noscroll::-webkit-scrollbar { display: none; }
.cb-canvas-title {
  font-family: "Lilita One", "Fredoka", sans-serif;
  font-weight: 400;
  letter-spacing: 0.015em;
  color: #f4e4bc;
  text-shadow: 0 3px 0 #082f52;
}
.cb-canvas-sub { color: rgba(244, 228, 188, 0.88); }
.cb-mesh { display: none; }
.cb-rim { box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45); }
.cb-dock-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  color: rgba(244, 228, 188, 0.78);
  cursor: pointer;
  transition: color 0.18s ease, background-color 0.18s ease;
}
.cb-dock-btn:hover { color: #f4e4bc; background: rgba(227, 201, 140, 0.16); }
.cb-dock-btn[aria-current="page"] {
  background: #2e6f2c;
  color: #f4e4bc;
  box-shadow: inset 0 0 0 1.5px #e3c98c;
}
.cb-bell { position: relative; }
.cb-ping {
  position: absolute;
  top: 6px;
  right: 7px;
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #ef4444;
  box-shadow: 0 0 0 2px var(--cb-surface);
}
.cb-tip, .cb-tipr {
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%) translateX(-4px);
  opacity: 0;
  pointer-events: none;
  background: var(--cb-dock);
  color: #f4e4bc;
  border: 1.5px solid #e3c98c;
  font-size: 11.5px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 8px;
  white-space: nowrap;
  z-index: 60;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
@media (hover: hover) {
  .cb-dock-btn:hover .cb-tipr,
  .cb-dock-btn:hover .cb-tip {
    opacity: 1;
    transform: translateY(-50%) translateX(0);
  }
}
@media (max-width: 1023px) {
  .cb-tip, .cb-tipr { display: none; }
}
.cb-lens {
  background: var(--cb-well);
  border-radius: 10px;
}
.cb-hatch {
  background-image: repeating-linear-gradient(
    -45deg,
    transparent,
    transparent 6px,
    rgba(35, 48, 61, 0.04) 6px,
    rgba(35, 48, 61, 0.04) 12px
  );
}
`;
