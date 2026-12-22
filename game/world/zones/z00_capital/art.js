// z00 นครรอยดาว: สายๆ แดดทอง เมืองหินขาวหลังคาน้ำเงิน ล้อมหลุมที่ดาวตก   สีและพื้นอยู่ไฟล์นี้ ชิ้นภาพอยู่ใน a_*.js (โหลดก่อน เก็บใน W.z00.s)
(function (root) {
  const W = root.AldriaWorld, Z = W.z00;
  W.zone(0, { name: 'นครรอยดาว', fog: '#33507a', tint: 'rgba(255,214,128,.07)',
    lands: {
      grass: { fill: '#9ccb66', dark: '#76ae52', light: '#c6e282', blade: '#c0e486' },
      lawn: { fill: '#a6d46c', dark: '#84bd58', light: '#cbe98c', tex: 'z00_lawn', gap: 30, edge: '#7fae58', fringe: '#c6ea90', clean: true },
      meadow: { fill: '#a9d468', dark: '#86bb55', light: '#d3ec8c', tex: 'grass', thin: true, fringe: '#c8ea8a' }, leaf: { fill: '#c9b45c', dark: '#a98a44', light: '#e6d07a', tex: 'grass', thin: true, fringe: '#e0a04a' }, moss: { fill: '#7fae5c', dark: '#5f8f4a', light: '#a5cc74', tex: 'moss', thin: true, fringe: '#93c06a' }, marsh: { fill: '#8fbf6e', dark: '#6a9f5c', light: '#b4d88c', tex: 'grass', thin: true, fringe: '#a8d47e' },
      bedr: { fill: '#6f9a52', tex: 'blooms', style: 'daisy', bloom: ['#ff6f8f', '#ff93ab', '#f4556f', '#ffffff'], big: 1.35, mid: '#ffe08a', gap: 22, edge: '#d9cdba', fringe: '#8fc46a', clean: true }, bedp: { fill: '#73995c', tex: 'blooms', style: 'lavender', bloom: ['#a07cf0', '#b894f8', '#8a68e0'], big: 1.1, gap: 22, edge: '#d9cdba', fringe: '#8fc46a', clean: true }, bedy: { fill: '#7f9c4e', tex: 'blooms', style: 'tulip', bloom: ['#ffc83c', '#ffdc6a', '#ff9a4a'], gap: 22, edge: '#d9cdba', fringe: '#8fc46a', clean: true }, bedw: { fill: '#7aa45c', tex: 'blooms', style: 'daisy', bloom: ['#ffffff', '#fff3f7', '#ffd6e6'], big: 1.3, gap: 22, edge: '#d9cdba', fringe: '#8fc46a', clean: true },
      soil: { fill: '#a9805c', dark: '#8c6648', light: '#c79c74', tex: 'dirt', edge: '#7a5a40', clean: true },
      field: { fill: '#8f7a50', tex: 'dirt', edge: '#7a6a44', fringe: '#a8c85c', clean: true },
      sand: { fill: '#e8d2a0', dark: '#cfb27c', light: '#f7e8c0', tex: 'sand', edge: '#b8975f', clean: true },
      road: { fill: '#e6cf9f', dark: '#cbab74', light: '#f6e6bf', edge: '#a88657', tex: 'dirt' },
      plaza: { fill: '#ece2d3', pave: 'z00_slab', curb: '#d9cdba', fringe: '#b6dc7c' },
      ring: { fill: '#dccfbd', alt: '#b9b4cc', pave: 'z00_fan', curb: '#e6dccb', fringe: '#b6dc7c' },
      star: { fill: '#efe6d8', tex: 'none', edge: '#b7a892', over: Z.starPlaza, fringe: null },
      royal: { fill: '#f3ece0', alt: '#c3cbea', pave: 'z00_royal', curb: '#e9dfcf', fringe: null },
      market: { fill: '#e2bd90', pave: 'z00_herring', curb: '#dcccb2', fringe: '#b6dc7c' },
      craft: { fill: '#c6bbb4', pave: 'cobble', curb: '#b3a79f', fringe: '#a9cf70' },
      water: { fill: '#58c0d8', deep: '#2f93bd', light: '#c6f5ee', lip: '#b89a72', shore: '#d2cc92' },
      canal: { fill: '#5fcbe0', deep: '#2f95c2', light: '#c9f8f2', lip: '#d8ccba', shore: '#cfc2ae', bank: 24, fringe: null, foam: '#f4ffff' },
      stairs: { fill: '#ebe1d1' }, cliff: { fill: '#d8ccbc', moss: '#93c062' }, bridge: { fill: '#b98452' }, stone: '#d3c8b9' },
    sprites: Z.s,
    sky: { clouds: 0.2, wind: [18, 6], rays: 0.2, fall: ['petal', 'petal', 'star'], colors: ['#ffffff', '#f4d8ff', '#ffe9a8'], n: 18, speed: [26, 16], sway: 20 } });
})(typeof self !== 'undefined' ? self : this);
