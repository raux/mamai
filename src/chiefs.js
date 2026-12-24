/* ------------------------------------------------------------------
   CHIEF portraits. One comic face, many hats. Every chief is a gentle
   caricature of the "big man": loud, proud, a little ridiculous, and
   always the hero of his own story. 48 x 48, drawn on a coloured tile.
------------------------------------------------------------------- */
const INK = '#1b1210';
const SKINS = {
  a: ['#9a6340', '#7a4a2e'], b: ['#b27a4f', '#92603b'], c: ['#7a4a30', '#5d3622'],
  d: ['#c08a5c', '#a06f48'], e: ['#80513a', '#613b28'],
};
const fan = (cols, len, rx, spread, cy = 16) => cols.map((col, i) => {
  const a = cols.length === 1 ? 0 : -spread + i * (2 * spread / (cols.length - 1));
  return `<ellipse cx="24" cy="${cy - len}" rx="${rx}" ry="${len}" transform="rotate(${a.toFixed(1)} 24 ${cy})" fill="${col}"/>`;
}).join('');
const band = col => `<path d="M11.500 16c3.500-4 21.500-4 25 0v3c-3.500-3.200-21.500-3.200-25 0z" fill="${col}"/><g fill="#f7f0e3"><circle cx="17" cy="16.800" r=".9"/><circle cx="24" cy="16.100" r=".9"/><circle cx="31" cy="16.800" r=".9"/></g>`;

