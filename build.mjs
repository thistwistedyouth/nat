// Builds the pure-HTML site into /public from the fragments in /pages.
// Run:  node build.mjs      Preview:  node serve.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(root, 'public');

const SITE = 'https://nataliewindsor.uk'; // change here if the domain changes
const EMAIL = 'nat@nataliewindsor.uk';
const PHONE = '07494 179438';
const PHONE_HREF = 'tel:+447494179438';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const NAV = [
  ['/', 'Home', 'home'],
  ['/music/', 'Music', 'music'],
  ['/healing/', 'Healing', 'healing'],
  ['/contact/', 'Contact', 'contact'],
];
const SUBNAV = {
  music: [
    ['/music/singing-lessons/', 'Singing Lessons'],
    ['/music/biography/', 'Artist Biography'],
    ['/music/recordings/', 'Recordings'],
    ['/music/events/', 'Events'],
    ['/music/resources/', 'Singing Resources'],
  ],
};

const LESSON_BODY = `Hello Natalie,

I would like to ask about singing lessons.

My name:
Who the lessons are for (me / my child, and age):
Singing experience so far:
What I would like to work on:
In person at Bolehill or online:
Days and times that suit me:

Thank you`;

function mailto(subject, body) {
  let href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;
  if (body) href += `&body=${encodeURIComponent(body)}`;
  return esc(href);
}

const sizesFile = path.join(root, 'image-sizes.json');
const SIZES = fs.existsSync(sizesFile) ? JSON.parse(fs.readFileSync(sizesFile, 'utf8')) : {};

const missing = new Set();
function findImage(base) {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
    if (fs.existsSync(path.join(out, 'images', `${base}.${ext}`))) return `/images/${base}.${ext}`;
  }
  missing.add(base);
  return null;
}

function embed({ src, title, link, linkText, kind, height, source }) {
  return `<div class="embed embed-${kind}" data-src="${esc(src)}" data-title="${esc(title)}"${height ? ` data-height="${height}"` : ''}>
  <p class="embed-title">${esc(title)}</p>
  <p class="embed-actions"><button type="button" class="button embed-play">Play here</button> <a href="${esc(link)}" rel="noopener">${esc(linkText)}</a></p>
  <p class="embed-note">Nothing plays by itself. Pressing play loads the player from ${source}.</p>
</div>`;
}

function expand(html) {
  return html.replace(/\{\{(\w+):?([^}]*)\}\}/g, (_, name, argStr) => {
    const a = argStr.split('|').map((s) => s.trim());
    switch (name) {
      case 'email':
        return `<a href="mailto:${EMAIL}">${EMAIL}</a>`;
      case 'phone':
        return `<a href="${PHONE_HREF}">${PHONE}</a>`;
      case 'reach': // phone first, email second
        return `<p class="reach"><a class="button" href="${PHONE_HREF}">Call or text ${PHONE}</a> <a class="button quiet" href="${mailto(a[0], a[1] === 'lessons' ? LESSON_BODY : '')}">Or send an email</a></p>`;
      case 'enquire':
        return `<a class="button quiet" href="${mailto(a[0], a[2] === 'lessons' ? LESSON_BODY : '')}">${esc(a[1])}</a>`;
      case 'img': {
        const src = findImage(a[0]);
        if (!src) return '';
        const wh = SIZES[a[0]] ? ` width="${SIZES[a[0]][0]}" height="${SIZES[a[0]][1]}"` : '';
        return `<figure class="figure ${a[3] || ''}"><img src="${src}" alt="${esc(a[1])}"${wh} loading="lazy">${a[2] ? `<figcaption>${esc(a[2])}</figcaption>` : ''}</figure>`;
      }
      case 'yt':
        return embed({
          src: `https://www.youtube-nocookie.com/embed/${a[0]}?autoplay=1`,
          title: a[1], link: `https://www.youtube.com/watch?v=${a[0]}`, linkText: 'Watch on YouTube',
          kind: 'video', source: 'YouTube',
        });
      case 'sc':
        return embed({
          src: `https://w.soundcloud.com/player/?url=https%3A//api.soundcloud.com/playlists/soundcloud%253Aplaylists%253A${a[0]}&color=%237a2e3a&auto_play=true&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`,
          title: a[1], link: a[2], linkText: 'Listen on SoundCloud',
          kind: 'audio', height: 300, source: 'SoundCloud',
        });
      case 'bc':
        return embed({
          src: `https://bandcamp.com/EmbeddedPlayer/album=${a[0]}/size=large/bgcol=ffffff/linkcol=7a2e3a/tracklist=false/artwork=small/transparent=true/`,
          title: a[1], link: a[2], linkText: 'Listen or buy on Bandcamp',
          kind: 'audio', height: 120, source: 'Bandcamp',
        });
      default:
        throw new Error(`Unknown token {{${name}}}`);
    }
  });
}

