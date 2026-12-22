// z03 ชายฝั่งเปลือกหอย: ทรายทอง ทะเลใสไล่สี เรือเก่าคว่ำเป็นบ้าน ขาวเปลือกหอยกับแดงปะการัง   ชิ้นภาพอยู่ใน a1-a5
(function (root) {
  const W = root.AldriaWorld, Z = W.Z03;
  W.zone(3, { name: 'ชายฝั่งเปลือกหอย', under: '#e9d29a', fog: '#2f6f8c', tint: 'rgba(255,238,190,.05)', paint: Z.paint, map: { floor: '#f0dda6', low: '#a8713f', wall: '#a7c06c', liquid: '#4fc4dc' },
    lands: {
      sand: { fill: '#f3e2b0', dark: '#e3c988', light: '#fcf2cf', tex: 'z03_sand', gap: 52, blade: '#c2c878' },
      grass: { fill: '#adc868', dark: '#86ab54', light: '#d3e08a', blade: '#cbdc7c', edge: '#cfc47c', fringe: '#b9cc6a', tex: 'grass' },
      wet: { fill: '#dcc08a', dark: '#c9a870', light: '#ecd8a6', tex: 'z03_wet', edge: '#e6cf98', feather: 120, clean: true },
      damp: { fill: '#e8d29c', dark: '#dcc088', light: '#f5e6ba', tex: 'z03_sand', edge: '#ecd8a4', feather: 70, thin: true },
      dune: { fill: '#f0cd8c', dark: '#dcae68', light: '#fbe3b0', tex: 'z03_dune', edge: '#f0d79c', feather: 90 },
      chalk: { fill: '#f0eadb', dark: '#d8cfc4', light: '#fffaf0', tex: 'rocky', edge: '#e8dcb8', feather: 50 },
      mud: { fill: '#9c9468', dark: '#7f7a54', light: '#b8b07e', tex: 'moss', edge: '#b8ab78', feather: 60 },
      road: { fill: '#e2c48c', dark: '#cba66a', light: '#f3dfb0', edge: '#c09a5e', tex: 'dirt', fringe: '#bfc476' }, plaza: { fill: '#dcd6cc', pave: 'cobble', curb: '#efe8da', fringe: null }, quay: { fill: '#ddd6ca', pave: 'slab', curb: '#efe8da', fringe: null }, boards: { fill: '#c79258', pave: 'plank', curb: null, fringe: null, edge: '#7a5236' },
      cliff: { fill: '#f1e6d0', moss: '#b9c86a', top: '#f3e2b0' }, chalkcliff: { fill: '#f4efe6', moss: '#b9cc6a', top: '#adc868' }, stairs: { fill: '#e8dcc4' }, stone: '#d8cfc0', bridge: { fill: '#b98452' }, deck: { fill: '#c08a55' }, wood: { fill: '#b98452' },
      water: { fill: '#4fc4dc', deep: '#2a94c4', light: '#c8f6ec', lip: '#d2b47c', shore: '#dcc290', bank: 4, foam: '#ffffff', detail: Z.detail, fringe: null },
      pool: { fill: '#7fdcdc', deep: '#4fb8c8', light: '#d6fbee', lip: '#c9b08a', shore: '#cdb488', bank: 5, fringe: null, stone: '#c9bcae', clean: true },
    },
    sprites: {},
    sky: { clouds: 0.18, wind: [22, 5], extra: Z.gulls } });
})(typeof self !== 'undefined' ? self : this);