const EYES = {
  dot: () => `<path d="M14.9 25.2 Q18.8 20.7 22.6 25 Q22.2 30.3 19 30.5 Q15.8 30.3 14.9 25.2Z M25.4 25 Q29.2 20.7 33.1 25.2 Q32.2 30.3 29 30.5 Q25.8 30.3 25.4 25Z" fill="#fff9ee"/><ellipse cx="19" cy="26" rx="2.1" ry="2.8" fill="#543122"/><ellipse cx="29" cy="26" rx="2.1" ry="2.8" fill="#543122"/><circle cx="19" cy="26.2" r="1.25" fill="${INK}"/><circle cx="29" cy="26.2" r="1.25" fill="${INK}"/><g fill="#fff"><circle cx="18.3" cy="24.8" r=".8"/><circle cx="28.3" cy="24.8" r=".8"/><circle cx="19.8" cy="27.4" r=".35"/><circle cx="29.8" cy="27.4" r=".35"/></g><path d="M14.8 25.2Q18.8 21 22.7 25 M25.3 25Q29.2 21 33.2 25.2" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`,
  side: () => `<path d="M14.9 25.2Q18.8 21 22.6 25Q22.2 30.2 19 30.3Q15.7 30.1 14.9 25.2ZM25.4 25Q29.2 21 33.1 25.2Q32.2 30.1 29 30.3Q25.8 30.2 25.4 25Z" fill="#fff9ee"/><ellipse cx="17.9" cy="26.1" rx="1.9" ry="2.7" fill="#543122"/><ellipse cx="27.9" cy="26.1" rx="1.9" ry="2.7" fill="#543122"/><circle cx="17.9" cy="26.2" r="1.2" fill="${INK}"/><circle cx="27.9" cy="26.2" r="1.2" fill="${INK}"/><g fill="#fff"><circle cx="17.2" cy="24.9" r=".75"/><circle cx="27.2" cy="24.9" r=".75"/></g><path d="M14.8 25.2Q18.8 21 22.7 25 M25.3 25Q29.2 21 33.2 25.2" fill="none" stroke="${INK}" stroke-width="1.1" stroke-linecap="round"/>`,
  happy: () => `<path d="M15.2 27.1 Q18.8 22.2 22.5 27.1 M25.5 27.1 Q29.2 22.2 32.8 27.1" fill="none" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/><path d="M16.3 28.3q2.3 1 4.6 0 M27.1 28.3q2.3 1 4.6 0" fill="none" stroke="#fff4dd" stroke-opacity=".65" stroke-width=".65" stroke-linecap="round"/>`,
  squint: () => `<path d="M15.500 26.500h7M25.500 26.500h7" stroke="${INK}" stroke-width="2.200" stroke-linecap="round"/><circle cx="19" cy="26.800" r="1" fill="${INK}"/><circle cx="29" cy="26.800" r="1" fill="${INK}"/>`,
  jitter: () => `<ellipse cx="19" cy="26" rx="3.700" ry="4.200" fill="#fff9ee"/><ellipse cx="29" cy="26" rx="3.700" ry="4.200" fill="#fff9ee"/><ellipse cx="19" cy="26" rx="1.7" ry="2.3" fill="#543122"/><ellipse cx="29" cy="26" rx="1.7" ry="2.3" fill="#543122"/><circle cx="19" cy="26" r=".9" fill="${INK}"/><circle cx="29" cy="26" r=".9" fill="${INK}"/><g fill="#fff"><circle cx="18.3" cy="24.8" r=".65"/><circle cx="28.3" cy="24.8" r=".65"/></g>`,
  coin:   () => `<circle cx="19" cy="26" r="3.900" fill="#f2b632" stroke="#a8741a" stroke-width="1"/><circle cx="29" cy="26" r="3.900" fill="#f2b632" stroke="#a8741a" stroke-width="1"/><rect x="18.200" y="23.500" width="1.600" height="5" rx=".8" fill="#a8741a"/><rect x="28.200" y="23.500" width="1.600" height="5" rx=".8" fill="#a8741a"/>`,
  shades: () => `<path d="M13.500 23.500h21v2.200c0 3-2 4.500-4.500 4.500s-4.500-1.500-4.500-4.200h-3c0 2.700-2 4.200-4.500 4.200s-4.500-1.500-4.500-4.500z" fill="${INK}"/><path d="M16 25l3-1.200M26 25l3-1.200" stroke="#9fb6c4" stroke-width="1.200" stroke-linecap="round"/>`,
  glasses: () => `<circle cx="19" cy="26" r="4.300" fill="#fff9ee" stroke="${INK}" stroke-width="1.300"/><circle cx="29" cy="26" r="4.300" fill="#fff9ee" stroke="${INK}" stroke-width="1.300"/><path d="M23.300 25.500h1.400" stroke="${INK}" stroke-width="1.300"/><ellipse cx="19.800" cy="26" rx="1.8" ry="2.4" fill="#543122"/><ellipse cx="29.800" cy="26" rx="1.8" ry="2.4" fill="#543122"/><circle cx="19.800" cy="26" r="1.1" fill="${INK}"/><circle cx="29.800" cy="26" r="1.1" fill="${INK}"/><g fill="#fff"><circle cx="19.1" cy="24.9" r=".65"/><circle cx="29.1" cy="24.9" r=".65"/></g>`,
};
const BROWS = {
  arch:  () => `<path d="M14.500 21.500q4.500-4.500 9-1.200M24.500 20.300q4.500-3.300 9 1.200" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  angry: () => `<path d="M14.500 20l9 3.200M33.500 20l-9 3.200" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  worry: () => `<path d="M14.500 23l9-3.500M33.500 23l-9-3.500" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
  flat:  () => `<path d="M14.500 21.500h9M24.500 21.500h9" stroke="${INK}" stroke-width="3.200" stroke-linecap="round"/>`,
  smug:  () => `<path d="M14.500 20.500q4.500-4 9-.5M24.500 22h9" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`,
};
const MOUTHS = {
  grin:   () => `<path d="M16 33c1.500 7 14.500 7 16 0z" fill="#3a1410"/><path d="M17 33.300h14l-.7 2h-12.600z" fill="#fff"/><path d="M19.500 38c3 1.500 6 1.500 9 0" fill="none" stroke="#d4574a" stroke-width="1.500" stroke-linecap="round"/>`,
  open:   () => `<ellipse cx="24" cy="35.500" rx="6" ry="5.200" fill="#3a1410"/><ellipse cx="24" cy="38.200" rx="3.400" ry="2" fill="#d4574a"/><path d="M18.500 32.200h11c-.5 1.800-2.500 2.400-5.500 2.400s-5-.6-5.500-2.400z" fill="#fff"/>`,
  smirk:  () => `<path d="M17.500 34c4 4.500 10.500 3 13-2.500" fill="none" stroke="#3a1410" stroke-width="2" stroke-linecap="round"/>`,
  o:      () => `<ellipse cx="24" cy="35.500" rx="3.200" ry="4" fill="#3a1410"/>`,
  gritted:() => `<rect x="16.500" y="32.500" width="15" height="6" rx="2.500" fill="#fff" stroke="#3a1410" stroke-width="1.600"/><path d="M21.500 32.800v5.400M26.500 32.800v5.400M16.800 35.500h14.400" stroke="#3a1410" stroke-width="1"/>`,
  money:  () => `<path d="M16 33c1.500 7 14.500 7 16 0z" fill="#3a1410"/><path d="M17 33.300h14l-.7 2h-12.600z" fill="#fff"/><rect x="21.500" y="33.400" width="3" height="2.200" rx=".6" fill="#f2b632"/>`,
};

const PAINT = {
  wattle:  () => `<path d="M18.500 38.500c2.200 3.500 8.800 3.500 11 0z" fill="#2a9df4"/><path d="M22 40.500c1 1.500 3 1.500 4 0z" fill="#e8441a"/>`,
  stripes: () => `<path d="M13.200 30.500l4.500.9M13 33.300h4.800M33.300 31.400l4.500-.9M33.200 33.300H38" stroke="#e8441a" stroke-width="1.400" stroke-linecap="round"/>`,
  huli:    () => `<circle cx="15" cy="31.500" r="3.800" fill="#f2c230" opacity=".92"/><circle cx="33" cy="31.500" r="3.800" fill="#f2c230" opacity=".92"/><path d="M12.200 29.500h23.600" stroke="#d63a2a" stroke-width="1.700" stroke-linecap="round" opacity=".85"/>`,
  mud:     () => `<circle cx="14.500" cy="31.500" r="3.300" fill="#cfcac0" opacity=".7"/><circle cx="33.500" cy="31.500" r="3.300" fill="#cfcac0" opacity=".7"/><circle cx="24" cy="20.500" r="2.200" fill="#cfcac0" opacity=".6"/>`,
};

/* Each chief wears the icon of one province of Papua New Guinea. */
const CHIEFS = {
  // East Sepik: the crocodile of the Sepik River
  kundu:   { skin: 'a', vest: '#8a3b1d', eyes: 'side',   brows: 'arch',  mouth: 'open',
    back: '', front: `<path d="M9 12c-4 0-6 2.500-6 5.500" stroke="#4f7a3a" stroke-width="3.200" stroke-linecap="round" fill="none"/><rect x="8" y="7.500" width="27" height="6.500" rx="3.200" fill="#4f7a3a"/><rect x="30" y="9" width="13.500" height="4.800" rx="2.300" fill="#5d8c45"/><path d="M12 7.800l1.500-2.300 1.500 2.300 1.500-2.300 1.500 2.300 1.500-2.300 1.500 2.300 1.500-2.300 1.500 2.300z" fill="#3b5f2b"/><path d="M32.500 13.800l1.100 2.200 1.100-2.200 1.100 2.200 1.100-2.200 1.100 2.200 1.100-2.200 1.100 2.200 1.100-2.200z" fill="#fff"/><circle cx="31.500" cy="7.500" r="2.600" fill="#4f7a3a"/><circle cx="31.800" cy="7.300" r="1.500" fill="#f4e9a8"/><circle cx="32.200" cy="7.300" r=".7" fill="${INK}"/><rect x="9" y="12.200" width="22" height="1.800" rx=".9" fill="#8fb36a"/>`,
    prop: `<path d="M40 30l5-2M41 34.500h5M40 39l5 2M8 30l-5-2M7 34.500H2M8 39l-5 2" stroke="#fff" stroke-width="1.600" stroke-linecap="round" opacity=".85"/>` },
  // Western Highlands: the bird of paradise of the Mount Hagen show
  kumul:   { skin: 'b', vest: '#b8860b', eyes: 'dot',    brows: 'smug',  mouth: 'smirk', paint: 'stripes',
    back: fan(['#e8441a', '#ff9d00', '#ffd21a', '#ff9d00', '#e8441a'], 7, 2.500, 52) + `<path d="M33 9c7-3 12 1 12 9M15 9C8 6 3 10 3 18" stroke="#ff9d00" stroke-width="1.300" fill="none" stroke-linecap="round"/>`, front: band('#5a2e17'), prop: '' },
  // Manus: palm islands and the sea turtle
  kokonas: { skin: 'c', vest: '#2c7a4b', eyes: 'shades', brows: 'flat',  mouth: 'smirk',
    back: fan(['#2e8b57', '#3fa66a', '#2e8b57', '#3fa66a', '#2e8b57'], 6.500, 1.900, 62), front: `<ellipse cx="24" cy="12.800" rx="6.500" ry="3.400" fill="#5f8f4f"/><path d="M18.500 12.800h11M21.800 10l-1.200 5.400M26.200 10l1.200 5.400" stroke="#3b5f2b" stroke-width=".8" fill="none"/><circle cx="31.500" cy="12" r="2" fill="#7fae62"/><circle cx="32.200" cy="11.500" r=".55" fill="${INK}"/><ellipse cx="19" cy="15.200" rx="2.200" ry="1.100" fill="#7fae62"/><ellipse cx="29" cy="15.200" rx="2.200" ry="1.100" fill="#7fae62"/>`, prop: '' },
  // Hela: the Huli wig with its feathers and yellow face paint
  famili:  { skin: 'd', vest: '#a3283c', eyes: 'dot',    brows: 'worry', mouth: 'grin', paint: 'huli',
    back: '', front: `<ellipse cx="24" cy="9.500" rx="16" ry="8.500" fill="#1f1512"/><path d="M11 8c4-3 22-3 26 0M13 12c3-2 19-2 22 0" stroke="#3a2a22" fill="none" stroke-width="1.100"/><ellipse cx="13" cy="6" rx="1.600" ry="3.600" transform="rotate(-38 13 7)" fill="#f2c230"/><ellipse cx="19" cy="4.500" rx="1.600" ry="3.600" transform="rotate(-14 19 5)" fill="#e8441a"/><ellipse cx="25.500" cy="4" rx="1.600" ry="3.400" fill="#f4f1e8"/><ellipse cx="32" cy="4.800" rx="1.600" ry="3.600" transform="rotate(16 32 5)" fill="#e8441a"/><ellipse cx="37.500" cy="6.500" rx="1.600" ry="3.600" transform="rotate(38 37.500 7)" fill="#f2c230"/>`,
    prop: `<g><circle cx="6.500" cy="40" r="4.500" fill="#b27a4f"/><circle cx="5" cy="39.500" r=".9" fill="${INK}"/><circle cx="8.200" cy="39.500" r=".9" fill="${INK}"/><path d="M5.500 42q1 1 2 0" stroke="${INK}" stroke-width=".8" fill="none"/><circle cx="41.500" cy="40" r="4.500" fill="#92603b"/><circle cx="40" cy="39.500" r=".9" fill="${INK}"/><circle cx="43.200" cy="39.500" r=".9" fill="${INK}"/><path d="M40.500 42q1 1 2 0" stroke="${INK}" stroke-width=".8" fill="none"/><circle cx="14" cy="45" r="2.800" fill="#c08a5c"/></g>` },
  // Simbu: Mount Wilhelm, the highest peak
  mumu:    { skin: 'e', vest: '#6b4a2b', eyes: 'dot',    brows: 'flat',  mouth: 'smirk',
    back: '', front: `<ellipse cx="12.500" cy="9.500" rx="4.500" ry="2.200" fill="#fff" opacity=".85"/><ellipse cx="36" cy="6" rx="3.800" ry="1.900" fill="#fff" opacity=".8"/><path d="M9 17.500L20.500 5l3.500 3.500L28.500 2 39 17.500C32 15 16 15 9 17.500z" fill="#6f7f5a" stroke="#4d5c3e" stroke-width=".8"/><path d="M28.500 2l-3.600 5.600 2.200-.8 1.400 2 1.700-2.200 2 1.300z" fill="#fff"/>`,
    prop: `<ellipse cx="40" cy="43" rx="5.500" ry="4" fill="#6d6d72"/><ellipse cx="38.500" cy="41.800" rx="2" ry="1" fill="#9a9aa0"/><path d="M36.500 38l-1-3M40 37.500v-3.500M43.500 38l1-3" stroke="#ff7a2f" stroke-width="1.400" stroke-linecap="round"/>` },
  // Enga: the great wig and the Sing-sing
  singsing:{ skin: 'a', vest: '#7a3d8c', eyes: 'happy',  brows: 'arch',  mouth: 'open',
    back: fan(['#e63946', '#ff9d00', '#ffd21a', '#3fa66a', '#2a9df4', '#9b59b6', '#e63946'], 5.500, 2.100, 68, 11),
    front: `<ellipse cx="24" cy="12.500" rx="13" ry="6.500" fill="#1f1512"/><path d="M12 15.500c5 2.500 19 2.500 24 0" stroke="#c4152a" stroke-width="2.200" fill="none"/><path d="M14 11c3-2 17-2 20 0" stroke="#3a2a22" stroke-width="1" fill="none"/>`,
    prop: `<g fill="#fff"><circle cx="5" cy="31" r="2"/><rect x="6.300" y="23" width="1.200" height="8"/><path d="M6.300 23q3 .5 2.500 3.500" stroke="#fff" fill="none"/><circle cx="43" cy="27" r="2"/><rect x="44.300" y="19" width="1.200" height="8"/></g>` },
  // Eastern Highlands: the Asaro mudman mask, and sweet potato for lunch
  kaukau:  { skin: 'b', vest: '#8a5a2b', eyes: 'dot',    brows: 'arch',  mouth: 'grin', paint: 'mud',
    back: '', front: `<path d="M15 14.500c-2.200-8 2-13 9-13s11.200 5 9 13c-3 1.600-15 1.600-18 0z" fill="#cfcac0" stroke="#8f8a80" stroke-width=".8"/><path d="M19 3.500l5-2.500 5 2.500" stroke="#b5b0a4" stroke-width="1" fill="none"/><ellipse cx="20" cy="8.500" rx="1.900" ry="2.400" fill="#3a3530"/><ellipse cx="28" cy="8.500" rx="1.900" ry="2.400" fill="#3a3530"/><path d="M21.800 12.600q2.200 1.800 4.400 0" stroke="#3a3530" stroke-width="1.700" fill="none" stroke-linecap="round"/>`,
    prop: `<ellipse cx="40.500" cy="43.500" rx="6.500" ry="3.800" transform="rotate(-25 40.500 43.500)" fill="#b3476b"/><path d="M36 42q2.500-1.800 5-1.200" stroke="#d98aa6" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M45 39c1-2.500 2.500-3.200 4-2.600-.3 2-2 3.200-4 2.600z" fill="#3fa66a"/>` },
  // Gulf: the tall painted hevehe mask
  saksak:  { skin: 'c', vest: '#4d6a73', eyes: 'squint', brows: 'angry', mouth: 'smirk',
    back: '', front: `<path d="M12.500 17.500L24 1l11.500 16.500z" fill="#d9b77a" stroke="#6b4a2b" stroke-width=".8"/><path d="M17.500 13.500h13L28.200 8h-8.400z" fill="#c0392b"/><path d="M13.500 15.500h21l1.200 2h-23.400z" fill="${INK}"/><circle cx="21.500" cy="11" r="1.900" fill="#fff"/><circle cx="26.500" cy="11" r="1.900" fill="#fff"/><circle cx="21.500" cy="11" r=".9" fill="${INK}"/><circle cx="26.500" cy="11" r=".9" fill="${INK}"/><path d="M22 4.200h4M21 6.500h6" stroke="#6b4a2b" stroke-width=".9"/>`,
    prop: `<path d="M35 46c0-5 2-8 5-8s5 3 5 8z" fill="#d9c28a"/><path d="M37.500 38.500c1.500-2 3.500-2 5 0" stroke="#6b4a2b" stroke-width="1.300" fill="none"/><circle cx="40" cy="43" r="1.300" fill="#6b4a2b"/>` },
  // National Capital District: the carved gable of Parliament House, and the rugby league
  tackle:  { skin: 'e', vest: '#2f5d8a', eyes: 'dot',    brows: 'angry', mouth: 'gritted',
    back: '', front: `<path d="M9 17.500Q18 14 22 3.500h4Q30 14 39 17.500z" fill="#8a2f1f" stroke="${INK}" stroke-width=".8"/><path d="M15.500 15.500Q21 11.500 23 7M32.500 15.500Q27 11.500 25 7" stroke="#f2c230" stroke-width="1.400" fill="none"/><path d="M24 7l1.600 2.600L24 12.200l-1.600-2.600z" fill="${INK}"/><path d="M24 12.500l1.500 2.400-1.500 2.400-1.500-2.400z" fill="#fcd116"/><path d="M24 3.500V.5" stroke="${INK}" stroke-width="1.500"/>`,
    prop: `<g transform="rotate(-28 40 41)"><ellipse cx="40" cy="41" rx="7.500" ry="4.500" fill="#8a4b24"/><path d="M34.500 41h11M38 39.200v3.600M40 38.800v4.400M42 39.200v3.600" stroke="#f7f0e3" stroke-width=".9" stroke-linecap="round"/></g>` },
  // Central: the Hiri trade lakatoi, with clay pots as cargo
  lakatoi: { skin: 'd', vest: '#1f6f78', eyes: 'dot',    brows: 'arch',  mouth: 'grin',
    back: `<path d="M17.500 17V4L8.500 15.500z" fill="#f1e2b4"/><path d="M31 17V1.500L41 15.500z" fill="#e8c46a"/><path d="M17.500 4v13M31 1.500V17" stroke="#6b4a2b" stroke-width="1"/>`,
    front: `<path d="M9.500 16.500h29l-4.500 5H14z" fill="#6b4a2b"/><path d="M12 18.500h24" stroke="#8a6a3f" stroke-width=".8"/>`,
    prop: `<path d="M35.500 47.500c-1-4.500 0-8 3.500-8s4.500 3.500 3.500 8z" fill="#b5651d"/><path d="M36 41.800h5.500M36.200 44.600h5.200" stroke="#7a4010" stroke-width=".9"/><path d="M42.500 47.500c0-3 1-5 3-5s3 2 3 5z" fill="#c9792c"/>` },
  // Jiwaka: coffee and tea country
  kopi:    { skin: 'a', vest: '#5a3a28', eyes: 'jitter', brows: 'arch',  mouth: 'gritted',
    back: '', front: `<path d="M14 4.500h18v8c0 4.500-3.500 6-9 6s-9-1.500-9-6z" fill="#f7f0e3"/><ellipse cx="23" cy="4.500" rx="9" ry="2" fill="#5a3a28"/><path d="M32 7.500h2.500a3 3 0 0 1 0 6H31.500" fill="none" stroke="#f7f0e3" stroke-width="1.800"/>`,
    prop: `<path d="M6 21.500l-4-1.500M6 27H1.500M6 32.500l-4 1.500M42 21.500l4-1.500M42 27h4.500M42 32.500l4 1.500" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".75"/><path d="M36 41c2-3 6-3.500 9-2" stroke="#2b7a45" stroke-width="1.300" fill="none" stroke-linecap="round"/><circle cx="37.500" cy="43" r="2.400" fill="#c4152a"/><circle cx="42" cy="43.500" r="2.400" fill="#d6322a"/><circle cx="39.800" cy="46.500" r="2.400" fill="#c4152a"/>` },
  // Milne Bay: the Kula ring, red shell necklaces and white shell armbands
  toksave: { skin: 'b', vest: '#c47a12', eyes: 'glasses', brows: 'smug', mouth: 'smirk', necklace: '#d9482b',
    back: '', front: `<path d="M14 1.500h20a2.500 2.500 0 0 1 2.500 2.500v7A2.500 2.500 0 0 1 34 13.500H26.500l-3 3.700-1.500-3.700H14A2.500 2.500 0 0 1 11.500 11V4A2.500 2.500 0 0 1 14 1.500z" fill="#fff"/><rect x="22.800" y="3.800" width="2.600" height="5.200" rx="1.300" fill="#c4152a"/><circle cx="24.100" cy="11.200" r="1.400" fill="#c4152a"/>`,
    prop: `<path d="M39 48v-9.500a2.200 2.200 0 0 1 4.400 0V48z" fill="#92603b"/><ellipse cx="41.200" cy="44" rx="3" ry="1.600" fill="#fff" stroke="#b9b4a5" stroke-width=".5"/>` },
  // East New Britain: tabu shell money of the Tolai, and the kina shell itself
  kina:    { skin: 'd', vest: '#9a7b2f', eyes: 'coin',   brows: 'arch',  mouth: 'money',
    back: '', front: `<path d="M8 17C9 3.500 39 3.500 40 17 33 9.500 15 9.500 8 17z" fill="#f2b632" stroke="#a8741a" stroke-width=".8"/><path d="M13 12.500l1.500 3.500M18.500 10l1 4M24 9.200v4.800M29.500 10l-1 4M35 12.500l-1.500 3.500" stroke="#a8741a" stroke-width="1" stroke-linecap="round"/>`,
    prop: `<circle cx="41" cy="42" r="5.200" fill="none" stroke="#f7f0e3" stroke-width="2.800" stroke-dasharray="1.900 .9"/><circle cx="41" cy="42" r="2.500" fill="none" stroke="#f7f0e3" stroke-width="1.900" stroke-dasharray="1.500 .8"/>` },
  // Bougainville: bamboo panpipes and the Buka basket
  panpaip: { skin: 'c', vest: '#a0522d', eyes: 'happy', brows: 'arch', mouth: 'o',
    back: '', front: `<g fill="#e0c987" stroke="#8a6a35" stroke-width=".7"><rect x="11.500" y="10" width="4.200" height="7" rx="1"/><rect x="16.300" y="7.500" width="4.200" height="9.500" rx="1"/><rect x="21.100" y="5" width="4.200" height="12" rx="1"/><rect x="25.900" y="2.500" width="4.200" height="14.500" rx="1"/><rect x="30.700" y=".5" width="4.200" height="16.500" rx="1"/></g><g fill="#3a2a22"><ellipse cx="13.600" cy="10.200" rx="1.300" ry=".7"/><ellipse cx="18.400" cy="7.700" rx="1.300" ry=".7"/><ellipse cx="23.200" cy="5.200" rx="1.300" ry=".7"/><ellipse cx="28" cy="2.700" rx="1.300" ry=".7"/><ellipse cx="32.800" cy=".9" rx="1.300" ry=".6"/></g><rect x="10.500" y="13.500" width="25.500" height="2.600" rx="1.300" fill="#5a2e17"/>`,
    prop: `<path d="M35 47.500c-1-5.500 1-8.500 5.500-8.500s6.500 3 5.500 8.500z" fill="#7a4a25"/><path d="M36.500 42h7.500M36 44.800h8.500" stroke="#d9b77a" stroke-width=".9"/><path d="M38.200 40.500c.6-3.200 4-3.200 4.600 0" stroke="#7a4a25" fill="none" stroke-width="1.200"/>` },
  // New Ireland: the shark callers
  sakkol: { skin: 'a', vest: '#4a7d9b', eyes: 'dot', brows: 'smug', mouth: 'o',
    back: '', front: `<path d="M12 17.500C17 14.500 20.500 8 22 1.500c3.200 6 7 12 14 16-8-2.200-16-2.200-24 0z" fill="#7a8794" stroke="#4b5560" stroke-width=".8"/><path d="M8 17q3-2.200 6 0t6 0 6 0 6 0 6 0" stroke="#8fd3ff" stroke-width="1.600" fill="none" stroke-linecap="round"/>`,
    prop: `<path d="M36 42c3-4 8-3 10.500 0-2.500 3.500-7.500 4-10.500 0z" fill="#2a9df4"/><path d="M45.500 42l3-3v6z" fill="#2a9df4"/><circle cx="38.800" cy="41.200" r=".7" fill="#fff"/><path d="M6.500 34.500q-2 1.500-4 0M6 38q-3 1-5 0" stroke="#fff" stroke-width="1.300" stroke-linecap="round" fill="none" opacity=".8"/>` },
  // West New Britain: the Kimbe Bay reef
  riif: { skin: 'd', vest: '#2a8f9d', eyes: 'glasses', brows: 'arch', mouth: 'grin',
    back: `<g fill="none" stroke-linecap="round" stroke-width="2.400"><path d="M24 16V8M24 12L19 7M24 12l5-6M19 7l-2-4M29 6l2-4M24 9l-2-4" stroke="#ff7a6b"/><path d="M14 16c-1-4 0-7-3-9M34 16c1-4 0-7 3-9" stroke="#ff9eb5"/></g>`,
    front: `<ellipse cx="39.500" cy="9.500" rx="3.600" ry="2.300" fill="#ff8a1f"/><path d="M43 9.500l3-2v4z" fill="#ff8a1f"/><path d="M38.500 7.500v4" stroke="#fff" stroke-width="1"/><circle cx="37.500" cy="9" r=".5" fill="${INK}"/>`,
    prop: `<g fill="none" stroke="#fff" stroke-width="1.100" opacity=".85"><circle cx="40" cy="36" r="2"/><circle cx="43.500" cy="31.500" r="1.400"/><circle cx="41" cy="27.500" r="1"/></g>` },
  // Western: the river canoe
  kanu: { skin: 'e', vest: '#5a7d3a', eyes: 'side', brows: 'flat', mouth: 'open',
    back: `<path d="M31 12.500L38 1.500" stroke="#7a4a25" stroke-width="1.600" stroke-linecap="round"/><ellipse cx="38.800" cy="3.800" rx="1.700" ry="3.200" transform="rotate(30 38.800 3.800)" fill="#c0392b"/>`,
    front: `<path d="M5 8c2 6 8 9 19 9s17-3 19-9c-6 2.500-12 3-19 3S11 10.500 5 8z" fill="#7a4a25" stroke="#4e2e12" stroke-width=".8"/><path d="M9 12q15 3 30 0" stroke="#c0392b" stroke-width="1.100" fill="none"/><path d="M14 14.200h20" stroke="#d9b77a" stroke-width=".9"/>`, prop: '' },
  // Oro: tapa bark cloth
  tapa: { skin: 'b', vest: '#b5651d', eyes: 'dot', brows: 'smug', mouth: 'smirk',
    back: '', front: `<path d="M11.500 17.500c0-10 5-13 12.500-13S36.500 7.500 36.500 17.500c-3.500-2.500-21.500-2.500-25 0z" fill="#e0c18a" stroke="#8a6a35" stroke-width=".8"/><path d="M12 14l3-3 3 3 3-3 3 3 3-3 3 3 3-3 3 3" stroke="${INK}" stroke-width="1.300" fill="none" stroke-linejoin="round"/><path d="M24 4.800l2.200 2.600L24 10l-2.200-2.600z" fill="#c0392b"/><path d="M16 8l1.500 1.500L16 11l-1.500-1.500zM32 8l1.500 1.500L32 11l-1.500-1.500z" fill="${INK}"/>`,
    prop: `<rect x="33.500" y="39" width="12" height="8.500" rx="1.200" fill="#e0c18a" stroke="#8a6a35" stroke-width=".8"/><path d="M34.500 43l2.500-2.500 2.500 2.500 2.500-2.500 2.500 2.500 1.500-1.500M34.500 46l2.500-2 2.500 2 2.500-2 2.500 2" stroke="${INK}" stroke-width=".9" fill="none"/>` },
  // Southern Highlands: the cassowary
  muruk: { skin: 'c', vest: '#3d3d5c', eyes: 'dot', brows: 'angry', mouth: 'gritted', paint: 'wattle',
    back: fan(['#1b1210', '#2b211c', '#1b1210', '#2b211c', '#1b1210'], 6.500, 2.300, 54),
    front: `<path d="M19 16c0-6 1.800-9.500 5-9.500 2.800 0 4.800 2.500 5 9.500-3-1.500-7-1.500-10 0z" fill="#d9a441" stroke="#8a6a1f" stroke-width=".8"/><path d="M22 14.500c.5-3 1-5 2-6" stroke="#8a6a1f" stroke-width=".9" fill="none"/>`,
    prop: `<path d="M38.500 47.500l2-9M41.500 47.500l1-10M44.500 47.500v-9" stroke="#e8dfc5" stroke-width="2.200" stroke-linecap="round"/>` },
  // Morobe: the Huon tree kangaroo
  trikangaru: { skin: 'd', vest: '#8a4a3a', eyes: 'dot', brows: 'worry', mouth: 'o',
    back: `<path d="M12 12c-5 1-6 7-5 15" stroke="#7a4010" stroke-width="3.200" stroke-linecap="round" fill="none"/>`,
    front: `<ellipse cx="22.500" cy="10.500" rx="11.500" ry="5" fill="#b5651d" stroke="#7a4010" stroke-width=".8"/><path d="M16 15.500l-1 3M20 15.500l-.5 3M28 15l.5 3" stroke="#7a4010" stroke-width="2" stroke-linecap="round"/><circle cx="33.500" cy="9.500" r="4.500" fill="#c9792c" stroke="#7a4010" stroke-width=".8"/><circle cx="31.500" cy="5" r="1.700" fill="#c9792c" stroke="#7a4010" stroke-width=".7"/><circle cx="36.500" cy="5.500" r="1.700" fill="#c9792c" stroke="#7a4010" stroke-width=".7"/><circle cx="34.800" cy="9" r=".9" fill="${INK}"/><ellipse cx="37.500" cy="10.600" rx="1.300" ry="1" fill="#7a4010"/>`, prop: '' },
  // Madang: Karkar volcano
  karkar: { skin: 'a', vest: '#c4531a', eyes: 'jitter', brows: 'worry', mouth: 'o',
    back: '', front: `<circle cx="20" cy="3.200" r="3" fill="#d9d4cc" opacity=".9"/><circle cx="27" cy="3.600" r="3.300" fill="#cfc9c0" opacity=".9"/><path d="M8 17.500L19 6h10l11 11.500C33 15 15 15 8 17.500z" fill="#5a4638" stroke="#3a2c22" stroke-width=".8"/><ellipse cx="24" cy="6.200" rx="5" ry="1.500" fill="#ff7a2f"/><path d="M24 7.500c-1 3-1 5-3 8M26.500 8c1.500 2.500 2.500 4 4 7" stroke="#ff7a2f" stroke-width="1.600" stroke-linecap="round" fill="none"/>`,
    prop: `<path d="M5 24l-3-1M4.500 28H1.500M43 24l3-1M43.500 28h3" stroke="#fff" stroke-width="1.400" stroke-linecap="round" opacity=".75"/>` },
  // West Sepik: the Vanimo surf
  wev: { skin: 'b', vest: '#2a8fbd', eyes: 'shades', brows: 'flat', mouth: 'grin',
    back: '', front: `<g transform="rotate(-24 24 9.500)"><path d="M6 9.500c0-3.500 8-5.500 18-5.500s18 2 18 5.500-8 5.500-18 5.500S6 13 6 9.500z" fill="#fcd116" stroke="#b8920a" stroke-width=".8"/><path d="M9 9.500h30" stroke="#c4152a" stroke-width="2"/><path d="M24 4.200v10.600" stroke="#b8920a" stroke-width=".7"/></g>`,
    prop: `<path d="M2 47q3.500-5 7 0t7 0" stroke="#8fd3ff" stroke-width="2.200" fill="none" stroke-linecap="round"/><path d="M33 47q3.500-5 7 0t7 0" stroke="#8fd3ff" stroke-width="2.200" fill="none" stroke-linecap="round"/>` },
};

