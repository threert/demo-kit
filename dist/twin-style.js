// Controls are siblings of the scene, so free space is transparent to input.
// Keep a clear top-left corner for status and a 44px help target on the right.
export const twinStyle = `
.dk-twin{--accent:#ffd297;--ink:#fff8ec;--glass:rgba(14,19,25,.74);--line:rgba(255,255,255,.25);
  --diameter:clamp(94px, min(30vw,31vh),146px);--gutter:clamp(14px,4.4vw,54px);
  --floor:max(15px,env(safe-area-inset-bottom));--ceiling:max(10px,env(safe-area-inset-top));
  position:fixed;inset:0;z-index:5;pointer-events:none;user-select:none;-webkit-user-select:none;
  -webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%;
  font:600 12px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;color:var(--ink)}
.dk-twin[hidden]{display:none!important}
.dk-twin *{box-sizing:border-box}
.dk-twin .dk-thumb{display:flex;flex-direction:column;align-items:center;position:absolute;bottom:var(--floor);gap:8px}
.dk-twin .dk-left{left:max(var(--gutter),env(safe-area-inset-left))}
.dk-twin .dk-right{right:max(var(--gutter),env(safe-area-inset-right))}
.dk-twin .dk-caption{font-size:10px;line-height:12px;letter-spacing:.16em;padding-left:.16em;text-transform:uppercase;
  text-shadow:0 1px 4px #101319,0 1px 8px #101319,0 0 3px #101319}
.dk-twin .dk-disc{touch-action:none;pointer-events:auto;width:var(--diameter);height:var(--diameter);border-radius:50%;
  position:relative;background:radial-gradient(circle,rgba(18,23,30,.15),rgba(18,23,30,.46));
  border:1.5px solid rgba(255,252,241,.58);box-shadow:0 3px 16px #0509113d,inset 0 1px 8px #05091125}
.dk-twin .dk-disc *{pointer-events:none}
.dk-twin .dk-disc::before,.dk-twin .dk-disc::after{content:"";position:absolute;inset:5%;pointer-events:none;
  background:linear-gradient(currentColor,currentColor) center top / 2px 7% no-repeat,
    linear-gradient(currentColor,currentColor) center bottom / 2px 7% no-repeat;opacity:.8}
.dk-twin .dk-disc::after{transform:rotate(90deg)}
.dk-twin .dk-knob{position:absolute;inset:33%;border:1.5px solid #fff8ece6;
  border-radius:50%;background:linear-gradient(155deg,#fff8ecc4,#ffedd762);box-shadow:0 3px 10px #05091155;
  transition:transform .13s ease-out}
.dk-twin .dk-disc.dk-held{border-color:var(--accent);color:var(--accent)}
.dk-twin .dk-held .dk-knob{transition:none;border-color:#fff4e3;background:var(--accent)}
.dk-twin .dk-rail{position:absolute;display:flex;gap:6px;align-items:center}
.dk-twin.dk-android{--dk-menu:var(--threert-menu-inset,104px)}
.dk-twin .dk-top{top:var(--ceiling);right:calc(max(12px,env(safe-area-inset-right)) + var(--dk-menu,0px) + 52px)}
.dk-twin .dk-bottom{bottom:calc(var(--floor) + 12px);left:50%;transform:translateX(-50%)}
.dk-twin .dk-action{pointer-events:auto;touch-action:none;background:var(--glass);border:1px solid var(--line);
  border-radius:23px;min-height:44px;min-width:44px;box-shadow:0 3px 12px #06081629;
  display:flex;align-items:center;justify-content:center;gap:6px;padding:0 13px;
  color:inherit;font:inherit;letter-spacing:.005em;white-space:nowrap;cursor:pointer;appearance:none;margin:0}
.dk-twin .dk-action *{pointer-events:none}
.dk-twin .dk-action svg{display:block;width:17px;height:17px;stroke:var(--accent);fill:none;
  stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.dk-twin .dk-action[aria-pressed=true],.dk-twin .dk-action.dk-held{color:#1d2025;background:var(--accent);border-color:#fff3df}
.dk-twin .dk-action[aria-pressed=true] svg,.dk-twin .dk-action.dk-held svg{stroke:currentColor}
.dk-twin .dk-action.dk-held{transform:scale(.96)}
@media(max-width:665px){
  .dk-twin.dk-android .dk-top{right:auto;left:50%;transform:translateX(-50%);top:calc(var(--ceiling) + 52px)}
}
@media(max-width:535px){
  .dk-twin .dk-top{right:auto;left:50%;transform:translateX(-50%);top:calc(var(--ceiling) + 52px)}
  .dk-twin .dk-action{padding:0 11px}
  .dk-twin .dk-bottom{flex-direction:column;align-items:stretch;bottom:calc(var(--floor) + 16px)}
}
@media(max-width:420px){
  .dk-twin{--diameter:clamp(88px,29vw,118px);--gutter:3.5vw}
  .dk-twin .dk-bottom{bottom:calc(var(--floor) + 19px)}
  .dk-twin .dk-bottom .dk-action{padding:0 8px}
}
@media(max-height:370px){
  .dk-twin{--floor:max(6px,env(safe-area-inset-bottom));--gutter:max(16px,3.2vw)}
  .dk-twin .dk-thumb{gap:5px}
}
@media(prefers-reduced-motion:reduce){.dk-twin .dk-knob{transition:none}}
`;
