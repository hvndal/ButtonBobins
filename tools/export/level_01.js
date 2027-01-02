// Resources/Level1: the layout and sounds of The Shelf, Old Sack and the shaker.
// A plug-in: copy its shape for another level. `paint` runs in the page, so it may use only X (page_kit.js).
'use strict';
module.exports = {
  sprites: /^(shelf_|tin_cookie|bowl|shaker|cup|saucer|matchbox|spoon|fork|cream_jug|brewster_)/,
  soundsIn: ['level1.js'],
  music: [],
  paint: async X => {
    const { E, shot, mk, spec, draw } = X;
    // Old Sack in every mood, about a centre of x 0.
    const sack = mk(spec('sack'), { x0: -2.25, x1: 2.25 });
    for (const [name, extra] of [['slump', { state: 'slump' }], ['fight', { state: 'fight' }], ['turned', { state: 'fight', turned: true }], ['dazed', { state: 'fight' }], ['freed', { dead: true }]]) {
      E.stalled = () => name === 'dazed';
      shot('sack_' + name, -3.2, 3.2, -0.4, 4.4, () => draw(Object.assign({}, sack, extra)));
    }
    E.stalled = () => false;

    // The shaker once it is awake. Everything else of the level, from the wall to the pots, is drawn art: see packs/world,
    // built by tools/art/world_pack.py. Names there win over names here.
    const shaker = mk(spec('shaker'), { awake: 1 });
    shot('set_shaker', shaker.x0 - 0.6, shaker.x1 + 0.6, shaker.y0 - 0.2, shaker.y1 + 0.8, () => draw(shaker));
  },
};