const HAIR = '#1f1512';
const FEMALE = {
  // long hair framing the face, behind the shoulders' neckline
  hair: `<path d="M10.500 17C4 25 5.500 38 10.500 45H18.500L16 27z" fill="${HAIR}"/><path d="M37.500 17c6.500 8 5 21 0 28H29.500L32 27z" fill="${HAIR}"/><path d="M8 33c-1 3-1 6 .5 8M40 33c1 3 1 6-.5 8" stroke="#3a2a22" stroke-width=".9" fill="none" stroke-linecap="round"/>`,
  ears: `<ellipse cx="11" cy="32" rx="1.300" ry="2.100" fill="#f7f0e3" stroke="#b9a77f" stroke-width=".4"/><ellipse cx="37" cy="32" rx="1.300" ry="2.100" fill="#f7f0e3" stroke="#b9a77f" stroke-width=".4"/>`,
  lashes: `<path d="M15.200 24.200l-2.200-1.200M16.600 22.600l-1.100-2M32.800 24.200l2.200-1.200M31.400 22.600l1.100-2" stroke="${INK}" stroke-width="1.300" stroke-linecap="round"/>`,
  lips: `<path d="M20.500 32.200c1.800-1 5.200-1 7 0" stroke="#c4455a" stroke-width="1.200" stroke-linecap="round" fill="none" opacity=".8"/>`,
};
const NOLASH = ['shades', 'glasses'];
/* Lepei: the starter. Sleepy, grey, and no province. Does nothing, sells for nothing. */
CHIEFS.lepei = { skin: 'c', vest: '#6f6a64', eyes: 'squint', brows: 'flat', mouth: 'o', back: '', front: '',
  prop: `<text x="34" y="13" font-size="7.500" font-weight="800" font-family="sans-serif" fill="#f7f0e3" opacity=".85">z</text><text x="39" y="8" font-size="5.500" font-weight="800" font-family="sans-serif" fill="#f7f0e3" opacity=".65">z</text>` };