const business = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': `${SITE}/#studio`,
  name: 'Natalie Windsor – Singing Lessons',
  description: 'Singing lessons, voice teaching and spiritual counselling with Natalie Windsor in Bolehill, Wirksworth, Derbyshire, and online.',
  url: `${SITE}/`,
  email: EMAIL,
  telephone: '+447494179438',
  priceRange: '£16–£35',
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Wirksworth',
    addressRegion: 'Derbyshire',
    addressCountry: 'GB',
  },
  areaServed: ['Wirksworth', 'Bolehill', 'Cromford', 'Matlock', 'Belper', 'Ashbourne', 'Derbyshire'],
  founder: {
    '@type': 'Person',
    name: 'Natalie Windsor',
    jobTitle: 'Singer and voice teacher',
    sameAs: ['https://soundcloud.com/nataliewindsor', 'https://nataliewindsor.bandcamp.com/'],
  },
};

function layout(meta, body) {
  const url = `${SITE}/${meta.path}`;
  const here = `/${meta.path}`;
  const nav = NAV.map(([href, label, key]) =>
    `<li><a href="${href}"${key === meta.section ? ' aria-current="page"' : ''}>${label}</a></li>`).join('');
  const sub = SUBNAV[meta.section];
  const subnav = sub
    ? `<nav class="subnav" aria-label="${meta.section === 'music' ? 'Music' : 'Section'} pages"><ul>${sub.map(([href, label]) =>
        `<li><a href="${href}"${href === here ? ' aria-current="page"' : ''}>${label}</a></li>`).join('')}</ul></nav>`
    : '';
  const og = findImage('nat-hero');
  const ld = meta.schema ? `\n<script type="application/ld+json">${JSON.stringify(business)}</script>` : '';
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.desc)}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Natalie Windsor">
<meta property="og:title" content="${esc(meta.title)}">
<meta property="og:description" content="${esc(meta.desc)}">
<meta property="og:url" content="${url}">${og ? `\n<meta property="og:image" content="${SITE}${og}">` : ''}
<link rel="stylesheet" href="/css/style.css">${ld}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <a class="brand" href="/">Natalie Windsor</a>
  <p class="strap">Singer · Voice Teacher · Spiritual Healer</p>
  <nav class="mainnav" aria-label="Main"><ul>${nav}</ul></nav>
  ${subnav}
</header>
<main id="main">
${body}
</main>
<footer class="site-footer">
  <p class="ornament" aria-hidden="true">❦</p>
  <p><strong>Natalie Windsor</strong><br>Bolehill, Wirksworth, Derbyshire · Online appointments available</p>
  <p>Call or text <a href="${PHONE_HREF}">${PHONE}</a> · <a href="mailto:${EMAIL}">${EMAIL}</a></p>
  <p><a href="https://soundcloud.com/nataliewindsor" rel="noopener">SoundCloud</a> · <a href="https://nataliewindsor.bandcamp.com/" rel="noopener">Bandcamp</a></p>
  <p class="small">© ${new Date().getFullYear()} Natalie Windsor</p>
</footer>
<script src="/js/embeds.js" defer></script>
</body>
</html>
`;
}

const pagesDir = path.join(root, 'pages');
const urls = [];
for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith('.html')).sort()) {
  const raw = fs.readFileSync(path.join(pagesDir, file), 'utf8');
  const m = raw.match(/^<!--([\s\S]*?)-->/);
  if (!m) throw new Error(`${file}: missing meta comment`);
  const meta = JSON.parse(m[1]);
  const body = expand(raw.slice(m[0].length).trim());
  const dest = path.join(out, meta.path, 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, layout(meta, body));
  urls.push(`${SITE}/${meta.path}`);
}

fs.writeFileSync(path.join(out, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

console.log(`Built ${urls.length} pages.`);
if (missing.size) console.log(`Photos not found yet in public/images (slots left empty): ${[...missing].join(', ')}`);
