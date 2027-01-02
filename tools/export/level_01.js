// Resources/Level1: the layout and sounds of The Shelf, and the shaker. Old Sack is packs/sack.
// A plug-in: copy its shape for another level. `paint` runs in the page, so it may use only X (page_kit.js).
'use strict';
module.exports = {
  sprites: /^(shelf_|tin_cookie|bowl|shaker|cup|saucer|matchbox|spoon|fork|cream_jug|brewster_)/,
  soundsIn: ['level1.js'],
  music: [],
  paint: async X => {
    const { shot, mk, spec, draw } = X;
    // The shaker once it is awake. Everything else of the level, from the wall to the pots, is drawn art: see packs/world,
    // built by tools/art/world_pack.py. Names there win over names here.
    const shaker = mk(spec('shaker'), { awake: 1 });
    shot('set_shaker', shaker.x0 - 0.6, shaker.x1 + 0.6, shaker.y0 - 0.2, shaker.y1 + 0.8, () => draw(shaker));
  },
};