/* The Kazens: your cousins and rivals. Cap on backwards, shades up, phone out. */
CHIEFS.rival = { skin: 'b', vest: '#1e6b74', eyes: 'side', brows: 'smug', mouth: 'smirk', back: '',
  front: `<path d="M11 17.500c1-8.500 6-12.500 13-12.500s12 4 13 12.500z" fill="#fcd116"/><path d="M11 17.500H4.500c0-1.800 2.500-3 6.500-3z" fill="#d3162c"/><path d="M14 11.500h20" stroke="#d3162c" stroke-width="1.600"/><g fill="#1b1210"><rect x="14.500" y="13.200" width="8" height="3.400" rx="1.500"/><rect x="25.500" y="13.200" width="8" height="3.400" rx="1.500"/></g><path d="M22.500 14.800h3" stroke="#1b1210" stroke-width="1"/>`,
  prop: `<g><path d="M6 47L16 38" stroke="#b8860b" stroke-width="2.400"/><rect x="36.500" y="35" width="8" height="12" rx="1.600" fill="#2b2b2b" stroke="#111" stroke-width=".6"/><rect x="37.600" y="36.300" width="5.800" height="8.600" rx=".8" fill="#8fd3ff"/></g>` };

/* Boss vendors, one for each market. Same comic face, market props. */
const scarf = (col, dots = '#f7f0e3') => `<path d="M10 19.500C10 9 16 4.500 24 4.500S38 9 38 19.500c-4-3-9-4.200-14-4.200s-10 1.200-14 4.200z" fill="${col}"/><g fill="${dots}" opacity=".85"><circle cx="16" cy="11" r="1"/><circle cx="24" cy="8" r="1"/><circle cx="32" cy="11" r="1"/><circle cx="20" cy="14" r=".8"/><circle cx="28" cy="14" r=".8"/></g>`;
Object.assign(CHIEFS, {
  // Tokarara: Aunty Kaukau and her sweet potato
  bkaukau: { skin: 'b', vest: '#7b3f8c', eyes: 'happy', brows: 'arch', mouth: 'grin', back: '', front: scarf('#e0662b'),
    prop: `<g transform="rotate(-24 40 41)"><ellipse cx="40" cy="41" rx="7" ry="4.300" fill="#8e4a9b"/><path d="M46.500 41.500l2.500.8M36 39.500q2 1 4 0M38 43q2 1 4 0" stroke="#5e2d68" stroke-width=".9" fill="none" stroke-linecap="round"/></g>` },
  // Gerehu: Pikman Joe, with the pig that got away
  bpikjoe: { skin: 'c', vest: '#a3283c', eyes: 'side', brows: 'worry', mouth: 'o', back: '',
    front: `<path d="M11 17.500c1-8.500 6-12.500 13-12.500s12 4 13 12.500z" fill="#2f5d8a"/><path d="M37 17.500h6.500c0-1.800-2.500-3-6.500-3z" fill="#1f3d5a"/>`,
    prop: `<g><path d="M2.500 36.500l2.300 3.500 2.700-2.200zM11.500 36.500l-2.300 3.500-2.700-2.200z" fill="#d98d97"/><circle cx="7" cy="42" r="5.300" fill="#e8a0a8"/><ellipse cx="7" cy="43.500" rx="2.600" ry="1.900" fill="#c9787f"/><circle cx="6" cy="43.500" r=".55" fill="${INK}"/><circle cx="8" cy="43.500" r=".55" fill="${INK}"/><circle cx="5" cy="40.300" r=".6" fill="${INK}"/><circle cx="9" cy="40.300" r=".6" fill="${INK}"/></g>` },
  // Waigani: Mista Ambrela, happiest man in the rain
  bambrela: { skin: 'a', vest: '#2c7a4b', eyes: 'happy', brows: 'arch', mouth: 'grin',
    back: `<path d="M2.500 16C4.500 5.500 13.500 1 24 1s19.500 4.500 21.500 15c-3.500-2.500-6.500-2.500-8.500 0-2.200-2.500-5.800-2.500-8 0-2.200-2.500-5.800-2.500-8 0-2.200-2.500-5.800-2.500-8 0-2-2.500-5-2.500-8.500 0z" fill="#d3162c"/><path d="M24 1v14M14 3.500l2 11.500M34 3.500l-2 11.500" stroke="#fcd116" stroke-width="1.200"/>`,
    front: '', prop: `<g fill="#8fd3ff"><path d="M4 30q-1.300 2.200 0 3 1.300-.8 0-3z"/><path d="M6 37q-1.300 2.200 0 3 1.300-.8 0-3z"/><path d="M43 31q-1.300 2.200 0 3 1.300-.8 0-3z"/><path d="M41.500 38q-1.300 2.200 0 3 1.300-.8 0-3z"/></g>` },
  // Lareva: Mama Aibika and her bundle of greens
  baibika: { skin: 'd', vest: '#3f8a3a', eyes: 'dot', brows: 'smug', mouth: 'smirk', back: '',
    front: `<g><circle cx="33" cy="13" r="2.300" fill="#f2c230"/><circle cx="30.600" cy="12" r="2" fill="#e8441a"/><circle cx="35.400" cy="12" r="2" fill="#e8441a"/><circle cx="33" cy="10.200" r="2" fill="#e8441a"/><circle cx="33" cy="15.500" r="2" fill="#e8441a"/><circle cx="33" cy="12.800" r="1.300" fill="#f2c230"/></g>`,
    prop: `<g><path d="M40 47V37" stroke="#5f8f4f" stroke-width="1.300"/><path d="M40 39c-6-1-7.500-5-7-9 4.500 0 7.500 3.500 7 9z" fill="#3f8a3a"/><path d="M40 38c6-1 7.500-5 7-9-4.500 0-7.500 3.500-7 9z" fill="#4fa64a"/><path d="M40 36c-2-4-1-8 1.500-10 2 3 1.500 7-1.500 10z" fill="#2f7a3a"/><rect x="37.500" y="41.500" width="5" height="2" rx="1" fill="#c0392b"/></g>` },
  // Boroko: Mama Olgeta, who sells everything
  bolgeta: { skin: 'e', vest: '#c47a12', eyes: 'jitter', brows: 'worry', mouth: 'open', back: '', front: scarf('#fcd116', '#c0392b'),
    prop: `<g><circle cx="5" cy="35.500" r="2.300" fill="#d3162c"/><rect x="7.500" y="33" width="3.500" height="4.500" rx=".8" fill="#2a9df4"/><circle cx="9" cy="34.500" r="1.600" fill="#3fa66a"/><path d="M2 37h11l-1.500 9.500h-8z" fill="#b8860b"/><path d="M3 39.500l8.500 5M11.500 39.500l-8.500 5M4 46l6-6.500M10 46L4 39.500" stroke="#6b4a12" stroke-width=".7"/></g>` },
  // Koki: Kapten Pis, boss of the fish
  bkapten: { skin: 'c', vest: '#1f3d5a', eyes: 'squint', brows: 'angry', mouth: 'smirk', back: '',
    front: `<path d="M10.500 17C11 9 16.500 5 24 5s13 4 13.500 12z" fill="#f7f0e3" stroke="#c9bfae" stroke-width=".7"/><path d="M9.500 17.500h29c0-1.800-3-2.600-14.500-2.600S9.500 15.700 9.500 17.500z" fill="#1b1210"/><circle cx="24" cy="11.500" r="2.200" fill="#f2c230"/><path d="M12 14.800h24" stroke="#1f3d5a" stroke-width="1.300"/>`,
    prop: `<path d="M35 42c3-4.500 8.500-3.500 11 0-2.500 4-8 4.500-11 0z" fill="#8a9aa6"/><path d="M45.500 42l3-3.200v6.400z" fill="#8a9aa6"/><circle cx="37.800" cy="41.200" r=".7" fill="#1b1210"/><path d="M40 40.500q1.200 1.500 0 3" stroke="#5d6b75" stroke-width=".7" fill="none"/>` },
  // 9-Mile: Mama Sikon and her tray of scones
  bsikon: { skin: 'b', vest: '#b8860b', eyes: 'dot', brows: 'arch', mouth: 'grin', back: '', front: scarf('#2f5d8a'),
    prop: `<g><rect x="32" y="42.500" width="15" height="2.600" rx="1.200" fill="#7a4a25"/><circle cx="35.500" cy="40.800" r="2.600" fill="#e0a95a"/><circle cx="41" cy="40.800" r="2.600" fill="#d4974a"/><circle cx="38.200" cy="37.800" r="2.400" fill="#e0a95a"/><path d="M34.500 40q1-.8 2 0M40 40q1-.8 2 0M37.200 37q1-.8 2 0" stroke="#a8741a" stroke-width=".6" fill="none"/></g>` },
  // Gordons: the Kwin Bilong Gordons, queen of the biggest market
  bkwin: { skin: 'a', vest: '#8a2f1f', eyes: 'shades', brows: 'smug', mouth: 'smirk', necklace: '#f2c230', back: '',
    front: `<path d="M12.500 17l1-9.500 5 5 5.500-7.500 5.500 7.500 5-5 1 9.500z" fill="#f2c230" stroke="#a8741a" stroke-width=".8"/><circle cx="24" cy="12.500" r="1.400" fill="#d3162c"/><circle cx="17.500" cy="14" r="1" fill="#2a9df4"/><circle cx="30.500" cy="14" r="1" fill="#2a9df4"/>`,
    prop: `<g transform="rotate(14 41 40)"><rect x="35" y="36" width="11" height="6.500" rx="1" fill="#6fae6a" stroke="#3f7a3a" stroke-width=".6"/><rect x="36.500" y="38" width="11" height="6.500" rx="1" fill="#e0b040" stroke="#a8741a" stroke-width=".6"/><circle cx="42" cy="41.200" r="1.500" fill="none" stroke="#a8741a" stroke-width=".6"/></g>` },
});

