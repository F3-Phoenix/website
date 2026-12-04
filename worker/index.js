const base = 'https://api.f3nation.com/v1/';
const map = 'https://map.f3nation.com/';
const regions = [
  {slug:'phoenix-central', label:'Phoenix Central', id:42465, prefix:'', tag:'Central'},
  {slug:'phoenix-north-valley', label:'Phoenix North Valley', id:42465, prefix:'NV', tag:'North'},
  {slug:'phoenix-west-valley', label:'Phoenix West Valley', id:42465, prefix:'WV', tag:'West'},
  // Confirmed sites plus Pickleball Club, each shown only while scheduled.
  {slug:'vanguard', label:'Vanguard', id:42466, aoIds:[49596,34342,34333,36058,32454,45894,42622,31995,51212]},
  {slug:'crown-valley', label:'Crown Valley', id:52941}
].sort((a,b)=>a.label.localeCompare(b.label));
const regionColors = {
 'crown-valley':'#a94435',
 'phoenix-central':'#28649b',
 'phoenix-north-valley':'#70579b',
 'phoenix-west-valley':'#94600d',
 'vanguard':'#227351'
};
// Existing Phoenix artwork and the core-principle icons used by F3 Nation.
const foundationIcons = ['/assets/fitness.png', '/assets/fellowship.png', '/assets/faith.png'];
const principleIcons = [
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https%3A/assets.cdn.filesafe.space/SrfvOYstGSlBjAXxhvwX/media/68d13b50da43d8b789203aa5.svg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https%3A/assets.cdn.filesafe.space/SrfvOYstGSlBjAXxhvwX/media/68d13f24824dcf35f263fe0f.svg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https%3A/assets.cdn.filesafe.space/SrfvOYstGSlBjAXxhvwX/media/68d13f241a53e2ca13d451e3.svg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https%3A/assets.cdn.filesafe.space/SrfvOYstGSlBjAXxhvwX/media/68d13f245124771ac7dcd451.svg",
  "https://images.leadconnectorhq.com/image/f_webp/q_80/r_1200/u_https%3A/assets.cdn.filesafe.space/SrfvOYstGSlBjAXxhvwX/media/68d13f2456313e252f71083b.svg"
];
const pathFor = r => '/regions/' + r.slug;
const esc = x => String(x ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function https(value) {
  try { const url = new URL(value); return url.protocol === 'https:' ? esc(url.href) : ''; } catch { return ''; }
}
async function api(path) {
  const response = await fetch(base + path,{headers:{Client:'f3phoenix-region-preview', Accept:'application/json'}, signal:AbortSignal.timeout(9000)});
  if (!response.ok) { console.warn('F3 API',path.split('?')[0],response.status); const error=new Error('F3 feed unavailable'); error.status=response.status; throw error; }
  return response.json();
}
function roles(rows,r) {
  return rows.flatMap(p => {
    const match = /^(NV|WV|PC)\s+/i.exec(p.title);
    const prefix = match?.[1].toUpperCase() || '';
    if (r.tag && (prefix === 'PC' ? '' : prefix) !== r.prefix) return [];
    return [{...p, title: r.tag ? p.title.replace(/^(NV|WV|PC)\s+/i,'') : p.title}];
  }).sort((a,b) => {
    const rank = x => /^nant/i.test(x) ? 0 : /^[123]/.test(x) ? Number(x[0]) : 4;
    return rank(a.title)-rank(b.title) || a.title.localeCompare(b.title) || a.f3Name.localeCompare(b.f3Name);
  });
}
const css = `
*{box-sizing:border-box}body{margin:0;background:#faf9f5;color:#202b2b;font:1rem/1.55 'Avenir Next',system-ui,sans-serif}a{color:inherit;text-underline-offset:.22em}a:focus-visible,summary:focus-visible{outline:3px solid #2280a3;outline-offset:4px}.wrap{width:min(1110px,90%);margin:auto}header{background:#142a2d;color:white;border-bottom:1px solid #557070;position:relative;z-index:2}header .wrap,footer .wrap,.head{display:flex;align-items:center;justify-content:space-between;gap:1rem}header .wrap{min-height:72px}.brand{display:flex;align-items:center;gap:.7rem;font-weight:800;letter-spacing:.07em;text-decoration:none}.brand-logo{width:62px;height:62px;object-fit:contain;display:block}.links{display:flex;align-items:center;gap:1.4rem}.links a{text-decoration:none}summary{cursor:pointer;font-weight:650}details{position:relative}.drop{position:absolute;right:0;background:white;color:#182c2e;min-width:228px;padding:.5rem;box-shadow:0 12px 36px #182a2e38;border-radius:6px}.drop a{display:block;padding:.6rem .8rem}.drop a:hover,.drop a[aria-current]{background:#edf1ed}.hero{position:relative;isolation:isolate;overflow:hidden;background:linear-gradient(102deg,#203b40 12%,#465950 54%,#de9864 100%);color:white;padding:clamp(3rem,6vw,5.4rem) 0 4.1rem}.art{position:absolute;inset:0;z-index:-1;overflow:hidden}.sun{position:absolute;right:13%;top:12%;width:clamp(90px,12vw,150px);aspect-ratio:1;border-radius:100%;background:repeating-linear-gradient(to bottom,#ffd39a 0 9px,transparent 9px 11px);opacity:.9}.ridge{position:absolute;inset:30% -1% -1%;background:#293d3c;clip-path:polygon(0 100%,0 95%,24% 87%,37% 95%,47% 76%,54% 82%,63% 48%,68% 67%,78% 30%,80% 35%,84% 12%,91% 48%,94% 41%,100% 62%,100% 100%)}.ridge.back{transform:translate(4%,-19%) scaleX(1.2);background:#737868;opacity:.8}.hero .wrap{position:relative}.crumb,.kicker{font-weight:730;font-size:.86rem;letter-spacing:.13em;text-transform:uppercase}.crumb{color:#ffe1b8}h1,h2,h3,p{margin:0}h1{font-size:clamp(2.8rem,7vw,6rem);line-height:1.02;letter-spacing:-.065em;max-width:80%;margin:.6rem 0 1.2rem}h2{font-size:clamp(1.65rem,3.5vw,2.55rem);letter-spacing:-.045em;line-height:1.15}.btn{display:inline-block;background:#ffd39a;color:#1c3032;font-weight:bold;border-radius:.25rem;text-decoration:none;padding:.62rem 1.1rem}.section{padding:2.5rem 0;border-bottom:1px solid #d3d9d2}.head{align-items:baseline;flex-wrap:wrap;margin-bottom:1.35rem}.kicker{color:#76512b;margin-bottom:.45rem}.directory{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(245px,100%),1fr));gap:.85rem}.tile{background:white;border:1px solid #cfd6cf;border-top:4px solid #51756b;padding:1.3rem 1.35rem;display:grid;gap:.9rem;align-content:space-between;text-decoration:none;border-radius:.25rem}.tile:hover{border-color:#b56336}.tile b{font-size:1.55rem;letter-spacing:-.05em}.tile small{color:#515f58;font-size:.94rem}.roster{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:.8rem}.leader{display:flex;align-items:center;gap:.85rem;padding:.85rem;background:#fff;border:1px solid #d7dcd5;border-radius:6px;overflow-wrap:anywhere}.leader img,.initial{width:46px;height:46px;flex:none;border-radius:50%;object-fit:cover}.initial{display:grid;place-items:center;color:#2f554e;background:#dce8e0;font-weight:bold}.leader small{display:block;color:#52665e}.places{columns:3 200px;padding-left:1.3rem}.places li{break-inside:avoid;padding:.2rem .5rem}.intro{max-width:72ch;font-size:1.1rem}.note,footer{color:#52615a}.map{width:100%;height:720px;border:1px solid #cfd6cf;border-radius:6px}footer{padding:2rem 0}.ao-cards{margin-bottom:1.5rem}.card-schedule{display:grid;gap:.35rem}.card-schedule strong{font-weight:500}.prose{white-space:pre-wrap;overflow-wrap:anywhere}.schedule{display:grid;gap:.6rem;margin:1rem 0}.location{margin:1.5rem 0}.arrival{margin:1.5rem 0}.arrival p{margin:.8rem 0}.ao-details.with-site-q{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2rem;align-items:start}.site-qs{display:grid;grid-template-columns:repeat(var(--site-q-columns),220px);gap:1rem;justify-content:end;direction:rtl}.site-q-card{direction:ltr}.site-q-card{aspect-ratio:1;min-height:220px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.7rem;text-align:center;padding:1.25rem;background:white;border:1px solid #cfd6cf;border-top:4px solid #51756b;border-radius:4px;overflow-wrap:anywhere}.site-q-card h3{font-size:1rem;color:#52665e}.site-q-card img,.site-q-card .initial{width:84px;height:84px;object-fit:cover;border-radius:4px}.site-q-card .initial{font-size:2rem}.site-q-card strong{font-size:1.2rem;line-height:1.25}.events{padding-left:1.3rem}.events li{margin:.5rem 0}@media(max-width:900px){.ao-details.with-site-q{grid-template-columns:minmax(0,1fr)}.site-qs{justify-self:end;max-width:100%;width:calc(var(--site-q-columns)*220px + (var(--site-q-columns) - 1)*1rem);grid-template-columns:repeat(var(--site-q-columns),minmax(0,1fr))}}@media(max-width:600px){.site-q-card{min-width:0;width:100%;aspect-ratio:auto;min-height:200px;padding:.85rem}.site-q-card strong{font-size:1.05rem}header .maplink{display:none}h1{max-width:94%}.hero{padding:3rem 0}.hero .art{opacity:.65}.links{gap:.7rem}.section{padding:1.8rem 0}.places{columns:2 135px}}
/* Shared navigation and long-form pages */
.drop .drop-overview{display:flex;justify-content:space-between;align-items:center;gap:1rem;font-size:.9rem;font-weight:750;background:#edf1ed;border-radius:4px;margin-bottom:.5rem}
.drop-regions{border-top:1px solid #cfd6cf;padding-top:.4rem}
.region-card-name{display:flex;gap:1rem;align-items:center;min-width:0}
.region-card-name b{font-size:1.5rem;line-height:1.25;letter-spacing:-.035em}
.region-logo{display:block;flex:none;width:64px;height:64px;object-fit:contain}
.region-about{display:flex;align-items:center;justify-content:space-between;gap:2rem}
.region-about-copy{min-width:0;flex:1}
.region-about .region-logo{width:112px;height:112px;margin-left:auto}
@media(max-width:600px){.region-about{gap:1rem;align-items:flex-start}.region-about .region-logo{width:72px;height:72px}}
[hidden]{display:none!important}
.skip{position:absolute;left:1rem;top:-5rem;background:white;padding:.75rem;z-index:10}
.skip:focus{top:1rem}
header .wrap{flex-wrap:wrap;padding-top:.8rem;padding-bottom:.8rem}
.links{flex-wrap:wrap;font-size:1rem;gap:1.2rem}
.hero-intro{max-width:42rem;font-size:1.15rem;line-height:1.7;margin:1.25rem 0}
.actions{display:flex;gap:1.5rem;align-items:center;flex-wrap:wrap}
.button-text{font-weight:650;color:#fff}
.hero h1{max-width:900px}
.home-intro,.two-up{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2rem}
.home-intro p{margin-bottom:1rem}
.three-up{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:2rem}
.three-up p{margin-top:.75rem}
.home-intro{align-items:start;gap:2.5rem;padding-top:2.5rem;padding-bottom:2.5rem}
.home-intro h2{margin-bottom:1rem}
.home-intro p{max-width:60ch;font-size:1.125rem;line-height:1.65}
.home-intro p:last-child{margin-bottom:0}
.foundations{background:#183638;color:#fff;border-radius:6px;padding:clamp(1.5rem,4vw,3rem);margin:1rem 0 0}
.foundations h2{margin-bottom:2rem}
.foundations .three-up{gap:2rem}
.foundation-icon{width:88px;height:88px;object-fit:contain;display:block;background:#fff;border-radius:8px;padding:12px;margin-bottom:1.25rem}
.foundations h3{color:#ffd39a;font-size:clamp(1.65rem,3vw,2rem);letter-spacing:-.035em}
.foundations article p{margin-top:.85rem;line-height:1.7}
.core-principles{padding-top:3rem;padding-bottom:3rem}
.core-principles h2{text-align:center;margin-bottom:2.25rem}
.principles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.5rem;list-style:none;padding:0;margin:0;text-align:center}
.principles li{padding:.5rem 0}.principle-icon{width:68px;height:68px;object-fit:contain;display:block;margin:0 auto 1.1rem}
.principles h3{font-size:1.1rem;letter-spacing:-.025em;margin-bottom:.45rem}
.principles p{max-width:25ch;line-height:1.5;font-size:1rem;margin:auto}
.credo-section{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:2.5rem;align-items:center}.credo{margin:0 0 1.25rem;font-size:clamp(1.6rem,2.8vw,2.2rem);font-weight:700;line-height:1.3;letter-spacing:-.035em}.credo-section p{line-height:1.7}.credo-section .video{border-radius:6px;background:#142a2d}
#what-is-f3{scroll-margin-top:1.5rem}
.region-chooser{padding:2rem 0;border-bottom:1px solid #d3d9d2}
.region-chooser .head{margin-bottom:1rem}
.region-chooser .head p{margin-top:.4rem;color:#52615a}
.chooser-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(270px,1fr);gap:1.25rem;align-items:start}
.chooser-map-frame{position:relative;min-width:0}
#metro-region-map{height:360px;background:#e8ebe4;border:1px solid #c4d0c7;border-radius:6px;z-index:0}
.map-status{position:absolute;bottom:2rem;left:1rem;right:1rem;padding:.5rem .75rem;background:#fff;color:#202b2b;border-radius:4px;z-index:1;font-size:.9rem;pointer-events:none}
.region-options{display:grid;gap:4px}
.region-option{display:flex;align-items:center;gap:.65rem;text-decoration:none;padding:.5rem .65rem;min-height:44px;border:1px solid transparent;border-radius:4px;font-weight:650}
.region-option:hover{background:#e9eee8}
.region-option[aria-current="true"]{background:#fff;border-color:#667e73;box-shadow:0 1px 3px #142a2d18}
.region-dot{width:12px;height:12px;flex:none;border-radius:50%;background:var(--region-color);border:1px solid #fff;box-shadow:0 0 0 1px var(--region-color)}
.region-option small{margin-left:auto;font-size:.85rem;font-weight:400;white-space:nowrap;color:#52615a}
.region-summary{border-top:1px solid #d3d9d2;margin-top:.6rem;padding:.75rem .65rem 0;min-height:98px}
.region-summary h3{font-size:1.1rem;line-height:1.3}
.region-summary p{font-size:.9rem;margin:.3rem 0;color:#52615a}
.region-summary a{font-weight:650;font-size:.95rem}
.chooser-reset{border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer;font-size:.85rem;padding:.2rem 0;margin-left:.8rem}
.region-marker{display:grid;place-items:center;background:none;border:0}
.region-marker span{display:block;width:13px;height:13px;border:2px solid #fff;border-radius:50%;background:var(--region-color);box-shadow:0 1px 5px #172b2a80}
.region-marker.is-selected span{width:18px;height:18px;border-width:3px;box-shadow:0 0 0 2px var(--region-color),0 2px 6px #172b2a60}
.region-marker:focus-visible{outline:3px solid #172b2a;outline-offset:3px;border-radius:50%}
.chooser-popup{font: .9rem/1.5 'Avenir Next',system-ui,sans-serif}
.chooser-popup strong,.chooser-popup a{display:block;margin:.25rem 0}
@media(max-width:800px){.chooser-layout{grid-template-columns:1fr}.region-options{grid-template-columns:repeat(2,minmax(0,1fr));gap:.35rem}.region-option{font-size:.9rem}.region-option small{display:none}.region-summary{min-height:0}#metro-region-map{height:320px}}
@media(max-width:400px){.region-option{padding:.5rem .35rem;gap:.45rem;font-size:.85rem}}
.section-intro{max-width:70ch;margin-bottom:1.5rem}
.context-links{display:flex;gap:1.5rem;flex-wrap:wrap;padding:1.25rem 0;border-bottom:1px solid #d3d9d2}
.reading{max-width:75ch}
.reading p{margin:.9rem 0 1.3rem}
.reading h2{margin-top:1.5rem}
.reading .kicker+h2{margin-top:0}
.guide{margin:auto}
.guide h2{scroll-margin-top:1rem}
.video{width:100%;aspect-ratio:16/9;border:0;align-self:center}
.signup-form{width:100%;height:1150px;border:0;background:white}
.footer-grid{display:grid!important;grid-template-columns:1.5fr repeat(3,1fr);align-items:start!important;gap:2rem!important}
.footer-grid>div{display:grid;gap:.5rem}
.footer-grid strong{color:#1c3739}
.footer-grid a{width:fit-content}
.filters{display:grid;grid-template-columns:2fr 1fr 1fr;gap:1rem;margin-bottom:1.5rem}
.filters label{display:grid;gap:.4rem;font-weight:650}
input,select{font:inherit;color:inherit;background:white;border:1px solid #a2b4ad;padding:.8rem;border-radius:4px;min-width:0;width:100%}
select{appearance:none;background-image:linear-gradient(45deg,transparent 50%,#324d49 50%),linear-gradient(135deg,#324d49 50%,transparent 50%);background-position:calc(100% - 18px) 50%,calc(100% - 13px) 50%;background-size:5px 5px;background-repeat:no-repeat;padding-right:2rem}
.notice{background:#f6e9ce;padding:1rem;margin-bottom:1rem}
.workout-result .note{font-size:.95rem}.search-button{font:inherit;border:0;cursor:pointer;margin-bottom:1.5rem}#place-attribution{margin-top:1rem}
/* Keep repeated content roles consistent across cards, guides and AO details. */
h3{font-size:1.25rem;line-height:1.3}
.tile>b{font-size:1.5rem;line-height:1.25;letter-spacing:-.035em}
.leader small{font-size:.875rem;line-height:1.4;margin-bottom:.2rem}
.reading h2{font-size:clamp(1.65rem,3vw,2rem);margin-top:1.75rem}
.reading>h2:first-child{margin-top:0}
.ao-details{margin-bottom:1.5rem}
.workout-note{margin-top:1rem}.workout-note h4{font-size:1rem;line-height:1.4;margin:0 0 .35rem}
.workout-note p{margin-top:0}
.card-schedule .schedule-detail{display:block;font-size:.9rem;color:#52615a}
.form-tools{display:flex;justify-content:flex-end;margin-bottom:1rem}
@media(max-width:800px){
 .home-intro,.two-up,.three-up,.credo-section{grid-template-columns:1fr;gap:1.5rem}
 .principles{grid-template-columns:repeat(3,minmax(0,1fr))}
 .footer-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 .filters{grid-template-columns:1fr 1fr}
 .filters label:first-child{grid-column:1/-1}
}
@media(max-width:600px){
 header .wrap{gap:.6rem}
 .links{width:100%;gap:.6rem 1.15rem}
 .links a,.links summary{font-size:.94rem}
 .drop{left:0;right:auto;max-width:90vw}
 .hero h1{max-width:100%;font-size:clamp(2.6rem,10vw,4rem)}
 .hero-intro{font-size:1.05rem}
 .footer-grid{grid-template-columns:1fr}
 .principles{grid-template-columns:repeat(2,minmax(0,1fr));gap:1.5rem}.principles li:last-child{grid-column:1/-1}.home-intro{gap:1.5rem}
}

`;
let brandCache;
function officialBrand() {
 if(brandCache && Date.now()<brandCache.expires) return brandCache.promise;
 const promise=api('org/id/42465?orgType=region').then(data=>https(data.org?.logoUrl)).catch(()=> '');
 brandCache={promise,expires:Date.now()+300000};
 return promise;
}
async function shell(r,inner,mapUrl=map,aoName=null,page={}) {
 const brandLogo=await officialBrand();
 const name=page.title || aoName || r?.label || 'F3 Phoenix';
 const menu=regions.map(x=>`<a href="${pathFor(x)}" ${x===r?'aria-current="page"':''}>${x.label}</a>`).join('');
 const crumb=page.crumb || (aoName?`<a href="${pathFor(r)}">${esc(r.label)}</a>`:r?'<a href="/regions">Regions</a>':'Phoenix metro');
 const actions=page.actions || (r?`<a class="btn" href="#workouts">Find a workout</a>`:'<a class="btn" href="/workouts">Find a workout</a><a class="button-text" href="/start-here">Your first visit</a>');
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <meta name="robots" content="noindex,nofollow"><meta name="description" content="Free outdoor workouts, fellowship and community leadership across five F3 regions in the Phoenix metro.">
 <title>${esc(name)} | F3 Phoenix</title><style>${css}</style>
 <a class="skip" href="#main">Skip to content</a>
 <header><div class="wrap"><a class="brand" href="/">${brandLogo?`<img class="brand-logo" src="${brandLogo}" alt="F3 Phoenix logo">`:""}<span>F3 PHOENIX</span></a><nav class="links" aria-label="Main navigation">
 <a href="/workouts">Find a workout</a><details><summary>Regions</summary><div class="drop"><a class="drop-overview" href="/regions">All regions<span aria-hidden="true">→</span></a><div class="drop-regions">${menu}</div></div></details>
 <a href="/start-here">First visit</a><a href="/connect">Connect</a><a href="/resources">Resources</a>
 </nav></div></header>
 <main id="main"><div class="hero"><div class="art" aria-hidden="true"><i class="sun"></i><i class="ridge back"></i><i class="ridge"></i></div>
 <div class="wrap"><div class="crumb">${crumb}</div><h1>${esc(name)}</h1>${page.intro?`<p class="hero-intro">${esc(page.intro)}</p>`:''}<div class="actions">${actions}</div></div></div>
 <div class="wrap">${inner}</div></main>
 <footer><div class="wrap footer-grid"><div><a class="brand" href="/">F3 PHOENIX</a>
 <a href="mailto:f3phoenixaz@gmail.com">f3phoenixaz@gmail.com</a></div>
 <div><strong>Get connected</strong><a href="/connect/new">New participant form</a><a href="/connect/slack">Request Slack access</a><a href="/visiting">Visiting Phoenix</a></div>
 <div><strong>Regions and resources</strong><a href="/regions">Explore the five regions</a><a href="/community">Fellowship &amp; service</a><a href="/resources/q-101">Lead a workout</a></div>
 <div><strong>Social links</strong><a href="https://www.facebook.com/f3phoenixaz">Facebook</a><a href="https://www.instagram.com/f3phoenixaz">Instagram</a><a href="https://x.com/f3phoenixaz">X</a><a href="https://f3nation.com/">F3 Nation</a></div></div></footer></html>`;
}
function avatar(p) {
 const url = https(p.avatarUrl);
 const initial = esc(p.f3Name?.trim().slice(0,1) || 'F');
 return url ? `<img alt="" loading="lazy" src="${url}">` : `<span class="initial" aria-hidden="true">${initial}</span>`;
}
function team(rows) {
 return rows.map(p=>`<div class="leader">${avatar(p)}<div><small>${esc(p.title)}</small><strong>${esc(p.f3Name)}</strong></div></div>`).join('');
}
async function metroCatalog() {
 const ids=[...new Set(regions.map(r=>r.id))];
 const [markers,upcoming,...groups]=await Promise.all([
  workoutCoordinates().catch(()=>null),
  api('map/location/upcoming-instances').catch(()=>[]),
  ...ids.map(id=>api('map/location/aos-in-region?regionId='+id).catch(()=>null))
 ]);
 const groupsById=new Map(ids.map((id,i)=>[id,groups[i]]));
 return regions.map(region=>{
  const scheduled=scheduledMarkers(region,markers||[],upcoming);
  const aos=(groupsById.get(region.id)?.aos||[]).filter(ao=>belongsToRegion(ao,region))
   .map(ao=>({...ao,pins:scheduled.filter(pin=>pin.events.some(e=>e[5]===ao.name))}))
   .filter(ao=>ao.pins.length).sort((a,b)=>a.name.localeCompare(b.name));
  return {region,aos,available:markers!==null && groupsById.get(region.id)!==null};
 });
}
function cityFromAddress(address) {
 const parts=String(address||'').split(',').map(part=>part.trim());
 const city=/^AZ(?:\s+\d{5})?$/.test(parts.at(-1)||'') ? parts.at(-2) : null;
 return city?city.toLowerCase().replace(/\b[a-z]/g,letter=>letter.toUpperCase()):null;
}
function regionCards(catalog) {
 return `<div class="directory region-directory">${catalog.map(({region,aos,available,logoUrl})=>{
  const cities=[...new Set(aos.flatMap(ao=>ao.pins.map(pin=>cityFromAddress(pin.address))).filter(Boolean))].sort();
  return `<a class="tile" href="${pathFor(region)}"><div class="region-card-name">${regionLogo(logoUrl)}<b>${esc(region.label)}</b></div>
   ${cities.length?`<p>${esc(cities.join(' · '))}</p>`:''}
   <small>${available?aos.length+' scheduled workout groups':'View region details'}</small><span>View region</span></a>`;
 }).join('')}</div>`;
}
function regionChooser(catalog) {
 const data=catalog.map(({region,aos,available})=>{
  const points=new Map();
  for(const ao of aos) {
   for(const pin of ao.pins) {
    if(!Number.isFinite(pin.latitude) || !Number.isFinite(pin.longitude) ||
     Math.abs(pin.latitude)>=85 || Math.abs(pin.longitude)>180 ||
     (pin.latitude===0 && pin.longitude===0)) continue;
    const key=pin.id ?? pin.latitude+','+pin.longitude;
    if(!points.has(key)) points.set(key,{latitude:pin.latitude,longitude:pin.longitude,aos:[]});
    const point=points.get(key);
    if(!point.aos.some(item=>item.url===pathFor(region)+'/aos/'+ao.id)) {
     point.aos.push({name:displayAO(ao.name,region),url:pathFor(region)+'/aos/'+ao.id});
    }
   }
  }
  return {slug:region.slug,label:region.label,url:pathFor(region),color:regionColors[region.slug],
   count:aos.length,available,points:[...points.values()],
   cities:[...new Set(aos.flatMap(ao=>ao.pins.map(pin=>cityFromAddress(pin.address))).filter(Boolean))].sort()};
 });
 const payload=JSON.stringify(data).replace(/</g,'\\u003c');
 return `<section class="region-chooser" id="regions" aria-labelledby="chooser-heading">
 <div class="head"><div><h2 id="chooser-heading">Find your region</h2><p>Select a region or a workout location on the map.</p></div><a href="/workouts">Find a workout</a></div>
 <div class="chooser-layout"><div class="chooser-map-frame"><div id="metro-region-map" role="region" aria-label="Phoenix metro workout locations by region"></div><p class="map-status" id="chooser-map-status">Loading workout map…</p></div>
 <div><nav class="region-options" aria-label="Choose a Phoenix metro region">${data.map(region=>`<a class="region-option" href="${region.url}" data-region="${region.slug}" style="--region-color:${region.color}"><span class="region-dot" aria-hidden="true"></span><span>${esc(region.label)}</span><small>${region.available?region.count+' AOs':'View region'}</small></a>`).join('')}</nav>
 <div class="region-summary"><div role="status" aria-live="polite" aria-atomic="true"><h3 id="chooser-region-name">All five regions</h3><p id="chooser-region-detail">${data.reduce((sum,region)=>sum+region.count,0)} scheduled workout groups across the Phoenix metro.</p></div><a id="chooser-region-link" href="/regions">Explore all regions</a><button id="chooser-reset" class="chooser-reset" type="button" hidden>Show all</button></div></div></div>
 <noscript><p>Choose a region from the links above to see its workouts and leadership.</p></noscript>
 <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" integrity="sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=" crossorigin="anonymous">
 <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
 <script type="application/json" id="region-chooser-data">${payload}</script>
 <script>${regionChooserScript}</script></section>`;
}
const regionChooserScript=String.raw`
(() => {
 const regions = JSON.parse(document.getElementById('region-chooser-data').textContent);
 const options = [...document.querySelectorAll('.region-option')];
 const heading = document.getElementById('chooser-region-name');
 const detail = document.getElementById('chooser-region-detail');
 const link = document.getElementById('chooser-region-link');
 const reset = document.getElementById('chooser-reset');
 const status = document.getElementById('chooser-map-status');
 const markers = [];
 let metroMap;
 let bounds;
 let selectedSlug = null;
 function selectRegion(slug) {
  const selected = regions.find(region => region.slug === slug);
  selectedSlug = selected?.slug || null;
  for (const option of options) {
   if (option.dataset.region === slug) option.setAttribute('aria-current', 'true');
   else option.removeAttribute('aria-current');
  }
  for (const {marker, region} of markers) {
   const active = region.slug === slug;
   marker.setOpacity(!selected || active ? 1 : 0.25);
   marker.setZIndexOffset(active ? 1000 : 0);
   marker.getElement()?.classList.toggle('is-selected', active);
  }
  reset.hidden = !selected;
  if (!selected) {
   heading.textContent = 'All five regions';
   detail.textContent = regions.reduce((sum, region) => sum + region.count, 0) + ' scheduled workout groups across the Phoenix metro.';
   link.textContent = 'Explore all regions';
   link.href = '/regions';
   metroMap?.closePopup();
   if (bounds?.isValid()) metroMap.fitBounds(bounds, {padding: [22, 22], maxZoom: 11, animate: false});
   return;
  }
  heading.textContent = selected.label;
  const count = selected.count + ' scheduled workout group' + (selected.count === 1 ? '' : 's');
  detail.textContent = selected.available
   ? [selected.cities.join(' · '), count].filter(Boolean).join(' — ')
   : 'Workout listings are temporarily unavailable. Open the region for its details.';
  link.textContent = 'View region';
  link.href = selected.url;
 }
 for (const option of options) {
  option.addEventListener('click', event => {
   if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
   event.preventDefault();
   metroMap?.closePopup();
   selectRegion(selectedSlug === option.dataset.region ? null : option.dataset.region);
  });
 }
 reset.addEventListener('click', () => selectRegion(null));
 if (!window.L) {
  status.textContent = 'The map is unavailable. Select a region from the list.';
  return;
 }
 metroMap = L.map('metro-region-map', {scrollWheelZoom: false, zoomSnap: 0.25});
 L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
 }).addTo(metroMap);
 const coordinates = [];
 for (const region of regions) {
  for (const point of region.points) {
   const position = [point.latitude, point.longitude];
   coordinates.push(position);
   const title = point.aos.map(ao => ao.name).join(', ') + ' · ' + region.label;
   const icon = L.divIcon({className: 'region-marker', html: '<span style="--region-color:' + region.color + '"></span>', iconSize: [24, 24], iconAnchor: [12, 12]});
   const marker = L.marker(position, {icon, title, alt: title, keyboard: true}).addTo(metroMap);
   const popup = document.createElement('div');
   popup.className = 'chooser-popup';
   const name = document.createElement('strong');
   name.textContent = region.label;
   popup.append(name);
   for (const ao of point.aos) {
    const anchor = document.createElement('a');
    anchor.href = ao.url;
    anchor.textContent = ao.name + ' · Workout details';
    popup.append(anchor);
   }
   marker.bindPopup(popup).on('click', () => selectRegion(region.slug));
   markers.push({marker, region});
  }
 }
 bounds = L.latLngBounds(coordinates);
 if (!bounds.isValid()) {
  status.textContent = 'Workout locations are temporarily unavailable. Choose a region from the list.';
  document.getElementById('metro-region-map').hidden = true;
  return;
 }
 status.hidden = true;
 selectRegion(null);
 new ResizeObserver(() => {
  metroMap.invalidateSize({pan: false});
  metroMap.fitBounds(bounds, {padding: [22, 22], maxZoom: 11, animate: false});
 }).observe(document.getElementById('metro-region-map'));
})();`;
function regionLogo(url) {
 const src=https(url);
 return src?`<img class="region-logo" src="${src}" alt="" width="64" height="64" loading="lazy">`:'';
}
async function directory(home=false) {
 const catalog=await metroCatalog();
 if(!home) {
  const ids=[...new Set(regions.map(r=>r.id))];
  const logos=new Map(await Promise.all(ids.map(async id=>[id,await api('org/id/'+id+'?orgType=region').then(data=>data.org?.logoUrl).catch(()=>null)])));
  for(const entry of catalog) entry.logoUrl=logos.get(entry.region.id);
 }
 const directory=`<section class="section" id="regions"><div class="head"><div><h2>Choose a region</h2></div><a href="/workouts">Search all metro workouts</a></div>
 <p class="section-intro">Select a region for its workouts and leadership. The cities listed reflect current workout locations.</p>${regionCards(catalog)}</section>`;
 if(!home) return shell(null,directory,map,null,{title:'Regions',intro:'F3 Phoenix includes five regions. You can also search workouts across the metro area.'});
 return shell(null,`
 ${regionChooser(catalog)}
 <section class="section home-intro" id="what-is-f3" aria-labelledby="about-heading">
 <div><h2 id="about-heading">What is F3?</h2>
 <p>F3 is a national network of free, peer-led workouts for men.</p>
 <a href="/start-here">What to expect at your first workout</a></div>
 <div><h2>Our mission</h2><p>To plant, grow, and serve small workout groups for men for the invigoration of male community leadership.</p></div></section>
 <section class="foundations" aria-labelledby="three-fs-heading">
 <h2 id="three-fs-heading">Our 3 Fs</h2>
 <div class="three-up">
 <article><img class="foundation-icon" src="${esc(foundationIcons[0])}" alt="" width="88" height="88" loading="lazy"><h3><a href="/workouts">Fitness</a></h3><p>Open to men of any fitness level. Workouts are peer-led and designed to be challenging, while not leaving anyone behind.</p></article>
 <article><img class="foundation-icon" src="${esc(foundationIcons[1])}" alt="" width="88" height="88" loading="lazy"><h3><a href="/community">Fellowship</a></h3><p>Bonds of genuine friendship formed in the pre-dawn and strengthened through social gatherings, and endurance challenges.</p></article>
 <article><img class="foundation-icon" src="${esc(foundationIcons[2])}" alt="" width="88" height="88" loading="lazy"><h3><a href="/community#faith-and-service">Faith</a></h3><p>We believe we are not the center of the universe and challenge each other to live for something bigger than ourselves.</p></article>
 </div></section>
 <section class="section core-principles" aria-labelledby="principles-heading">
 <h2 id="principles-heading">Our five core principles</h2>
 <ul class="principles">
 <li><img class="principle-icon" src="${https(principleIcons[0])}" alt="" width="68" height="68" loading="lazy"><h3>Free of Charge</h3><p>Never pay to workout, ever.</p></li>
 <li><img class="principle-icon" src="${https(principleIcons[1])}" alt="" width="68" height="68" loading="lazy"><h3>Open to all Men</h3><p>No matter the man, you are welcome here.</p></li>
 <li><img class="principle-icon" src="${https(principleIcons[2])}" alt="" width="68" height="68" loading="lazy"><h3>Held Outdoors</h3><p>Rain or shine, hot or cold, we are out there.</p></li>
 <li><img class="principle-icon" src="${https(principleIcons[3])}" alt="" width="68" height="68" loading="lazy"><h3>Peer Led</h3><p>Leading each other in a rotating fashion.</p></li>
 <li><img class="principle-icon" src="${https(principleIcons[4])}" alt="" width="68" height="68" loading="lazy"><h3>Ends with a COT</h3><p>Always ends with a Circle of Trust.</p></li>
 </ul></section>
 <section class="section credo-section" aria-label="F3 video and credo">
 <iframe class="video" src="https://www.youtube.com/embed/SxP0wch90Pc" title="F3 Nation: There are forces that want you to fail, together we won't let them win." loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
 <div><blockquote class="credo">Leave no man behind, but leave no man where you find him.</blockquote>
 <p>We welcome men of all fitness levels and all physical abilities to our workouts. We have no requirement for membership other than you show up on time to the location and follow what the workout leader has planned. We will not leave any man behind!</p></div></section>
 <section class="section"><div class="two-up"><a class="tile" href="/visiting"><b>Visiting Phoenix?</b><p>Find a local beatdown and connect with the PAX while you’re in town.</p><span>Plan your visit</span></a>
 <a class="tile" href="/resources"><b>PAX resources</b><p>Prepare for your Q, explore the Exicon, and find leadership resources.</p><span>Resources for PAX</span></a></div></section>`,
 map,null,{title:'F3 Phoenix Regions',actions:'<a class="btn" href="/workouts">Find a workout</a><a class="button-text" href="#what-is-f3">What is F3?</a>'});
}
// F3 Nation publishes map pins and their region lookup as separate datasets.
let markerCache;
function workoutCoordinates() {
 if (markerCache && Date.now()<markerCache.expires) return markerCache.promise;
 const promise=Promise.all([
  api('map/location/events-and-locations'),
  api('map/location/location-id-to-region-name-lookup')
 ]).then(([pins,{lookup}])=>pins.map(([id,ao,,latitude,longitude,address,events])=>({
  id, address, events, region:lookup[id], latitude, longitude, aos:[ao,...events.map(e=>e[5])]
 }))).catch(error=>{markerCache=null;throw error;});
 markerCache={promise,expires:Date.now()+300000};
 return promise;
}
function regionalMapURL(groups,markers,regionName) {
 const names=new Set(groups?.map(g=>g.name));
 const points=markers.filter(p=>p.region===regionName && p.aos.some(name=>names.has(name)) &&
  Number.isFinite(p.latitude) && Math.abs(p.latitude)<85 &&
  Number.isFinite(p.longitude) && Math.abs(p.longitude)<=180 && (p.latitude!==0 || p.longitude!==0));
 if (!points.length) return null;
 const lat=points.map(p=>p.latitude), lon=points.map(p=>p.longitude);
 const south=Math.min(...lat), north=Math.max(...lat), west=Math.min(...lon), east=Math.max(...lon);
 const center=(south+north)/2;
 // Fit all pins inside the mobile-width embed, leaving space near each edge.
 const span=Math.max(east-west,(north-south)/Math.cos(center*Math.PI/180),0.001);
 const zoom=Math.max(1,Math.min(15,Math.floor(Math.log2(280*360/(256*span)))));
 const url=new URL(map);
 url.search=new URLSearchParams({lat:center.toFixed(6),lng:((west+east)/2).toFixed(6),zoom});
 return url.href;
}
const weekdays=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
function phoenixToday() {
 return new Date().toLocaleDateString('en-CA',{timeZone:'America/Phoenix'});
}
function eventTime(date,time) {
 const digits=String(time||'2359').replace(':','').slice(0,4);
 return new Date(date+'T'+digits.slice(0,2)+':'+digits.slice(2,4)+':00-07:00');
}
function hasFutureOccurrence(event) {
 const [, ,day,time,,, ,start,end]=event;
 const today=phoenixToday();
 if(!day) return Boolean(start && eventTime(end||start,time)>new Date());
 if(!weekdays.includes(day) || !time || (end && end<today)) return false;
 const earliest=start && start>today?start:today;
 const date=new Date(earliest+'T12:00:00-07:00');
 const offset=(weekdays.indexOf(day)-date.getUTCDay()+7)%7;
 date.setUTCDate(date.getUTCDate()+offset);
 let next=date.toISOString().slice(0,10);
 if(eventTime(next,time)<=new Date()) {
  date.setUTCDate(date.getUTCDate()+7);
  next=date.toISOString().slice(0,10);
 }
 return !end || next<=end;
}
function scheduledMarkers(region,markers,upcoming) {
 const sourceName=region.tag?'Phoenix':region.label;
 const result=markers.filter(m=>m.region===sourceName).map(m=>({...m,events:m.events.filter(hasFutureOccurrence)}));
 for(const instance of Array.isArray(upcoming)?upcoming:[]) {
  if(instance.seriesException==='closed' || !instance.startDate ||
   eventTime(instance.startDate,instance.endTime||instance.startTime)<=new Date() ||
   !/^(az|arizona)$/i.test(instance.locationState||'') || !instance.aoName) continue;
  const event=[instance.id,instance.name,null,instance.startTime,instance.eventTypes,instance.aoName,instance.aoLogo,instance.startDate,null];
  let marker=result.find(m=>m.id===instance.locationId);
  if(!marker) {
   marker={id:instance.locationId,region:sourceName,latitude:instance.lat,longitude:instance.lon,address:instance.fullAddress,events:[],aos:[]};
   result.push(marker);
  }
  marker.events.push(event);
  marker.aos=[...new Set([...marker.aos,instance.aoName])];
 }
 return result.filter(m=>m.events.length).map(m=>({...m,aos:[...new Set(m.events.map(e=>e[5]))]}));
}
async function regionPage(r) {
 const [orgData,chart,groups,upcoming,coordinates] = await Promise.all([...['org/id/'+r.id+'?orgType=region','org-chart/'+r.id,'map/location/aos-in-region?regionId='+r.id,'map/location/upcoming-instances'].map(path=>api(path).catch(()=>null)),workoutCoordinates().catch(()=>[])]);
 const org=orgData?.org;
 const rows=chart?.positions;
 const scheduled=scheduledMarkers(r,coordinates,upcoming);
 const groupList=groups?.aos?.filter(a=>belongsToRegion(a,r) && scheduled.some(m=>m.events.some(e=>e[5]===a.name)));
 const listedAOs=groupList?.slice().sort((a,b)=>a.name.localeCompare(b.name));
 const active=groupList;
 const mapUrl=regionalMapURL(active,scheduled,r.tag?'Phoenix':r.label);
 const names=new Set(groupList?.map(a=>a.name));
 const now=new Date().toLocaleDateString('en-CA',{timeZone:'America/Phoenix'});
 const events=Array.isArray(upcoming)?upcoming.filter(e=>e.seriesId===null && e.startDate>=now && names.has(e.aoName) && /^(az|arizona)$/i.test(e.locationState||'')).sort((a,b)=>(a.startDate+(a.startTime||'')).localeCompare(b.startDate+(b.startTime||''))).slice(0,5):[];
 const leaders=rows?roles(rows,r):[];
 const email=chart?.email || org?.email;
 return shell(r,`
 <div class="context-links"><a href="/workouts">Search all metro workouts</a><a href="/start-here">New to F3?</a><a href="/connect/slack">Connect on Slack</a></div>
 ${org?.description || https(org?.logoUrl) ? `<section class="section region-about"><div class="region-about-copy"><div class="kicker">${r.tag?'About F3 '+esc(org.name):'About the region'}</div>${org?.description?`<p class="intro">${esc(org.description)}</p>`:''}</div>${regionLogo(org?.logoUrl)}</section>`:''}
 <section class="section"><div class="head"><h2>Shared leadership team</h2>${email && /^[^\s@?]+@[^\s@?]+$/.test(email)?`<a href="mailto:${esc(email)}">Email ${esc(chart?.name||org?.name||'the region')}</a>`:''}</div>
 ${leaders.length?`<div class="roster">${team(leaders)}</div>`:`<p class="note">${rows?'No leadership assignments listed.':'Leadership is temporarily unavailable. Reload to try again.'}</p>`}</section>
 <section id="workouts" class="section"><div class="head"><h2>Find a workout</h2><a href="${esc(mapUrl||map)}">${mapUrl?'Open full map':'Open national map'}</a></div>
 ${listedAOs?.length?`<div class="directory ao-cards">${listedAOs.map(a=>`<a class="tile" href="${pathFor(r)}/aos/${a.id}"><b>${esc(displayAO(a.name,r))}</b><div class="card-schedule">${scheduleForLocation({events:scheduled.flatMap(p=>p.events)},a,displayAO(a.name,r),true)}</div><span>View AO</span></a>`).join('')}</div>`:!groups?'<p>Workout groups are temporarily unavailable. Use the map for locations and times.</p>':''}
 ${mapUrl?`<iframe class="map" title="${esc(r.label)} workout map" src="${esc(mapUrl)}" loading="lazy"></iframe>`:'<p class="note">Regional map locations are temporarily unavailable.</p>'}</section>
 ${events.length?`<section class="section"><h2>Upcoming events</h2><ul class="events">${events.map(e=>`<li><strong>${esc(e.name)}</strong> · ${esc(e.startDate)} ${esc(e.startTime?.slice(0,5))} · ${esc(e.aoName)}</li>`).join('')}</ul></section>`:''}
 `,mapUrl||map);
}
function belongsToRegion(ao,region) {
 return !/^(?:1st F|2nd F|3rd F|CSAUP)$/i.test(ao.name.trim()) &&
  (!region.aoIds || region.aoIds.includes(ao.id)) &&
  (!region.tag || ao.name.toLowerCase().endsWith('('+region.tag.toLowerCase()+')'));
}
function displayAO(name,r) {
 return r.tag?name.replace(/\s*\((?:Central|North|West)\)$/i,''):name;
}
function timeLabel(value) {
 if (!value) return '';
 const digits=value.replace(':','').slice(0,4);
 const hour=Number(digits.slice(0,2)), minute=digits.slice(2,4);
 return (hour%12||12)+':'+minute+' '+(hour<12?'AM':'PM');
}
function uniqueNotes(values) {
 const seen=new Set();
 return values.filter(value=>{
  if(typeof value!=='string' || !value.trim()) return false;
  const key=value.trim().replace(/\s+/g,' ').toLowerCase();
  if(seen.has(key)) return false;
  seen.add(key);
  return true;
 });
}
function locationAddress(location,fallback='') {
 if(!location) return fallback;
 const city=String(location.locationCity||'').trim();
 const state=String(location.locationState||'').trim();
 const zip=String(location.locationZip||'').trim();
 const parts=String(location.locationAddress||'').split(',').map(p=>p.trim()).filter(Boolean);
 // Some records already contain the full address in the street field.
 while(parts.length>1 && [city.toLowerCase(),state.toLowerCase(),[state,zip].filter(Boolean).join(' ').toLowerCase(),zip].includes(parts.at(-1).toLowerCase())) parts.pop();
 return [...parts,location.locationAddress2,city,[state,zip].filter(Boolean).join(' ')].filter(Boolean).join(', ') || fallback;
}
function linkedNote(value) {
 // Escape everything, then link only published HTTPS URLs; never render API HTML.
 return String(value).split(/(https:\/\/[^\s<>"']+)/g).map((part,i)=>{
  if(i%2===0) return esc(part);
  const url=part.replace(/[),.!?;:]+$/,'');
  return https(url)?`<a href="${https(url)}">${esc(url)}</a>${esc(part.slice(url.length))}`:esc(part);
 }).join('');
}
function arrivalNotes(values,pins,locations,group) {
 const normalize=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,'');
 const addresses=pins.flatMap((pin,i)=>[pin.address,locationAddress(locations[i]),locations[i]?.fullAddress]).filter(Boolean).map(normalize);
 const scheduleLines=locations.flatMap(l=>(l?.events||[]).filter(e=>e.aoName===group.name && e.endTime).map(e=>{
  const start=e.startTime?.replace(':',''),end=e.endTime.replace(':','');
  const minutes=Number(end.slice(0,2))*60+Number(end.slice(2,4))-Number(start?.slice(0,2))*60-Number(start?.slice(2,4));
  return [e.dayOfWeek+' '+timeLabel(e.startTime)+' - '+timeLabel(e.endTime),e.dayOfWeek+' '+timeLabel(e.startTime)+' - '+timeLabel(e.endTime)+' ('+minutes+'min)'].map(normalize);
 })).flat();
 const seen=new Set();
 return uniqueNotes(values).map(value=>{
  const lines=value.split(/\r?\n/);
  const duplicate=lines.map(line=>{
   const key=normalize(line);
   return addresses.includes(key) || scheduleLines.includes(key);
  });
  return lines.filter((line,i)=>{
   if(duplicate[i]) return false;
   if(/^(where|when)\s*:?$/i.test(line.trim())) {
    const next=lines.findIndex((value,j)=>j>i && value.trim());
    if(next>=0 && duplicate[next]) return false;
   }
   const key=normalize(line);
   if(!key) return true;
   if(seen.has(key)) return false;
   seen.add(key);return true;
  }).join('\n').trim();
 }).filter(Boolean);
}
function scheduleForLocation(pin,group,aoName,compact=false,details=[]) {
 const days=['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
 const grouped=new Map();
 for(const event of pin.events) {
  if(event[5]!==group.name) continue;
  const [,name,day,time,types]=event;
  if(!days.includes(day) && !event[7]) continue;
  const extraName=name.toLowerCase().startsWith(aoName.toLowerCase())?name.slice(aoName.length).replace(/^[\s:–—-]+/,'').trim():name;
  const typeNames=(types||[]).map(t=>t.name).filter(t=>!extraName.toLowerCase().includes(t.toLowerCase()));
  const qualifier=/\b(first|second|third|fourth|last|monthly|every other|\d+(?:st|nd|rd|th))\b/i.test(extraName)?extraName:'';
  const label=compact?qualifier:[extraName,...new Set(typeNames)].filter(Boolean).join(' · ');
  const endTime=compact?null:details.find(e=>e.id===event[0] && e.aoName===group.name)?.endTime;
  const date=day?null:event[7];
  const key=JSON.stringify([time,endTime,label,date]);
  if(!grouped.has(key)) grouped.set(key,{time,endTime,label,date,days:new Set()});
  if(day) grouped.get(key).days.add(day);
 }
 return [...grouped.values()]
  .sort((a,b)=>Math.min(...[...a.days].map(d=>days.indexOf(d)))-Math.min(...[...b.days].map(d=>days.indexOf(d)))||String(a.time).localeCompare(String(b.time)))
  .map(w=>`<p><strong>${w.date?esc(new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'America/Phoenix'}).format(new Date(w.date+'T12:00:00-07:00'))):[...w.days].sort((a,b)=>days.indexOf(a)-days.indexOf(b)).map(d=>esc(d[0].toUpperCase()+d.slice(1))).join(' &amp; ')} ${esc(timeLabel(w.time))}${w.endTime?'–'+esc(timeLabel(w.endTime)):''}</strong>${w.label?(compact?'<span class="schedule-detail">'+esc(w.label)+'</span>':' · '+esc(w.label)):''}</p>`).join('');
}
async function aoPage(r,id) {
 const groups=await api('map/location/aos-in-region?regionId='+r.id);
 const group=groups.aos.find(a=>a.id===id && belongsToRegion(a,r));
 if(!group) return null;
 const [orgData,chart,rawMarkers,upcoming]=await Promise.all([
  api('org/id/'+id+'?orgType=ao').catch(()=>null),
  api('org-chart/'+id).catch(()=>null),
  workoutCoordinates().catch(()=>[]),
  api('map/location/upcoming-instances').catch(()=>[])
 ]);
 const markers=scheduledMarkers(r,rawMarkers,upcoming);
 const name=displayAO(group.name,r);
 const sourceName=r.tag?'Phoenix':r.label;
 const pins=markers.filter(m=>m.region===sourceName && m.aos.includes(group.name));
 if(!pins.length) return null;
 const locationData=await Promise.all(pins.map(m=>publicLocation(m.id)));
 const mapUrl=regionalMapURL([group],markers,sourceName);
 const leadership=[...new Map((chart?.positions||[]).filter(p=>/ao.?q|site.?q|site.?leader/i.test(p.title)).map(p=>[p.positionId+':'+p.userId,p])).values()];
 // Descriptions may be repeated verbatim on the AO, location and workouts.
 const notes=arrivalNotes([orgData?.org?.description,...locationData.map(l=>l?.description||l?.locationDescription)],pins,locationData,group);
 const activeEvents=new Set(pins.flatMap(pin=>pin.events.filter(e=>e[5]===group.name).map(e=>e[0])));
 const eventNotes=[...new Map(locationData.flatMap(l=>(l?.events||[]).filter(e=>activeEvents.has(e.id) && e.aoName===group.name && e.description)).map(e=>[e.id,e])).values()]
  .map(e=>({...e,notes:arrivalNotes([e.description],pins,locationData,group).filter(note=>!notes.some(common=>common.replace(/\s+/g,' ').trim().toLowerCase()===note.replace(/\s+/g,' ').trim().toLowerCase()))}))
  .filter(e=>e.notes.length);
 const locationBlocks=pins.map((pin,i)=>{
  const l=locationData[i];
  const address=locationAddress(l,pin.address);
  const title=l?.locationName;
  const schedule=scheduleForLocation(pin,group,name,false,l?.events||[]);
  const directions='https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(pin.latitude+','+pin.longitude);
  return `<div class="location">${title?`<h3>${esc(title)}</h3>`:''}
   <div class="schedule">${schedule}</div>
   ${address?`<p>${esc(address)}</p>`:''}
   <a href="${esc(directions)}">Get directions</a></div>`;
 }).join('');
 return shell(r,`
 <div class="context-links"><a href="${pathFor(r)}">All ${esc(r.label)} workouts</a><a href="/start-here">Your first workout</a></div>
 <section class="section" id="workouts"><div class="ao-details ${leadership.length?'with-site-q':''}"><div><div class="head"><h2>When and where</h2></div>
 ${locationBlocks||'<p>Check the F3 Nation map for current workout locations and times.</p>'}
 ${notes.length||eventNotes.length?`<div class="arrival"><h3>Before you arrive</h3>${notes.map(n=>`<p class="prose">${linkedNote(n)}</p>`).join('')}${eventNotes.map(e=>`<div class="workout-note">${activeEvents.size>1?`<h4>${esc(e.dayOfWeek?e.dayOfWeek[0].toUpperCase()+e.dayOfWeek.slice(1):e.startDate)} ${esc(timeLabel(e.startTime))}</h4>`:''}${e.notes.map(n=>`<p class="prose">${linkedNote(n)}</p>`).join('')}</div>`).join('')}</div>`:''}
 </div>${leadership.length?`<aside class="site-qs" aria-label="Site Q" style="--site-q-columns:${Math.min(leadership.length,2)}">${leadership.map(p=>`<div class="site-q-card"><h3>${esc(p.title)}</h3>${avatar(p)}<strong>${esc(p.f3Name)}</strong></div>`).join('')}</aside>`:''}</div>
 ${mapUrl?`<iframe class="map" title="${esc(name)} workout map" src="${esc(mapUrl)}" loading="lazy"></iframe>`:''}</section>
 `,mapUrl||map,name);
}

const locationCache=new Map();
function publicLocation(id) {
 if(id==null) return Promise.resolve(null);
 const cached=locationCache.get(id);
 if(cached && Date.now()<cached.expires) return cached.promise;
 const promise=api('map/location/location-workout?locationId='+encodeURIComponent(id))
  .then(data=>data.location).catch(()=>{locationCache.delete(id);return null;});
 locationCache.set(id,{promise,expires:Date.now()+300000});
 return promise;
}
const placeCache=new Map();
async function searchPlace(query) {
 const key=query.trim().toLowerCase();
 if(key.length<3 || key.length>120) return Response.json({place:null},{status:400});
 const cached=placeCache.get(key);
 if(cached && Date.now()<cached.expires) return Response.json(await cached.promise);
 const promise=(async()=>{
  const url=new URL('https://photon.komoot.io/api/');
  url.search=new URLSearchParams({q:query,limit:'5',lang:'en',lat:'33.45',lon:'-112.05',bbox:'-113.5,32.8,-110.8,34.2'});
  const response=await fetch(url,{headers:{Accept:'application/json'},signal:AbortSignal.timeout(8000)});
  if(!response.ok) throw new Error('Place search unavailable');
  const data=await response.json();
  const terms=key.replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(Boolean);
  const feature=data.features?.find(feature=>{
   const [lon,lat]=feature.geometry?.coordinates||[];
   const text=Object.values(feature.properties||{}).filter(x=>typeof x==='string').join(' ').toLowerCase();
   return lon>=-113.5 && lon<=-110.8 && lat>=32.8 && lat<=34.2 && terms.every(term=>text.includes(term));
  });
  if(!feature) return {place:null};
  const [longitude,latitude]=feature.geometry.coordinates;
  const p=feature.properties;
  const label=[p.name||p.street,p.city||p.town||p.district,p.state].filter(Boolean);
  return {place:{longitude,latitude,label:[...new Set(label)].join(', ')}};
 })();
 if(placeCache.size>=200) placeCache.delete(placeCache.keys().next().value);
 placeCache.set(key,{promise,expires:Date.now()+86400000});
 try{return Response.json(await promise,{headers:{'Cache-Control':'public, max-age=3600'}});}
 catch{placeCache.delete(key);return Response.json({error:'Place search is temporarily unavailable.'},{status:503});}
}
async function workoutFinder() {
 const catalog=await metroCatalog();
 const allAOs=catalog.flatMap(entry=>entry.aos);
 const pins=catalog.flatMap(entry=>entry.aos.flatMap(ao=>ao.pins));
 const locations=new Map(await Promise.all([...new Set(pins.map(pin=>pin.id))].map(async id=>[id,await publicLocation(id)])));
 const metroMap=regionalMapURL(allAOs,pins.map(pin=>({...pin,region:'Phoenix metro'})),'Phoenix metro');
 const cards=catalog.flatMap(({region,aos})=>aos.map(ao=>{
  const addresses=[...new Set(ao.pins.map(pin=>locationAddress(locations.get(pin.id),pin.address)).filter(Boolean))];
  const details=ao.pins.map(pin=>locations.get(pin.id)).filter(Boolean);
  const locationNames=[...new Set(details.map(location=>location.locationName||location.name).filter(Boolean))];
  const events=ao.pins.flatMap(pin=>pin.events.filter(e=>e[5]===ao.name));
  const days=[...new Set(events.map(e=>e[2] || weekdays[new Date(e[7]+'T12:00:00-07:00').getUTCDay()]).filter(Boolean))];
  const search=[ao.name,region.label,...addresses,...locationNames,...details.flatMap(location=>[
   location.locationDescription,location.description,location.locationCity,
   ...((location.events||[]).filter(event=>event.aoName===ao.name).map(event=>event.description))
  ])].filter(Boolean).join(' ').replace(/<[^>]*>/g,' ').toLowerCase();
  const coordinates=ao.pins.filter(pin=>Number.isFinite(pin.latitude)&&Number.isFinite(pin.longitude)).map(pin=>[pin.latitude,pin.longitude]);
  return `<a class="tile workout-result" href="${pathFor(region)}/aos/${ao.id}" data-search="${esc(search)}" data-region="${region.slug}" data-days="${days.join(' ')}" data-coordinates="${esc(JSON.stringify(coordinates))}">
  <small>${esc(region.label)}</small><b>${esc(displayAO(ao.name,region))}</b>
  ${locationNames.map(name=>`<p>${esc(name)}</p>`).join('')}
  <div class="card-schedule">${scheduleForLocation({events},ao,displayAO(ao.name,region),true)}</div>
  ${addresses.map(address=>`<p class="note">${esc(address)}</p>`).join('')}<small class="distance" hidden></small><span>Workout details &amp; directions</span></a>`;
 }));
 const filters=`<form id="workout-filters" role="search" aria-label="Find a workout"><div class="filters">
 <label>City, neighborhood, park, or AO<input id="workout-search" type="search" placeholder="Try Coronado Ranch or Gilbert Regional" autocomplete="off"></label>
 <label>Region<select id="region-filter"><option value="">All five regions</option>${regions.map(r=>`<option value="${r.slug}">${r.label}</option>`).join('')}</select></label>
 <label>Day<select id="day-filter"><option value="">Any day</option>${['monday','tuesday','wednesday','thursday','friday','saturday','sunday'].map(d=>`<option value="${d}">${d[0].toUpperCase()+d.slice(1)}</option>`).join('')}</select></label></div>
 <button class="btn search-button" type="submit">Search</button></form>`;
 const finderScript=`<script>
 const search=document.getElementById('workout-search');
 const region=document.getElementById('region-filter');
 const day=document.getElementById('day-filter');
 const cards=[...document.querySelectorAll('.workout-result')];
 const results=document.getElementById('workout-results');
 const count=document.getElementById('result-count');
 const empty=document.getElementById('no-results');
 const attribution=document.getElementById('place-attribution');
 let timer,controller,version=0;
 function allowed(card){return (!region.value||card.dataset.region===region.value)&&(!day.value||card.dataset.days.split(' ').includes(day.value));}
 function distance(a,b){
  const rad=x=>x*Math.PI/180;
  const dlat=rad(a[0]-b[0]),dlon=rad(a[1]-b[1]);
  const h=Math.sin(dlat/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(dlon/2)**2;
  return 3958.8*2*Math.asin(Math.sqrt(Math.min(1,h)));
 }
 async function nearby(query,token){
  controller=new AbortController();
  try {
   const response=await fetch('/search-place?q='+encodeURIComponent(query),{signal:controller.signal});
   if(!response.ok) throw new Error('Place search unavailable');
   const {place}=await response.json();
   if(token!==version) return;
   if(!place){count.textContent='No matching place found';empty.textContent='Try a nearby city, park, street address, or AO name.';empty.hidden=false;return;}
   const nearest=cards.filter(allowed).map(card=>({card,miles:Math.min(...JSON.parse(card.dataset.coordinates).map(point=>distance(point,[place.latitude,place.longitude])))}))
    .filter(item=>item.miles<=15).sort((a,b)=>a.miles-b.miles).slice(0,5);
   for(const {card,miles} of nearest){
    card.hidden=false;
    const label=card.querySelector('.distance');label.hidden=false;label.textContent=miles.toFixed(1)+' miles away (straight-line)';
    results.append(card);
   }
   count.textContent=nearest.length+' nearby workout group'+(nearest.length===1?'':'s')+' · '+place.label;
   attribution.hidden=false;
   empty.textContent='No workouts within 15 miles match your region and day filters. Try all regions or another day.';
   empty.hidden=nearest.length>0;
  }catch(error){if(token===version && error.name!=='AbortError'){count.textContent='Place search is temporarily unavailable';empty.textContent='Try an AO name or park name, or use the workout map below.';empty.hidden=false;}}
 }
 function updateResults(immediate=false){
  clearTimeout(timer);controller?.abort();const token=++version;
  const query=search.value.trim(),terms=query.toLowerCase().split(/\\s+/).filter(Boolean);
  const direct=cards.filter(card=>terms.every(term=>card.dataset.search.includes(term)));
  let visible=0;
  for(const card of cards){card.querySelector('.distance').hidden=true;card.hidden=!(direct.includes(card)&&allowed(card));results.append(card);if(!card.hidden)visible++;}
  attribution.hidden=true;empty.hidden=visible>0;
  count.textContent=visible+' workout group'+(visible===1?'':'s');
  empty.textContent='No workouts match those region and day filters. Try all regions or another day.';
  if(query.length>=3 && !direct.length){count.textContent='Looking for nearby workouts…';empty.hidden=true;timer=setTimeout(()=>nearby(query,token),immediate?0:900);}
 }
 for(const input of [search,region,day]) input.addEventListener('input',()=>updateResults());
 document.getElementById('workout-filters').addEventListener('submit',event=>{event.preventDefault();updateResults(true);});
 updateResults();
 </script>`;
 return shell(null,`<section class="section" id="finder">${filters}
 <div class="head"><p id="result-count" role="status">${cards.length} workout groups</p><a href="/start-here">What to expect at your first workout</a></div>
 ${catalog.some(entry=>!entry.available)?'<p class="notice">Some workout listings are temporarily unavailable. Use the F3 Nation map or check with the regional leaders.</p>':''}
 <div class="directory" id="workout-results">${cards.join('')}</div><p id="no-results" hidden></p>
 <p id="place-attribution" class="note" hidden>Nearby results: up to five groups within 15 miles. Place search by <a href="https://photon.komoot.io/">Photon</a> · © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>.</p></section>
 ${metroMap?`<section class="section"><div class="head"><h2>Across the Phoenix metro</h2><a href="${esc(metroMap)}">Open full map</a></div>
 <iframe class="map" src="${esc(metroMap)}" title="Phoenix metro F3 workout map" loading="lazy"></iframe></section>`:''}${finderScript}`,
 metroMap||map,null,{title:'Find a workout',intro:'Search by city, neighborhood, park, or AO. Use the region and day filters to narrow the results.',actions:'<a class="btn" href="#finder">Search workouts</a><a class="button-text" href="/regions">Explore regions</a>'});
}

const fngForm='https://docs.google.com/forms/d/e/1FAIpQLScamW8aCbebODd-V8r0KTZ_-GemYrf7MzUE7rFglv4hh31M7A/viewform';
const slackForm='https://docs.google.com/forms/d/e/1FAIpQLSefNJV5y8fknq0meh_S0cjrLRzEmMCiBNLfiACG2M_E7dROuA/viewform';

function fontPreview() {
 const fonts=[
  {name:'Saira Stencil One',description:'Heavy, clean stencil lettering with broad shapes.',weight:400},
  {name:'Black Ops One',description:'Bold, compact lettering with a strong military feel.',weight:400},
  {name:'Allerta Stencil',description:'Lighter, more open lettering with understated stencil cuts.',weight:400},
  {name:'Stardos Stencil',description:'A traditional stencil with slab serifs.',weight:700}
 ];
 return shell(null,`<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Allerta+Stencil&amp;family=Black+Ops+One&amp;family=Saira+Stencil+One&amp;family=Stardos+Stencil:wght@700&amp;display=swap">
 <style>
 .font-controls{display:grid;gap:.5rem;max-width:42rem;margin-bottom:2rem}.font-controls label{font-weight:650}
 .font-specimen{margin-bottom:2rem;border:1px solid #cfd6cf;border-radius:6px;overflow:hidden;background:white}
 .font-specimen header{position:static;background:white;color:#202b2b;border:0;padding:1.25rem 1.5rem}
 .font-specimen h2{font-size:1.5rem;letter-spacing:-.025em}.font-specimen header p{margin-top:.4rem}
 .font-sample{padding:clamp(1.25rem,4vw,2.5rem);background:#183638;color:white}
 .font-sample-title,.font-sample-heading{font-family:var(--sample-font),'Avenir Next',system-ui,sans-serif;font-weight:var(--sample-weight,400);letter-spacing:0;overflow-wrap:anywhere}
 .font-sample-title{font-size:clamp(2rem,5.5vw,4.5rem);line-height:1.15;margin-bottom:1.5rem}
 .font-sample-heading{font-size:clamp(1.35rem,3vw,2rem);line-height:1.25;color:#ffd39a;margin-bottom:.75rem}
 .font-specimen footer{padding:.8rem 1.5rem;font-size:.9rem;display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem}
 </style>
 <section class="section"><div class="font-controls"><label for="font-sample-input">Try your own heading</label><input id="font-sample-input" value="F3 Phoenix Regions" maxlength="100"><p class="note">Each option shows the same heading, an uppercase section heading, and our regular body text.</p></div>
 ${fonts.map(font=>`<article class="font-specimen" data-font="${font.name}" data-weight="${font.weight}" style="--sample-font:'${font.name}';--sample-weight:${font.weight}"><header><h2>${font.name}</h2><p>${font.description}</p></header><div class="font-sample"><p class="font-sample-title">F3 Phoenix Regions</p><p class="font-sample-heading">OUR FIVE CORE PRINCIPLES</p><p>F3 is a national network of free, peer-led workouts for men.</p></div><footer><span class="font-status" role="status">Loading font…</span><a href="https://fonts.google.com/specimen/${font.name.replace(/ /g,'+')}">View font details</a></footer></article>`).join('')}
 <a href="/#what-is-f3">Return to the homepage</a></section>
 <script>
 document.getElementById('font-sample-input').addEventListener('input',event=>{
  for(const title of document.querySelectorAll('.font-sample-title')) title.textContent=event.target.value||'F3 Phoenix Regions';
 });
 for(const specimen of document.querySelectorAll('.font-specimen')) {
  const status=specimen.querySelector('.font-status');
  document.fonts.load(specimen.dataset.weight+' 48px "'+specimen.dataset.font+'"').then(fonts=>{
   status.textContent=fonts.length?'Font loaded':'Font unavailable — fallback shown';
  }).catch(()=>{status.textContent='Font unavailable — fallback shown';});
 }
 </script>`,map,null,{title:'Stencil font comparison',intro:'Compare four stencil fonts in the Phoenix color palette.',actions:'<a class="btn" href="#font-sample-input">Compare fonts</a><a class="button-text" href="/">Back to the homepage</a>'});
}

const pages={
 '/start-here':{
  title:'Start here',
  intro:'What to bring and what to expect at your first F3 workout.',
  actions:'<a class="btn" href="/workouts">Choose a workout</a><a class="button-text" href="#expect">What to expect</a>',
  body:`<section class="section" id="expect"><div class="two-up"><div class="reading"><h2>Before your first workout</h2>
  <p>Find a workout that fits your location and schedule. Each AO page includes the meeting point, directions, and any instructions shared by the group.</p>
  <p>Wear weather-appropriate workout clothes and good shoes. Bring water. Gloves can help with exercises on rough surfaces. Arrive a few minutes early and introduce yourself as a first-timer.</p>
  <p>Questions before you come? <a href="/regions">Choose a region</a> and contact its leaders, or <a href="mailto:f3phoenixaz@gmail.com">email F3 Phoenix</a>.</p>
  <p><a href="https://f3nation.com/disclaimer-notice">Read the F3 disclaimer</a></p></div>
  <div class="reading"><h2>During the workout</h2>
  <p>A fellow participant leads the workout. Exercises change from day to day. Modify movements and repetitions as needed, and let the leader know if you need help.</p>
  <p>You may hear “FNG,” meaning Friendly New Guy. At the end, the group gathers for a Circle of Trust and gives you an F3 nickname.</p>
  <p>Stick around for coffee or conversation afterward if you can. We call it coffeeteria.</p></div></div></section>
  <section class="section"><div class="head"><h2>After your first visit</h2></div><div class="two-up">
  <a class="tile" href="/connect/new"><b>Get connected</b><p>Complete the new participant form after your first workout so the PAX can help you join Slack.</p><span>New participant form</span></a>
  <a class="tile" href="/workouts"><b>Find another workout</b><p>Return to the same group or explore another AO. Bring a friend along.</p><span>Find your next workout</span></a></div></section>
  <section class="section"><div class="two-up"><div class="reading"><h2>What F3 stands for</h2><p>F3 stands for Fitness, Fellowship, Faith.</p>
  <p>Every workout is free, open to all men, outdoors, peer led, and ends with a Circle of Trust.</p><p><a href="https://codex.f3nation.com/lexicon">Look up the F3 lingo</a></p></div>
  <iframe class="video" src="https://www.youtube.com/embed/SxP0wch90Pc" title="An introduction to F3 Nation" loading="lazy" allowfullscreen></iframe></div></section>`
 },
 '/connect':{
  title:'Connect',
  intro:'Forms and contact information for new participants and existing F3 members.',
  actions:'<a class="btn" href="/regions">Find your region</a>',
  body:`<section class="section"><div class="two-up"><a class="tile" href="/connect/new"><b>Just completed your first workout?</b><p>Use the new participant form to share your F3 name and get connected on Slack.</p><span>New participant form</span></a>
  <a class="tile" href="/connect/slack"><b>Already part of F3?</b><p>Request Slack access if you’re visiting, moving here, or getting connected with the Phoenix PAX.</p><span>Request Slack access</span></a></div></section>
  <section class="section reading"><h2>Before your first workout</h2><p>You can start by choosing a beatdown and showing up. The <a href="/start-here">first-visit guide</a> explains what to bring and what happens when you arrive.</p>
  <h2>Regional contacts</h2><p>Each <a href="/regions">regional page</a> lists its leadership team and public email contact. For a general question, email <a href="mailto:f3phoenixaz@gmail.com">f3phoenixaz@gmail.com</a>.</p></section>`
 },
 '/visiting':{
  title:'Downrange in Phoenix',
  intro:'Information for F3 members visiting the Phoenix area.',
  actions:'<a class="btn" href="/workouts">Find a local workout</a><a class="button-text" href="/connect/slack">Request Slack access</a>',
  body:`<section class="section"><div class="two-up"><div class="reading"><h2>Find a workout near your stay</h2><p>The metro spans five F3 regions. Search workouts by the city, neighborhood, or address near your stay. Each result shows the region and leads to the AO’s meeting details.</p>
  <p>Check the current schedule and instructions before heading out. Reach out to the regional leaders if you need help confirming a workout.</p></div>
  <div class="reading"><h2>Want to Q while you’re here?</h2><p>Open the AO page to see its Site Q. Contact the regional leaders or request Slack access to connect and arrange your visit.</p><p><a href="/regions">Meet the regional leaders</a></p></div></div></section>`
 },
 '/community':{
  title:'Fellowship and service',
  intro:'',
  actions:'<a class="btn" href="/regions">Connect with your region</a>',
  body:`<section class="section"><div class="two-up"><div class="reading"><h2>Fellowship</h2><p>Stay for coffeeteria after a workout. Join the PAX for a meal, a sporting event, or time with family. Local leaders and Slack are the places to find out what’s happening.</p>
  <p>Some groups hold workouts where children can join their dads. Check the AO instructions and confirm the plan with its leader.</p></div>
  <div class="reading"><h2 id="faith-and-service">Faith and service</h2><p>F3 challenges men to serve and lead in their communities. Connect with your region’s third F leader to learn about local opportunities.</p>
  <p>Phoenix PAX have participated in runs and rucks supporting the Travis Manion Foundation, which works with veterans and families of fallen heroes to develop character in future generations.</p>
  <p><a href="https://www.travismanion.org/">Travis Manion Foundation</a></p><p><a href="https://f3nation.com/q-source">Explore QSource</a></p></div></div></section>`
 },
 '/resources':{
  title:'PAX resources',
  intro:'Workout preparation, F3 terminology, and leadership resources.',
  actions:'<a class="btn" href="/resources/q-101">Prepare for your Q</a>',
  body:`<section class="section"><div class="directory">
  <a class="tile" href="/resources/q-101"><b>Q-101</b><p>Plan and lead a beatdown, from the opening disclaimer to the backblast.</p><span>Read the guide</span></a>
  <a class="tile" href="https://codex.f3nation.com/exicon"><b>Exicon</b><p>Browse F3 exercises and ideas for your workout.</p><span>Open the Exicon</span></a>
  <a class="tile" href="https://codex.f3nation.com/lexicon"><b>Lexicon</b><p>Find the meaning behind F3’s words and expressions.</p><span>Open the Lexicon</span></a>
  <a class="tile" href="https://f3nation.com/q-source"><b>QSource</b><p>Explore F3’s framework for leadership.</p><span>Open QSource</span></a>
  <a class="tile" href="/community"><b>Fellowship &amp; service</b><p>Connect with the community beyond the workout.</p><span>Fellowship and service</span></a>
  <a class="tile" href="/visiting"><b>Visiting PAX</b><p>Get connected while you’re downrange in Phoenix.</p><span>Plan your visit</span></a></div></section>
  <section class="section reading"><h2>First time?</h2><p>Start with the <a href="/start-here">first-visit guide</a> and read the <a href="https://f3nation.com/disclaimer-notice">F3 disclaimer</a>. If you’re still hesitating, F3 Nation has <a href="https://f3nation.com/top-five-eh-excuses/">a few thoughts on common excuses</a>.</p>
  <p><a href="https://map.f3nation.com/">F3 Nation map</a> · <a href="https://f3near.me/nearby">F3 Near Me</a></p></section>`
 },
 '/resources/q-101':{
  title:'Q-101',
  intro:'Guidance for leading an F3 workout.',
  actions:'<a class="btn" href="/workouts">Find your AO</a><a class="button-text" href="https://codex.f3nation.com/exicon">Open the Exicon</a>',
  body:`<nav class="context-links" aria-label="Q-101 sections"><a href="#plan">Plan</a><a href="#safety">Safety</a><a href="#lead">Lead</a><a href="#cadence">Cadence</a><a href="#cot">COT</a><a href="#backblast">Backblast</a></nav>
  <article class="reading guide">
  <section class="section" id="plan"><h2>Planning your workout</h2><p>Write your plan down. Consider the men attending, their abilities, and how you’ll keep the group together. Review your first Q with someone who has led before.</p>
  <p>Choose exercises you can demonstrate and perform. Plan more than you expect to use, and be ready to change the plan. Use short movements and regrouping when the PAX need to stay together.</p>
  <p>Wear a watch or arrange for someone to keep time. Begin and end on schedule.</p></section>
  <section class="section" id="safety"><h2>Safety preparation</h2><p>Arrive early and check the AO. Know the address and how emergency vehicles could reach the group. Carry a phone or confirm someone else has one.</p>
  <p>Take a head count before starting and check throughout the workout. Identify anyone with medical training and any available AED. Keep an eye out for fatigue, confusion, or anyone being left behind.</p>
  <p>Begin with the disclaimer. Explain that you’re not a professional, participants exercise at their own risk, and everyone should know their limits and modify as needed. <a href="https://f3nation.com/disclaimer-notice">F3 disclaimer</a></p></section>
  <section class="section" id="lead"><h2>Leading the workout</h2><p>Welcome everyone, especially first-timers. Give a one-minute warning before starting. Explain and demonstrate the exercises, use a clear command voice, and encourage the men.</p>
  <p>Assign a point man and sweeper when needed. Start together, finish together, and adapt the workout to keep everyone involved.</p></section>
  <section class="section" id="cadence"><h2>Calling exercises and counting cadence</h2><ol><li>“The next exercise is…”</li><li>“Starting position… move.”</li><li>“In cadence,” or explain the movement cue.</li><li>“Ready… exercise.”</li></ol>
  <p>For a four-count cadence, the Q counts “1, 2, 3,” and the PAX call the repetition number on the fourth count. Change your inflection on the final repetition and call “Recover” to finish.</p>
  <p>You can also call an exercise “OYO” (on your own), “On my up,” or “On my down.” Make the cue clear before beginning.</p></section>
  <section class="section" id="cot"><h2>Circle of Trust</h2><p>Lead the count-o-rama and name-o-rama. Each man shares his name, age, and F3 nickname. Welcome first-timers and help them receive an F3 name.</p>
  <p>Record the attendance you’ll need for the backblast. Help each new participant find the <a href="/connect/new">new participant form</a> and connect with the group.</p></section>
  <section class="section" id="backblast"><h2>Posting the backblast</h2><p>Post in the AO’s Slack channel while the workout is fresh, ideally within 24 hours. Type <code>/backblast</code> to open the F3 Nation app’s form.</p>
  <p>Keep your first Q straightforward. Reach out to the Site Q or regional first F leader for feedback and support.</p></section>
  </article>`
 }
};

function formPage(kind) {
 const isNew=kind==='new';
 const form=isNew?fngForm:slackForm;
 return shell(null,`<section class="section"><div class="form-tools"><a href="${form}" target="_blank" rel="noopener">Open form in a new tab</a></div>
 <iframe class="signup-form" title="${isNew?'F3 Phoenix new participant form':'F3 Phoenix Slack access form'}" src="${form}?embedded=true" loading="lazy"></iframe></section>`,
 map,null,{title:isNew?'New participant form':'Slack access request',intro:isNew?'Complete this after your first workout, once you have your F3 name.':'Already an F3 member? Request access for your visit or move to the Phoenix area.',actions:'<a class="button-text" href="/connect">All connection options</a>'});
}

const redirects={
 '/home':'/',
 '/locations':'/workouts',
 '/pax/fng-info-form':'/connect/new',
 '/pax/slack':'/connect/slack',
 '/pax/downrange-in-phoenix':'/visiting',
 '/pax/time-to-q':'/resources/q-101',
 '/pax/leadership':'/regions',
 '/fellowship/in-community':'/community',
 '/faith/for-community':'/community'
};
export default {async fetch(request) {
 const requestURL=new URL(request.url);
 if(requestURL.pathname==='/search-place') return searchPlace(requestURL.searchParams.get('q')||'');
 const path=requestURL.pathname.replace(/\/$/,'')||'/';
 if(redirects[path]) return Response.redirect(new URL(redirects[path],request.url).href,302);
 let html;
 const region=regions.find(r=>pathFor(r)===path);
 const match=/^\/regions\/([a-z-]+)\/aos\/(\d+)$/.exec(path);
 const aoRegion=match && regions.find(r=>r.slug===match[1]);
 if(path==='/') html=await directory(true);
 else if(path==='/regions') html=await directory();
 else if(path==='/workouts') html=await workoutFinder();
 else if(path==='/font-preview') html=await fontPreview();
 else if(pages[path]) html=await shell(null,pages[path].body,map,null,pages[path]);
 else if(path==='/connect/new' || path==='/connect/slack') html=await formPage(path.split('/').at(-1));
 else if(region) html=await regionPage(region);
 else if(aoRegion) html=await aoPage(aoRegion,Number(match[2]));
 if(!html) return new Response(await shell(null,'<section class="section"><p>This page could not be found. <a href="/workouts">Find a workout</a> or <a href="/regions">choose a region</a>.</p></section>',map,null,{title:'Page not found'}),{status:404,headers:{'Content-Type':'text/html; charset=utf-8'}});
 return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'private, max-age=60','X-Robots-Tag':'noindex, nofollow'}});
}};
