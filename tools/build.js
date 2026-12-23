// يبني index.html وصفحات المعارض من tools/data.js:  node tools/build.js
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const{SERVICES,PROJECTS:P,PHONE,CELLS}=require('./data.js');
const R=path.join(__dirname,'..'),V=53,SITE='https://loopx-web.github.io/';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const wa=t=>`https://wa.me/${PHONE}?text=${encodeURIComponent(t)}`;
const secs=id=>Math.round(+execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',path.join(R,'media',id+'.mp4')]));
const time=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;
const LOGO=`<svg viewBox="0 0 120 64" fill="none" aria-hidden="true"><path d="M60 34C44 10 12 8 12 34s32 24 48 0 48-26 48 0-32 24-48 0Z" stroke="#4fb0ff" stroke-width="14"/><circle cx="106" cy="8" r="7" fill="#ffc62e"/></svg><span>Loop<b>X</b></span>`;
const ICON=`data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='26' fill='%23061640'/%3E%3Cpath d='M60 62C46 40 16 40 16 62s30 22 44 0 44-22 44 0-30 22-44 0Z' fill='none' stroke='%234fb0ff' stroke-width='13'/%3E%3Ccircle cx='98' cy='34' r='8' fill='%23ffc62e'/%3E%3C/svg%3E`;

const head=({b,lite,title,desc,url,og,extra=''})=>`<!DOCTYPE html>
<html lang="ar" dir="rtl"${lite?' class="lite"':''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="theme-color" content="#030a26">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website"><meta property="og:locale" content="ar_PS"><meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}media/${og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${ICON}">
<link rel="preload" href="${b}fonts/zain-long.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${b}fonts/plex-arabic-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${b}css/site.css?v=${V}">
${extra}</head>`;
const bar=(b,on)=>`<header id="bar">
  <a class="logo" href="${b||'./'}" aria-label="LoopX، الصفحة الرئيسية">${LOGO}</a>
  <nav aria-label="القائمة">${on?'':'<a href="#about">من نحن</a>'}${SERVICES.map(s=>`<a href="${b}${s.slug}/"${s===on?' aria-current="page"':''}>${s.short}</a>`).join('')}</nav>
  ${on?`<a class="back" href="../">كل الخدمات</a>`:`<a class="go" href="${wa('مرحبا LoopX، بدي أبدأ مشروع')}" target="_blank" rel="noopener">ابدأ مشروعك</a>`}
</header>`;
const cards=(b,list,h)=>`<ul class="cards n${list.length}">${list.map(s=>`<li><a href="${b}${s.slug}/"><span><${h}>${s.name}</${h}><i lang="en" dir="ltr">${s.en}</i></span><img src="${b}media/t/${s.cover}.webp" alt="" width="560" height="${s.cat==='d'?700:996}" decoding="async"></a></li>`).join('')}</ul>`;
const foot=b=>`<footer><span>© 2026 LoopX</span><a href="https://wa.me/${PHONE}" target="_blank" rel="noopener">واتساب <bdi dir="ltr">+970 592 681 544</bdi></a><a href="https://www.instagram.com/loopx.web/" target="_blank" rel="noopener">إنستغرام <bdi dir="ltr">@loopx.web</bdi></a></footer>`;

/* ---------- الرئيسية ---------- */
const old={};SERVICES.forEach(s=>s.works.forEach(([id,p])=>{old[p]??=`${s.slug}/#${id}`}));
const link=id=>{const s=SERVICES.find(s=>s.works.some(w=>w[0]===id));return`${s.slug}/#${id}`};
const OFFERS=['عروض نهاية سنة 2026 بلّشت','ودّع 2026 بإعلان ما بينتسى','ابدأ 2027 بهوية أقوى','عروض على الفيديوهات والتصاميم والمواقع','اكبس هون واسألنا عن عرضك'];
const home=`${head({b:'',title:'LoopX | إبداع بلا حدود. تأثير يصنع الفرق.',desc:'LoopX وكالة إبداعية رقمية: فيديوهات بالذكاء الاصطناعي، موشن جرافيك، تصاميم سوشيال ميديا، ومواقع إلكترونية. اختر الخدمة وشاهد أعمالنا.',url:SITE,og:'og.jpg',
extra:`<script>/* الروابط القديمة #/work/... */{const m=location.hash.match(/^#\\/work\\/(\\w+)/),o=${JSON.stringify(old)};if(m&&o[m[1]])location.replace(o[m[1]])}</script>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfessionalService","name":"LoopX","url":"${SITE}","image":"${SITE}media/og.jpg","telephone":"+${PHONE}","sameAs":["https://www.instagram.com/loopx.web/"],"description":"وكالة إبداعية رقمية: فيديوهات بالذكاء الاصطناعي، موشن جرافيك، تصاميم سوشيال ميديا، ومواقع إلكترونية."}</script>
`})}
<body class="home">
<a class="skip" href="#services">انتقل إلى الخدمات</a>
${bar('')}
<main>
<section id="top">
  <div class="stage"><canvas id="loop" aria-hidden="true" data-links="${esc(JSON.stringify(CELLS.map(link)))}"></canvas><img class="flat" data-src="media/loop-still.webp" alt="" hidden></div>
  <div class="head"><h1><span>إبداع بلا حدود.</span> <span>تأثير يصنع الفرق.</span></h1><p>نحوّل الأفكار إلى تجارب رقمية تلفت الأنظار، وتمنح علامتك التجارية حضوراً مختلفاً.</p></div>
  <nav id="services" aria-label="اختر الخدمة وشاهد أعمالها">${cards('',SERVICES,'h2')}</nav>
</section>
<a id="offers" href="${wa('مرحبا LoopX، بدي أعرف عروض نهاية سنة 2026')}" target="_blank" rel="noopener" aria-label="عروض نهاية سنة 2026، اسألنا عنها على واتساب">${`<ul aria-hidden="true">${OFFERS.map(t=>`<li>${t}</li>`).join('').repeat(2)}</ul>`.repeat(2)}</a>
<section id="about"><div><h2>من نحن</h2><p>LoopX وكالة إبداعية رقمية. نكتب الفكرة، ونخرجها، ونحرّكها، ونبني لها موقعاً. فريق واحد يرافق مشروعك من أول محادثة حتى النشر.</p></div>
<div><h2>رؤيتنا</h2><p>أن يكون لكل مشروع، مهما كان حجمه، حضور رقمي بمستوى العلامات الكبيرة. الإعلان الجيد لا يقاطع الناس، بل يجعلهم يتوقّفون بإرادتهم.</p></div></section>
<section id="what"><h2>خدماتنا</h2><ul>${SERVICES.map(s=>`<li><a href="${s.slug}/"><h3>${s.name}</h3><p>${s.about}</p><span>شاهد الأعمال</span></a></li>`).join('')}</ul></section>
<section id="start"><h2>مشروعك القادم يستحق أن يكون مختلفاً.</h2><a class="btn" href="${wa('مرحبا LoopX، بدي أبدأ مشروع')}" target="_blank" rel="noopener">احكي معنا على واتساب</a></section>
</main>
${foot('')}
<script type="module" src="js/glass.js?v=${V}"></script><script type="module" src="js/home.js?v=${V}"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(R,'index.html'),home);

/* ---------- المعارض ---------- */
/* عرض النسخة الوسط: 840 أو أصغر إذا الأصل أصغر */
const mid=id=>{const b=fs.readFileSync(path.join(R,'media',id+'.jpg'));for(let i=2;i<b.length;){const m=b[i+1],n=b.readUInt16BE(i+2);if(m>=0xc0&&m<=0xc2)return Math.min(840,b.readUInt16BE(i+7));i+=2+n}return 840};
const film=s=>s.cat==='v'||s.cat==='m';
const item=(s,[id,p],i)=>{const q=P[p],ask=`مرحبا LoopX، عجبني عمل "${q.name}" وبدي ${s.want} مشابه`.replace('سوشيال ميديا مشابه','سوشيال ميديا مشابهة');
  const src=film(s)?`../media/${id}.mp4`:`../media/${id}.jpg`,w=film(s)?720:1080,h=film(s)?1280:1350;
  const sizes=s.cat==='d'?`(max-width:820px) ${i%9?'50vw':'100vw'}, ${i%9?'24vw':'48vw'}`:s.cat==='m'?'(max-width:820px) 60vw, 380px':`(max-width:820px) ${i%3?'50vw':'100vw'}, 24vw`;
  return`<li><a class="item" id="${id}" href="${src}" data-kind="${film(s)?'v':'i'}" data-name="${esc(q.name)}" data-sub="${esc(q.kind)}" data-ask="${esc(wa(ask))}"${film(s)?'':` aria-label="تصميم ${esc(q.name)}، ${esc(q.kind)}، كبّر"`}><span class="pic"><img src="../media/t/${id}.webp" srcset="../media/t/${id}.webp 560w, ../media/t/${id}-m2.webp ${film(s)?720:mid(id)}w" sizes="${sizes}" width="${w}" height="${h}" alt="" ${i<4?'':'loading="lazy" '}decoding="async"></span>${film(s)?`<span class="cap"><b>${esc(q.name)}</b><span>${esc(q.kind)}</span><i>${time(secs(id))}</i></span>`:''}</a></li>`};
const site=(s,[id,p])=>{const q=P[p],w=`../media/w/${q.site}`;return`<article class="site" id="${id}"><div class="mock"><div class="laptop"><div class="scr"><img src="${w}.webp" width="1100" height="3972" alt="متجر ${esc(q.name)} على الكمبيوتر" decoding="async"></div><i></i></div><div class="phone"><div class="scr"><img src="${w}-m.webp" width="440" height="4738" alt="متجر ${esc(q.name)} على الجوال" decoding="async"></div></div></div>
  <div class="about"><h2>${esc(q.name)}</h2><p>${esc(q.kind)}</p><a class="btn" href="${q.url}" target="_blank" rel="noopener">زيارة الموقع</a><a class="btn line" href="${wa(`مرحبا LoopX، عجبني موقع "${q.name}" وبدي موقع مشابه`)}" target="_blank" rel="noopener">اطلب خدمة مشابهة</a></div></article>`};
for(const s of SERVICES){const n=s.works.length,ask=wa(`مرحبا LoopX، بدي ${s.want}`),url=`${SITE}${s.slug}/`;
const page=`${head({b:'../',lite:!film(s),title:`${s.name} | LoopX`,desc:`${s.name} من LoopX: ${s.line} شاهد الأعمال واطلب خدمة مشابهة على واتساب.`,url,og:`og-${s.slug}.jpg`})}
<body class="gal ${s.cat}">
<a class="skip" href="#works">انتقل إلى الأعمال</a>
${bar('../',s)}
<main>
<div class="title"><h1>${s.name}</h1><p>${s.line}</p></div>
${s.cat==='s'?`<div id="works">${s.works.map(w=>site(s,w)).join('\n')}</div>`:`<ul id="works" class="grid">\n${s.works.map((w,i)=>item(s,w,i)).join('\n')}\n</ul>`}
<section id="start"><h2>عجبك المستوى؟ خلّينا نعمل لمشروعك مثله.</h2><a class="btn" href="${ask}" target="_blank" rel="noopener">اطلب خدمة مشابهة</a></section>
<nav class="other" aria-label="خدمات أخرى"><h2>خدمات أخرى</h2>${cards('../',SERVICES.filter(x=>x!==s),'h3')}<a class="all" href="../">العودة إلى جميع الخدمات</a></nav>
</main>
${foot('../')}
<div id="dock"><a class="btn" href="${ask}" target="_blank" rel="noopener">اطلب خدمة مشابهة</a></div>
<script type="module" src="../js/glass.js?v=${V}"></script><script type="module" src="../js/gallery.js?v=${V}"></script>
</body>
</html>
`;
fs.mkdirSync(path.join(R,s.slug),{recursive:true});fs.writeFileSync(path.join(R,s.slug,'index.html'),page)}
fs.writeFileSync(path.join(R,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['',...SERVICES.map(s=>s.slug+'/')].map(u=>`<url><loc>${SITE}${u}</loc></url>`).join('')}</urlset>\n`);
console.log('ok');
