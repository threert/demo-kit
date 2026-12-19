// One stylesheet, injected once into <head>. The ThreeRT clients mirror head
// styles into their overlay, so the same rules dress the browser and the app.
export const css = `
.dk{--dk-accent:#ffc98a;--dk-ink:#f5f0e6;--dk-dim:#b8b2a7;--dk-bg:rgba(15,17,19,.76);--dk-line:rgba(255,255,255,.15);
  font:500 12.5px/1.35 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:var(--dk-ink);
  -webkit-font-smoothing:antialiased;-webkit-text-size-adjust:100%;letter-spacing:.005em}
:where(.dk) *{box-sizing:border-box}
.dk-corner{position:fixed;z-index:6;display:flex;flex-direction:column;gap:8px;max-width:calc(100vw - 24px);pointer-events:none}
.dk-tl{left:max(12px,env(safe-area-inset-left));top:max(12px,env(safe-area-inset-top));align-items:flex-start}
.dk-bl{left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));align-items:flex-start;flex-direction:column-reverse}
.dk-card,.dk-chip,.dk-bar{background:var(--dk-bg);border:1px solid var(--dk-line);-webkit-backdrop-filter:blur(12px) saturate(1.15);backdrop-filter:blur(12px) saturate(1.15);box-shadow:0 6px 24px rgba(0,0,0,.22)}
:where(.dk) button{font:inherit;color:inherit;background:none;border:0;margin:0;padding:0;cursor:pointer;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
:where(.dk) a{color:inherit;-webkit-tap-highlight-color:transparent}
.dk-chip,.dk-bar button,.dk-card,.dk-card a,.dk-card button{pointer-events:auto}
.dk-chip{display:inline-flex;align-items:center;gap:8px;min-height:30px;padding:5px 12px 5px 10px;border-radius:16px;text-align:left}
.dk-chip:hover,.dk-chip.dk-open{border-color:rgba(255,255,255,.32)}
.dk-chip small{color:var(--dk-dim);font-weight:500}
.dk-dot{flex:none;width:9px;height:9px;border-radius:50%;border:1.6px solid #a39d93}
.dk-on .dk-dot{border-color:var(--dk-accent);background:var(--dk-accent);box-shadow:0 0 0 3px rgba(255,201,138,.16),0 0 9px rgba(255,186,105,.75)}
.dk-pending .dk-dot{border-color:var(--dk-accent);border-style:dashed}
.dk-raster .dk-dot{border-color:#a39d93;background:transparent}
.dk-nudge .dk-dot{animation:dk-nudge 1.4s ease-in-out 2}
@keyframes dk-nudge{50%{box-shadow:0 0 0 5px rgba(255,201,138,.35)}}
.dk-card{width:min(330px,calc(100vw - 24px));max-height:calc(100dvh - 96px);overflow:auto;padding:14px 16px 15px;border-radius:12px;overscroll-behavior:contain}
.dk-card h2{margin:0 0 6px;font:600 14px/1.3 inherit;font-family:inherit;letter-spacing:0}
.dk-card p{margin:0 0 9px;color:var(--dk-dim)}
.dk-card p b{color:var(--dk-ink);font-weight:600}
.dk-rule{height:1px;background:var(--dk-line);margin:12px -16px}
.dk-cta{display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 2px}
.dk-btn{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:6px 13px;border-radius:8px;font-weight:600;text-decoration:none;border:1px solid var(--dk-line);background:rgba(255,255,255,.06)}
.dk-btn.dk-primary{background:var(--dk-accent);border-color:var(--dk-accent);color:#1c1611}
.dk-btn:hover{border-color:rgba(255,255,255,.35)}
.dk-btn.dk-primary:hover{filter:brightness(1.06)}
.dk-note{font-size:11.5px;color:var(--dk-dim);margin-top:9px}
.dk-miss{display:none;margin-top:9px;color:var(--dk-accent)}
.dk-missed .dk-miss{display:block}
.dk-steps{list-style:none;margin:2px 0 0;padding:0;counter-reset:dk}
.dk-steps li{counter-increment:dk}
.dk-steps a{display:grid;grid-template-columns:24px 1fr auto;align-items:center;gap:10px;padding:8px 0;text-decoration:none;border-top:1px solid var(--dk-line)}
.dk-steps li:first-child a{border-top:0}
.dk-steps a::before{content:counter(dk);display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1.5px solid var(--dk-accent);color:var(--dk-accent);font-weight:700;font-size:11.5px}
.dk-steps .dk-done a::before{content:"✓";background:var(--dk-accent);color:#1c1611}
.dk-steps span{display:flex;flex-direction:column}
.dk-steps em{font-style:normal;font-size:11.5px;color:var(--dk-dim);font-weight:500}
.dk-steps i{font-style:normal;color:var(--dk-accent);font-weight:600}
.dk-bar{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;padding:6px 8px 6px 6px;border-radius:12px;transition:opacity .5s}
.dk-quiet .dk-bar{opacity:.6}
.dk-quiet .dk-bar:hover{opacity:1}
.dk-items{display:contents}
.dk-item{display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.dk-keys{display:inline-flex;gap:2px}
.dk kbd{display:inline-grid;place-items:center;min-width:19px;height:19px;padding:0 5px;border-radius:5px;border:1px solid rgba(255,255,255,.3);border-bottom-width:2px;background:rgba(255,255,255,.08);color:var(--dk-ink);font:600 10.5px/1 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dk-gesture{display:inline-flex;align-items:center;height:19px;padding:0 7px;border-radius:10px;border:1px dashed rgba(255,255,255,.38);font-size:11px;font-weight:600}
.dk-label{color:var(--dk-dim)}
.dk-toggle{display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 10px 0 4px;border-radius:8px}
.dk-toggle kbd{min-width:22px;height:22px;border-color:var(--dk-accent);color:var(--dk-accent)}
.dk-toggle:hover kbd,.dk-toggle.dk-open kbd{background:var(--dk-accent);color:#1c1611}
.dk-fold{width:24px;height:24px;border-radius:7px;color:var(--dk-dim);font-size:15px;line-height:1}
.dk-fold:hover{color:var(--dk-ink);background:rgba(255,255,255,.08)}
.dk-folded .dk-item{display:none}
.dk-table{display:grid;grid-template-columns:auto 1fr;gap:7px 12px;align-items:center;margin:4px 0 2px}
.dk-table .dk-label{color:var(--dk-ink)}
.dk-tabs{display:flex;gap:4px;margin:0 0 10px}
.dk-tabs button{padding:3px 9px;border-radius:6px;color:var(--dk-dim);border:1px solid transparent}
.dk-tabs button.dk-open{color:var(--dk-ink);border-color:var(--dk-line);background:rgba(255,255,255,.06)}
.dk-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
.dk-links{display:flex;flex-wrap:wrap;gap:4px 14px;margin-top:12px;font-size:12px}
.dk-links a{color:var(--dk-dim);text-underline-offset:3px}
.dk [hidden]{display:none!important}
@media (max-width:520px){.dk{font-size:12px}.dk-bar{gap:5px 10px}}
.dk-touch-hud .dk-tl,.dk-touch-hud .dk-bl{top:max(10px,env(safe-area-inset-top))}
.dk-touch-hud.dk-android{--dk-menu:var(--threert-menu-inset,104px)}
.dk-touch-hud .dk-bl{bottom:auto;left:auto;right:calc(max(12px,env(safe-area-inset-right)) + var(--dk-menu,0px));align-items:flex-end;flex-direction:column}
.dk-touch-hud .dk-items,.dk-touch-hud .dk-fold,.dk-touch-hud .dk-toggle span,.dk-touch-hud .dk-chip small{display:none}
.dk-touch-hud .dk-chip{min-height:44px;border-radius:22px}
.dk-touch-hud .dk-bar{padding:0;border-radius:50%;opacity:1}
.dk-touch-hud .dk-toggle{height:42px;width:42px;justify-content:center;padding:0}
.dk-touch-hud .dk-toggle kbd{background:none;border:none;font-size:17px}
.dk-touch-hud .dk-toggle:hover kbd,.dk-touch-hud .dk-toggle.dk-open kbd{color:var(--dk-accent)}
.dk-touch-hud .dk-card{max-height:calc(100vh - 90px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}
.dk-touch-hud .dk-tabs button,.dk-touch-hud .dk-btn{min-height:40px}
@media (prefers-reduced-motion:reduce){.dk *{animation:none!important;transition:none!important}}
`;