function chiefSymbol(id, g = 'm') {
  const c = CHIEFS[id], [sk, sh] = SKINS[c.skin], f = g === 'f';
  const shells = [[13, 42.500], [18, 44.700], [24, 45.500], [30, 44.700], [35, 42.500]]
    .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2" ry="1.300" fill="${c.necklace || '#f7f0e3'}" stroke="rgba(0,0,0,.28)" stroke-width=".4"/>`).join('');
  const idx = Object.keys(CHIEFS).indexOf(id);
  const beard = f ? '' : (idx % 2 === 0 ? `<path d="M13.500 31c.5 9 5 12.500 10.500 12.500S34 40 34.500 31c-3 5-6.500 6-10.500 6s-7.500-1-10.500-6z" fill="${HAIR}"/>` : `<path d="M16.500 40c2 2 5 3 7.500 3s5.500-1 7.500-3c-2 .8-5 1.200-7.500 1.200S18.500 40.800 16.500 40z" fill="${HAIR}"/>`);
  const stache = f ? '' : `<path d="M16.800 32.600c2.600-2.600 5.200-2.200 7.200-.6 2-1.600 4.600-2 7.200.6-2.400.1-4.600 1-7.200 1.400-2.600-.4-4.800-1.300-7.200-1.400z" fill="${HAIR}"/>`;
  const brows = f ? BROWS[c.brows]().replace(/stroke-width="3(\.2)?"/g, 'stroke-width="2"') : BROWS[c.brows]();
  const key = `w-${id}${f ? '-f' : ''}`;
  return `<symbol id="${key}" viewBox="0 0 48 48">
    <g id="${key}-back">${c.back}</g>
    <g id="${key}-base">
    <path d="M3.500 48c1-6 8-9.500 20.500-9.500S43.500 42 44.500 48z" fill="${c.vest}" stroke="rgba(0,0,0,.25)" stroke-width=".8"/>
    <path d="M7 46c4-3 9-4 13-4M41 46c-4-3-9-4-13-4" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="1" stroke-linecap="round"/>
    ${f ? FEMALE.hair : ''}<rect x="19.500" y="38" width="9" height="5" rx="2" fill="${sh}"/>${shells}
    <circle cx="11.300" cy="28" r="2.800" fill="${sk}"/><circle cx="36.700" cy="28" r="2.800" fill="${sk}"/>
    <path d="M10.8 27q1.5-1 2.4 1.1M37.2 27q-1.5-1-2.4 1.1" fill="none" stroke="${sh}" stroke-width=".9" stroke-linecap="round"/>
    <ellipse cx="24" cy="27.500" rx="12.600" ry="13.700" fill="${sk}" stroke="${sh}" stroke-width=".65"/>
    <path d="M13 29c.7 8 5.2 12.2 11 12.2S34.3 37 35 29c-1.8 6.8-5.4 9.7-11 9.7S14.8 35.8 13 29z" fill="${sh}" opacity=".32"/>
    <path d="M17 20c1.7-2.1 4.1-3.2 7-3.2s5.3 1.1 7 3.2" fill="none" stroke="#fff0d2" stroke-opacity=".22" stroke-width="1.1" stroke-linecap="round"/>${beard}
    <ellipse cx="15.5" cy="32" rx="2.5" ry="1.5" fill="#d4574a" opacity="${f ? '.32' : '.22'}"/><ellipse cx="32.5" cy="32" rx="2.5" ry="1.5" fill="#d4574a" opacity="${f ? '.32' : '.22'}"/>
    <path d="M14.4 33.7l1.3-1.1m.3 1.5 1.3-1.1m13.4 1.1 1.3-1.1m.3 1.5 1.3-1.1" stroke="#ef9b8a" stroke-width=".6" stroke-linecap="round" opacity=".8"/>
    ${c.paint ? PAINT[c.paint]() : ''}
    ${c.eyes === 'jitter' ? '<path d="M38 17.500c1.500 2 .5 3.500-.5 4-1-.5-1.500-2 .5-4z" fill="#8fd3ff"/>' : ''}</g>
    <g id="${key}-eyes">${EYES[c.eyes]()}${f && !NOLASH.includes(c.eyes) ? FEMALE.lashes : ''}</g>
    <g id="${key}-brows">${brows}</g>
    <g id="${key}-nose"><ellipse cx="24" cy="30.200" rx="2.800" ry="2.100" fill="${sh}"/><path d="M22.5 29.7q1-1.1 2.4-.7" fill="none" stroke="#fff0d2" stroke-opacity=".38" stroke-width=".7" stroke-linecap="round"/>
    </g><g id="${key}-mouth">${MOUTHS[c.mouth]()}</g>
    <g id="${key}-details">${f ? FEMALE.lips + FEMALE.ears : stache}</g>
    <g id="${key}-front">${c.front}</g><g id="${key}-prop">${c.prop}</g></symbol>`;
}
// Refer to the original artwork by layer. Animating the local <use> elements
// lets two seats display the same Bubu without blinking or reacting together.
function portraitSvg(id, key, cls, seat) {
  const c = CHIEFS[id];
  let seed = 7;
  for (const ch of `${key}:${cls}:${seat}`) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) >>> 0;
  // A negative delay preserves the pose when a selection redraws the table.
  const cycle = 14500 + seed % 3000;
  const phase = ((document.timeline.currentTime || 0) + seed % 13771) % cycle;
  const glare = Math.max(0, BOSSES.findIndex(b => b.id === id)) * .19;
  const layer = (part, motion = part) => `<use class="${motion}" href="#w-${key}-${part}"/>`;
  const blink = ['dot','side','jitter','happy'].includes(c.eyes);
  return `<svg class="${cls} portrait" viewBox="0 0 48 48" aria-hidden="true" style="--cycle:${cycle}ms;--phase:-${phase}ms;--glare:${glare}px">
    <g class="breath">${c.back ? layer('back','hat') : ''}${layer('base')}
      ${layer('eyes',blink ? 'blink' : 'eyes')}${layer('brows')}${layer('nose')}
      ${layer('mouth')}<use class="smile" href="#portrait-smile" opacity="0"/>${layer('details')}
      ${c.front ? layer('front','hat') : ''}${c.prop ? layer('prop') : ''}
    </g></svg>`;
}
if (typeof document !== 'undefined') {
  const defs = document.querySelector('svg defs');
  if (defs) defs.insertAdjacentHTML('beforeend', `<g id="portrait-smile">${MOUTHS.grin()}</g>` +
    Object.keys(CHIEFS).map(id => chiefSymbol(id, 'm') + chiefSymbol(id, 'f')).join(''));
}
