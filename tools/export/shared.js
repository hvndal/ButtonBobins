// Resources/Shared: what more than one level (or a menu) uses. The kittens, pickups, Act I's
// enemies, every sound of the engine and of Level 1. The floor, sugar cube, guns and opening are packages (packs/).
'use strict';
module.exports = {
  level: 1,
  sprites: /^(rider_|button_|bobbin_|bunny_|moth_|muzzle_1|cog|ribbon|nightlight_|bg_window)/,
  soundsIn: ['game.js', 'level1.js', 'audio.js'],
  music: ['act-i-kitchen-foxtrot.mp3', 'level-clear-jingle.mp3', 'retry-jingle.mp3'],
  paint: async X => {
    const { TU, E, shot } = X;
    const dbun = window.BB_ACT1;
    for (const pose of ['bunny_nap', 'bunny_wake', 'bunny_hop', 'bunny_land']) {
      for (const big of [false, true]) {
        const sc = big ? TU.level1.lockRoom.heavy.scale : 1, s = TU.combat.enemy.dustBunny.hitPt * (TU.body.heightKL / 250) * sc;
        const H = s * TU.level1.dress.bunnyArtScale;
        shot(pose + (big ? '_big' : ''), -s, s, -0.2 * sc, H * 1.5, g => dbun.bunnyArt(g, E, pose, { x0: -s / 2, x1: s / 2, y0: 0, y1: H }, false, sc, big, false));
      }
    }
  },
};
