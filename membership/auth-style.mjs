export const authStyle = `
:root{color-scheme:dark;--page:#0f0d13;--surface:#18151e;--text:#fcf4f0;--muted:#c0b5c5;--gold:#f0cca6;--line:#3c3344;--focus:#dfbcff;font:400 16px/1.55 'Inter','PingFang SC','Microsoft YaHei',system-ui,sans-serif}
*,*::before,*::after{box-sizing:border-box}
body{min-height:100svh;margin:0;color:var(--text);background:radial-gradient(ellipse at 15% 8%,#2a1d35 0%,transparent 49%),radial-gradient(ellipse at 94% 100%,#241626 0%,transparent 49%),var(--page)}
a{color:inherit;text-underline-offset:.25em}
a:focus-visible,button:focus-visible{outline:2px solid var(--focus);outline-offset:4px}
.shell{width:min(1152px,calc(100% - 80px));margin:auto;padding:32px 0 48px}
.top{display:flex;justify-content:space-between;align-items:center;gap:16px;margin-bottom:24px}
.brand{display:inline-flex;gap:12px;align-items:center;font-size:15px;font-weight:660;text-decoration:none;letter-spacing:.025em}
.sigil{display:grid;place-items:center;width:36px;height:36px;border:1px solid #695273;border-radius:12px;background:#261d30;color:var(--gold)}
.sigil::before{content:'';width:13px;height:13px;border:1px solid currentColor;transform:rotate(45deg);box-shadow:inset 0 0 0 3px #261d30,inset 0 0 0 4px currentColor}
.home-link{color:var(--muted);font-size:13px;text-decoration:none;padding:8px 0 8px 8px;white-space:nowrap}
.home-link:hover{color:var(--gold)}
.frame{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);border:1px solid var(--line);border-radius:24px;overflow:hidden;background:var(--surface);box-shadow:0 28px 85px #07050980;min-height:610px}
.art{position:relative;display:flex;align-items:flex-end;min-width:0;isolation:isolate;background:#241b23}
.art picture,.art img,.art::after{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
.art img{object-fit:cover;object-position:50% 44%}
.art::after{content:'';background:linear-gradient(180deg,#1f101708 37%,#130d1a54 61%,#100b17 100%),linear-gradient(90deg,#1b122d26,transparent 54%)}
.art-caption{padding:clamp(24px,4.6vw,56px);width:100%}
.art-caption p{color:#e7c29e;margin:0 0 7px;font-size:12px;letter-spacing:.23em;font-weight:700}
.art-title{margin:0;color:#fff0e6;font:700 clamp(30px,5.1vw,60px)/1.08 'Songti SC','STSong','Noto Serif CJK SC','SimSun',serif;letter-spacing:.04em;text-wrap:balance}
.panel{min-width:0;display:flex;justify-content:center;flex-direction:column;padding:clamp(30px,5vw,72px);background:radial-gradient(ellipse at 99% 0%,#39264489,transparent 59%),var(--surface)}
.panel-inner{width:100%;max-width:386px;margin-inline:auto}
.eyebrow{color:var(--gold);margin:0 0 10px;font-size:12px;letter-spacing:.16em;font-weight:680}
h1{font-size:clamp(28px,3.5vw,44px);line-height:1.17;letter-spacing:.015em;margin:0 0 14px;font-weight:740}
.summary{margin:0 0 28px;color:var(--muted);font-size:15px;line-height:1.75}
.entry-actions{display:grid;gap:12px;margin-bottom:24px}
.entry-actions a{display:flex;min-height:51px;align-items:center;justify-content:space-between;padding:0 16px;border:1px solid transparent;border-radius:12px;text-decoration:none;font-size:14px;font-weight:700}
.entry-actions a:first-child{background:var(--gold);color:#24182c}
.entry-actions a:first-child:hover{background:#ffdfbc}
.entry-actions a+ a{border-color:var(--line);color:var(--text);background:#231b2c}
.entry-actions a+ a:hover{border-color:#81698e}
.features{display:flex;flex-wrap:wrap;gap:7px 10px;margin:0;padding:0;color:var(--muted);list-style:none;font-size:12px}
.features li{padding:4px 9px;border:1px solid var(--line);border-radius:7px}
.tabs{display:grid;grid-template-columns:1fr 1fr;gap:5px;padding:4px;margin:0 0 22px;background:#141119;border:1px solid var(--line);border-radius:12px}
.tabs a{display:grid;place-items:center;min-height:37px;padding:4px;color:var(--muted);font-size:14px;text-decoration:none;border-radius:8px;font-weight:620}
.tabs a:hover{color:var(--text)}
.tabs a[aria-current=page]{color:#fff0e3;background:#392939;box-shadow:inset 0 0 0 1px #654a61}
.form-wait{margin:12px 0 18px;color:var(--muted);font-size:14px}
.fallback{margin:15px 0 0;color:var(--muted);font-size:12px}
.fallback a{color:var(--gold)}
#clerk-mount{width:100%}
#clerk-mount>div{max-width:100%}
@media(prefers-reduced-motion:no-preference){.panel-inner{animation:arrive .38s ease-out both}a{transition:background-color .18s,border-color .18s,color .18s}}
@keyframes arrive{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@media(max-width:820px){.shell{width:calc(100% - 40px);padding-top:23px}.frame{grid-template-columns:minmax(0,.92fr) minmax(0,1fr);min-height:560px}.panel{padding:28px}.art-caption{padding:24px}}
@media(max-width:620px){.shell{width:calc(100% - 24px);padding:16px 0 24px}.top{margin:0 2px 14px}.frame{display:block;min-height:0;border-radius:18px}.art{min-height:218px;min-height:clamp(186px,46vw,255px)}.art img{object-position:50% 31%}.art-caption{padding:19px 21px}.art-caption p{font-size:10px}.art-title{font-size:31px}.panel{padding:26px 21px 29px}.summary{margin-bottom:22px}.tabs{margin-bottom:17px}}
`;
