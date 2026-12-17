export type CorbelTheme = "light" | "dark";
export type CorbelPalette = "bemssmi" | "ocean" | "sage" | "pastel" | "mono";

export const EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const IN_OUT: [number, number, number, number] = [0.42, 0, 0.58, 1];
export const BACK: [number, number, number, number] = [0.34, 1.4, 0.64, 1];

export const CORBEL_STYLE = `
.cb {
  --cb-bg: #eef2f8;
  --cb-surface: #ffffff;
  --cb-surface-2: #f4f7fc;
  --cb-glass: rgba(255, 255, 255, 0.86);
  --cb-glass-2: rgba(255, 255, 255, 0.68);
  --cb-glass-3: rgba(255, 255, 255, 0.94);
  --cb-well: rgba(15, 23, 42, 0.06);
  --cb-line: rgba(15, 23, 42, 0.08);
  --cb-line-2: rgba(15, 23, 42, 0.16);
  --cb-text: #0f172a;
  --cb-muted: #475569;
  --cb-faint: #64748b;
  --cb-dock: #0f1c32;
  --cb-on-dock: #f8fafc;
  --cb-pill: #1e2e50;
  --cb-on-pill: #f8fafc;
  --cb-primary: #1e2e50;
  --cb-primary-ink: #ffffff;
  --cb-primary-soft: rgba(30, 46, 80, 0.12);
  --cb-sea: #2a5c94;
  --cb-sea-soft: rgba(42, 92, 148, 0.14);
  --cb-c1: #1e2e50;
  --cb-c2: #64748b;
  --cb-c3: #2a5c94;
  --cb-c4: #d97706;
  --cb-up: #15803d;
  --cb-up-soft: rgba(21, 128, 61, 0.13);
  --cb-down: #b91c1c;
  --cb-down-soft: rgba(185, 28, 28, 0.12);
  --cb-warn: #b45309;
  --cb-warn-soft: rgba(180, 83, 9, 0.14);
  --cb-sky: linear-gradient(135deg, #e0ecff 0%, #f5f9ff 100%);
  --cb-mint: linear-gradient(135deg, #dcfce7 0%, #f0fdf4 100%);
  --cb-coral: linear-gradient(135deg, #fee2e2 0%, #fff5f5 100%);
  --cb-ocean: linear-gradient(135deg, #dbeafe 0%, #eff6ff 100%);
  --cb-rim: rgba(255, 255, 255, 0.85);
  --cb-shadow-pop: 0 24px 60px rgba(15, 23, 42, 0.16);
  --cb-heat-0: rgba(15, 23, 42, 0.05);
  --cb-heat-1: #dbeafe;
  --cb-heat-2: #93c5fd;
  --cb-heat-3: #3b82f6;
  --cb-heat-4: #1d4ed8;
  background: var(--cb-bg);
  color: var(--cb-text);
  font-family: "Nunito", "Inter", system-ui, sans-serif;
  min-height: 100vh;
}
.cb[data-palette="ocean"] { --cb-primary: #173f5f; --cb-pill: #173f5f; --cb-c1: #173f5f; --cb-sea: #2a6f97; }
.cb[data-palette="sage"] { --cb-primary: #234a3a; --cb-pill: #234a3a; --cb-c1: #234a3a; --cb-sea: #2d6a4f; }
.cb[data-palette="pastel"] { --cb-primary: #3b4978; --cb-pill: #3b4978; --cb-c1: #4f63a8; --cb-sea: #5b8fb9; }
.cb[data-palette="mono"] { --cb-primary: #111827; --cb-pill: #111827; --cb-c1: #111827; --cb-sea: #4b5563; }
.cb[data-theme="dark"] {
  --cb-bg: #0b1120;
  --cb-surface: #111a2e;
  --cb-surface-2: #16223b;
  --cb-glass: rgba(17, 26, 46, 0.88);
  --cb-glass-2: rgba(22, 34, 59, 0.72);
  --cb-glass-3: rgba(17, 26, 46, 0.96);
  --cb-well: rgba(255, 255, 255, 0.07);
  --cb-line: rgba(255, 255, 255, 0.09);
  --cb-line-2: rgba(255, 255, 255, 0.18);
  --cb-text: #f1f5f9;
  --cb-muted: #cbd5e1;
  --cb-faint: #94a3b8;
  --cb-dock: #060b16;
  --cb-pill: #2563eb;
  --cb-on-pill: #ffffff;
  --cb-primary: #38bdf8;
  --cb-primary-ink: #082f49;
  --cb-primary-soft: rgba(56, 189, 248, 0.16);
  --cb-sky: linear-gradient(135deg, #172554 0%, #1e293b 100%);
  --cb-mint: linear-gradient(135deg, #064e3b 0%, #0f172a 100%);
  --cb-coral: linear-gradient(135deg, #450a0a 0%, #1e1b2e 100%);
  --cb-ocean: linear-gradient(135deg, #0c4a6e 0%, #1e293b 100%);
  --cb-rim: rgba(255, 255, 255, 0.12);
  --cb-heat-0: rgba(255, 255, 255, 0.06);
  --cb-heat-1: #1e3a8a;
  --cb-heat-2: #1d4ed8;
  --cb-heat-3: #3b82f6;
  --cb-heat-4: #60a5fa;
}
.cb-pane {
  background: var(--cb-glass);
  border: 1px solid var(--cb-line);
  border-radius: 24px;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(16px);
}
.cb-tile {
  border: 1px solid var(--cb-line);
  border-radius: 22px;
  box-shadow: 0 10px 26px rgba(15, 23, 42, 0.05);
}
.cb-sky { background: var(--cb-sky); }
.cb-mint { background: var(--cb-mint); }
.cb-coral { background: var(--cb-coral); }
.cb-ocean { background: var(--cb-ocean); }
.cb-well { background: var(--cb-well); }
.cb-muted { color: var(--cb-muted); }
.cb-faint { color: var(--cb-faint); }
.cb-float {
  background: var(--cb-glass-3);
  border: 1px solid var(--cb-line);
  box-shadow: var(--cb-shadow-pop);
  backdrop-filter: blur(22px);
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
  border: 1px solid var(--cb-line-2);
  cursor: pointer;
  transition: transform 0.16s ease, background-color 0.16s ease;
  text-decoration: none;
}
.cb-btn:hover { background: var(--cb-surface-2); transform: translateY(-1px); }
.cb-btn-sm { height: 32px; padding: 0 12px; font-size: 12.5px; }
.cb-btn-ink {
  background: var(--cb-pill);
  color: var(--cb-on-pill);
  border-color: transparent;
}
.cb-btn-ink:hover { filter: brightness(1.08); background: var(--cb-pill); }
.cb-btn-ghost { background: transparent; border-color: transparent; }
.cb-btn-ghost:hover { background: var(--cb-well); }
.cb-input {
  width: 100%;
  min-height: 38px;
  padding: 8px 12px;
  border-radius: 12px;
  border: 1px solid var(--cb-line-2);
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
  color: #fff;
  background: hsl(var(--h, 215) 65% 42%);
  flex-shrink: 0;
}
.cb-row { transition: background-color 0.14s ease; }
.cb-row:hover { background: var(--cb-well); }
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
.cb-canvas-title { font-family: "Fredoka", "Nunito", sans-serif; font-weight: 700; letter-spacing: -0.02em; }
.cb-canvas-sub { color: var(--cb-muted); }
.cb-mesh {
  background:
    radial-gradient(60% 50% at 10% 0%, rgba(42, 92, 148, 0.14), transparent 70%),
    radial-gradient(50% 45% at 95% 10%, rgba(244, 224, 109, 0.16), transparent 70%);
}
.cb-rim { box-shadow: inset 0 1px 0 var(--cb-rim); }
.cb-dock-btn {
  position: relative;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 999px;
  color: rgba(248, 250, 252, 0.72);
  cursor: pointer;
  transition: color 0.18s ease, background-color 0.18s ease;
}
.cb-dock-btn:hover { color: #ffffff; background: rgba(255, 255, 255, 0.1); }
.cb-dock-btn[aria-current="page"] {
  background: rgba(255, 255, 255, 0.18);
  color: #ffffff;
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
  color: var(--cb-on-dock);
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
    rgba(15, 23, 42, 0.04) 6px,
    rgba(15, 23, 42, 0.04) 12px
  );
}
`;
