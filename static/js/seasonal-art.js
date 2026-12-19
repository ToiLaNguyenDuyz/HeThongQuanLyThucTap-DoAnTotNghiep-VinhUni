/* Seasonal botanical illustrations shared by public and workspace headers. */
(function (root) {
  'use strict';
  const P = {
    peach: '#C98F9C', blush: '#EAD4DA', cream: '#E5D6A5', mai: '#C4A24E',
    clay: '#B97E66', sage: '#7F9A7C', ochre: '#A98558', bark: '#9A7A66', twig: '#A38F80',
    steel: '#8FA6BC', flag: '#B24A45', star: '#D9B65E', paper: '#F7F2F0'
  };
  const n = v => Math.round(v * 10) / 10;
  const line = (d, c, w, extra) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"${extra || ''}/>`;
  const wrap = (inner, vb, cls) => `<svg class="${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" preserveAspectRatio="xMaxYMin meet"><g stroke-linecap="round" stroke-linejoin="round">${inner}</g></svg>`;

  // Hoa 5 cánh: cánh tròn có khuyết nhẹ, nhị mảnh. Nhóm trong `sd-flower` nhận animation.
  const blossom = (x, y, r, rot, o) => {
    o = o || {};
    const fill = o.fill || P.blush, stroke = o.stroke || P.peach, w = o.wide ? 1.12 : 1;
    let petals = '', stamens = '';
    for (let i = 0; i < 5; i++) {
      petals += `<path transform="rotate(${i * 72})" d="M0 0C${n(-r * .62 * w)} ${n(-r * .3)} ${n(-r * .6 * w)} ${n(-r * 1.02)} ${n(-r * .06)} ${n(-r * .94)}Q0 ${n(-r * .86)} ${n(r * .06)} ${n(-r * .94)}C${n(r * .6 * w)} ${n(-r * 1.02)} ${n(r * .62 * w)} ${n(-r * .3)} 0 0Z"/>`;
    }
    const sl = o.long ? .78 : .46;
    for (let i = 0; i < 7; i++) {
      const a = (i * 51.4 + 10) * Math.PI / 180, l = r * sl * (i % 2 ? .85 : 1);
      stamens += `<path d="M0 0L${n(Math.cos(a) * l)} ${n(Math.sin(a) * l)}"/><circle cx="${n(Math.cos(a) * l)}" cy="${n(Math.sin(a) * l)}" r="${n(Math.max(.7, r * .05))}" fill="${o.center || stroke}" stroke="none"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="sd-flower"><g fill="${fill}" fill-opacity=".62" stroke="${stroke}" stroke-width="1">${petals}</g><g stroke="${o.center || stroke}" stroke-width=".7" fill="none">${stamens}</g></g></g>`;
  };

  // Lá có gân giữa + gân phụ; tô nhạt, viền mảnh.
  const leaf = (x, y, len, rot, stroke, fill) => {
    const w = len * .34;
    let veins = '';
    for (let i = 1; i <= 3; i++) { const t = i * .22; veins += `M${n(len * t)} 0L${n(len * (t + .12))} ${n(-w * .55)}M${n(len * t)} 0L${n(len * (t + .12))} ${n(w * .55)}`; }
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="sd-leaf"><path d="M0 0C${n(len * .25)} ${n(-w)} ${n(len * .75)} ${n(-w * .9)} ${len} 0C${n(len * .75)} ${n(w * .9)} ${n(len * .25)} ${n(w)} 0 0Z" fill="${fill}" fill-opacity=".3" stroke="${stroke}" stroke-width=".95"/><path d="M0 0H${n(len * .9)}${veins}" fill="none" stroke="${stroke}" stroke-width=".6" opacity=".8"/></g></g>`;
  };
  // Tinh thể tuyết: 6 nhánh, mỗi nhánh có 3 cặp chồi nhỏ dần.
  const crystal = (x, y, r, rot, c, sw) => {
    let arm = `M0 0V${-r}`;
    for (const t of [.38, .62, .82]) { const b = r * (.26 - (t - .38) * .3); arm += `M0 ${n(-r * t)}L${n(b)} ${n(-r * t - b * .9)}M0 ${n(-r * t)}L${n(-b)} ${n(-r * t - b * .9)}`; }
    let a = '';
    for (let i = 0; i < 6; i++) a += `<path transform="rotate(${i * 60})" d="${arm}"/>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="sd-flake" fill="none" stroke="${c}" stroke-width="${sw || 1.1}">${a}<circle r="${n(r * .1)}"/></g></g>`;
  };
  // All sprigs grow from the left edge. Mirror only the outer frame on the right.
  const group = (x,y,angle,scale,inner) =>
    `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${inner}</g>`;
  const repeat = (count,fn) => Array.from({length:count},(_,i)=>fn(i)).join('');
  const paint = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
  const bark = 'var(--sd-bark)';
  const foliage = ['#67894e','#96b66a','#e1df9c'];
  const autumn = [
    ['#cc792d','#efad36','#ffdf88'], ['#b14b27','#df7432','#ffc064'],
    ['#934132','#b55833','#eea060'], ['#bc8d2c','#e3bd42','#fff0aa']
  ];
  // A curved midrib divides the sunlit blade from the darker half.
  const blade = (x,y,a,s,p=foliage) => group(x,y,a,s,
    paint('M0 0Q9-15 25-8Q34-4 42-5C32-1 21 16 0 0Z',p[0]) +
    paint('M0 0Q9-15 25-8Q34-4 42-5Q27-7 0 0',p[1]) +
    line('M-4 1Q19-5 37-5M7-2Q10-6 15-8M14-3Q18-7 23-8M10-2Q15 2 19 3M20-4Q24-1 27 0',p[2],.85));
  const bloom = (x,y,r,angle,kind) => {
    const flame = kind==='flame', gold = kind==='mai';
    const tones = flame ? ['#c73527','#f34f35','#ff7851'] :
      gold ? ['#db8319','#ffbd28','#ffdf6b'] : ['#c94868','#f08099','#ffb6bf'];
    const petals = repeat(5,i=>{
      const standard=flame&&i===4;
      const path=flame?'M0 1C-1-6-10-9-9-16Q-8-20-5-19Q-3-24 1-21Q7-23 7-18C13-15 3-7 0 1Z':
        'M0 1C-6-2-13-12-6-18Q-3-21 0-17Q4-21 7-17C13-10 5-2 0 1Z';
      return group(0,0,[73,146,212,284,0][i],[.9,1,.88,1,1.04][i],
        paint(path,standard?'#ffdc8a':tones[1+i%2]) +
        paint('M0 0Q-5-3-6-12L-2-8L0-14L1-7L5-11Q5-6 0 0',tones[0])+
        line(standard?'M0-9L-2-17M1-11L3-17M-4-12L-6-15':'M0-5Q-3-9-3-14',standard?'#d34028':'#fff3bf',.85));
    });
    const stamens=repeat(flame?6:9,i=>group(0,0,flame?i*13-25:i*40,1,
      line(flame?'M0 0Q6-8 2-16':'M0 0L1-7','#ffeaaa',.75)+
      `<circle cx="${flame?2:1}" cy="${flame?-16:-7}" r="1.25" fill="${gold?'#8a4922':'#ffc046'}"/>`));
    return group(x,y,angle,r/20,`<g class="sd-flower">${petals}<circle r="4" fill="${tones[0]}"/>${stamens}</g>`);
  };
  const shoot = (x,y,a,gold) => group(x,y,a,1,
    paint('M0 0C-11-12 6-16 4-8Q5-3 0 0',gold?'#eca624':'#dd5576')+
    paint('M0 1L-5-6L0-4L4-6Z','#688358'));
  const spring = right => {
    const kind=right?'mai':'peach';
    return paint('M-2 2C27 8 40 28 73 29L103 35C66 33 47 35 24 20L-2 12Z',bark)+
      line('M41 26Q58 33 64 54T91 72M72 31Q98 34 113 50L145 56L162 67M112 49Q122 32 136 30L152 22M87 34Q95 30 100 17M28 20L27 49',bark,2.2)+
      blade(36,23,-21,.85)+blade(26,38,120,.66)+blade(68,60,29,.65)+blade(95,37,-13,.6)+blade(135,30,3,.7)+blade(146,56,-9,.75)+
      shoot(27,48,22,right)+shoot(100,18,12,right)+shoot(150,24,49,right)+shoot(160,66,117,right)+
      bloom(20,16,14,18,kind)+bloom(58,37,21,-12,kind)+bloom(73,25,11,21,kind)+
      bloom(89,71,13,-16,kind)+bloom(115,49,17,16,kind)+bloom(136,30,10,8,kind);
  };
  // Double rows of leaflets along a flamboyant's feather-like fronds.
  const frond = (x,y,a,s) => group(x,y,a,s,line('M0 0Q37-6 76 0','#587c50',1.6)+
    repeat(11,i=>group(i*6+4,n(-3*Math.sin(i*.28)),i*1.4-10,1-i*.046,
      paint('M0 0Q-3-13 5-17Q10-13 0 0','#658e57')+
      paint('M1 0Q2 15 10 15Q12 9 1 0','#8eae64')))+
    paint('M65 0Q74-5 80 1Q72 6 65 0','#769851'));
  const summer = right =>
    line('M-2 4Q36 15 67 33L130 54M32 18L31 45M65 32L91 15',bark,3)+
    frond(10,11,68,.86)+frond(42,23,47,1.02)+frond(62,30,-12,1.12)+
    frond(104,48,14,1)+frond(94,45,51,.63)+frond(123,52,-19,.72)+
    bloom(29,21,18,-29,'flame')+bloom(30,44,12,18,'flame')+
    bloom(77,34,right?19:23,29,'flame')+bloom(96,23,15,10,'flame')+bloom(127,52,16,-24,'flame');
  const fallBranch = right =>
    line('M-2 7Q30 15 51 35T117 49Q142 46 156 56M35 22Q36 42 48 53M74 46L90 25M100 49L122 64M127 49L143 35',bark,2.7)+
    [[13,12,85,1,2],[28,20,-6,1,0],[44,49,44,1,1],[50,35,7,.78,3],[74,47,71,1,0],
     [90,26,-15,.97,1],[103,49,-19,.84,2],[120,63,34,.88,0],[143,36,-10,.91,3],[145,52,21,.84,1]]
      .map(([x,y,a,s,i])=>blade(x,y,a,s,autumn[(i+Number(right))%4])).join('');
  const pine = (x,y,a,s) => group(x,y,a,s,
    line('M0 0Q27-5 65 1',bark,2.3)+
    repeat(14,i=>group(3+i*4,-1,0,1-i*.042,
      line('M0 0Q9-10 18-14M1 0L16-7M0 0L18 11M0 0L13 14',i%2?'#589284':'#357665',2.3)+
      line('M2 0L17 6M3-1L21-4','#8cb9a6',1.5))));
  const berry = (x,y) => group(x,y,0,1,'<circle r="5" fill="#bf3648"/><circle cx="-1.6" cy="-1.8" r="1.6" fill="#ffad93"/>');
  const winter = right => pine(0,10,58,1)+pine(0,13,17,1.25)+pine(44,25,39,1.1)+pine(66,28,-5,1.2)+
    berry(39,26)+berry(49,23)+berry(46,34)+berry(92,32)+berry(103,34)+berry(97,42)+
    crystal(127,59,right?17:20,12,'var(--sd-ice)',2.2)+crystal(161,30,11,24,'var(--sd-ice)',1.9);
  const corners = {spring,summer,autumn:fallBranch,winter};
  const sprig = kind=>line('M4 36Q21 23 30 9M15 27L12 13',bark,2.1)+blade(15,26,9,.48)+
    blade(12,15,-108,.3)+bloom(14,17,7,20,kind)+bloom(28,10,10,3,kind);
  const sprigs = {
    spring:()=>sprig('peach'),tet:()=>sprig('mai'),
    summer:()=>frond(4,35,-52,.46)+bloom(27,14,13,-16,'flame'),
    autumn:()=>blade(4,36,-46,.96,autumn[0])+blade(7,33,-5,.61,autumn[1]),
    winter:()=>crystal(20,20,16,12,'var(--sd-ice)',1.8)
  };

  const BADGE = {
    ...sprigs,
    national: () => `<path d="M10 4V38" stroke="${P.twig}" stroke-width="1.6" fill="none"/><path d="M11 6C17 3 23 9 33 6V24C23 27 17 21 11 24Z" fill="${P.flag}" fill-opacity=".9" stroke="#98393A" stroke-width=".8"/><path d="M22 10.8l1.3 3 3.2.3-2.4 2 .8 3.2-2.9-1.7-2.9 1.7.8-3.2-2.4-2 3.2-.3z" fill="${P.star}"/>`,
    teacher: () => line('M20 37C20 31 21 26 23 21', P.sage, 1.3) + leaf(20, 32, 11, -140, P.sage, '#A9BBA5') + blossom(23, 15, 9, 0, {fill: P.blush, stroke: P.peach, center: P.mai}),

  };
  const HAT = `<svg class="sd-hat-svg" viewBox="0 0 52 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><g stroke-linejoin="round"><path d="M5 33C8 25 15 16 24 11C31 7 37 8 42 13C38 13 35 16 34 21C33 26 35 30 39 33C29 31 18 31 5 33Z" fill="#c73547" stroke="#7C3037" stroke-width="1.1"/><path d="M12 29C17 21 25 15 31 13" fill="none" stroke="#f3786e" stroke-width="1.3" stroke-linecap="round"/><path d="M5 33C15 29 29 30 39 34C40 35 40 38 38 40C27 37 16 37 6 40C3 39 2 35 5 33Z" fill="#F6F2EC" stroke="#D1C6BC" stroke-width="1"/><path d="M38 13C42 11 46 14 47 18C48 22 46 24 43 24C39 24 36 20 38 17" fill="#F6F2EC" stroke="#D1C6BC" stroke-width="1"/><path d="M7 36C15 33 26 33 36 36" fill="none" stroke="#FFFFFF" stroke-opacity=".8" stroke-width="1.2" stroke-linecap="round"/></g></svg>`;

  // ---------- Biểu tượng nhãn mùa (24×24, monoline) ----------
  const ICON = {
    spring: () => blossom(12, 12.6, 8.6, 0, {fill: P.blush, stroke: P.peach, center: P.mai}),
    summer: () => `<circle cx="12" cy="12" r="4" fill="none" stroke="${P.clay}" stroke-width="1.4"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M12 3.4V6" transform="rotate(${i * 45} 12 12)" stroke="${P.clay}" stroke-width="1.4"/>`).join(''),
    autumn: () => leaf(3.5, 19.5, 17, -50, P.ochre, '#B79568'),
    winter: () => crystal(12, 12, 9.6, 0, P.steel, 1.4)
  };
  root.VinhUniArt = {
    branch: (season,right) => wrap(corners[season](right),'0 0 186 96','sd-branch-svg'),
    badge: theme => theme === 'xmas' ? HAT : wrap((BADGE[theme] || BADGE.winter)(), '0 0 40 40', 'sd-badge-svg'),
    icon: season => wrap((ICON[season] || ICON.winter)(), '0 0 24 24', 'sd-icon-svg'),
    parts: {blade, autumn, svg: wrap, flake: crystal}
  };
})(window);
