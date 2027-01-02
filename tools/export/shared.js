// Resources/Shared: what more than one level (or a menu) uses. The kittens, pickups, Act I's enemies and floor, the guns,
// the painted opening, every sound of the engine and of Level 1.
'use strict';
module.exports = {
  level: 1,
  sprites: /^(rider_|button_|bobbin_|bunny_|moth_|muzzle_|cog|ribbon|nightlight_|bg_window|counter_strip)/,
  soundsIn: ['game.js', 'level1.js', 'audio.js'],
  music: ['act-i-kitchen-foxtrot.mp3', 'level-clear-jingle.mp3', 'retry-jingle.mp3'],
  paint: async X => {
    const { TU, M, imgs, E, shot, mk, spec, draw } = X;
    const dbun = window.BB_ACT1;
    for (const pose of ['bunny_nap', 'bunny_wake', 'bunny_hop', 'bunny_land']) {
      for (const big of [false, true]) {
        const sc = big ? TU.level1.lockRoom.heavy.scale : 1, s = TU.combat.enemy.dustBunny.hitPt * (TU.body.heightKL / 250) * sc;
        const H = s * TU.level1.dress.bunnyArtScale;
        shot(pose + (big ? '_big' : ''), -s, s, -0.2 * sc, H * 1.5, g => dbun.bunnyArt(g, E, pose, { x0: -s / 2, x1: s / 2, y0: 0, y1: H }, false, sc, big, false));
      }
    }

    // The barrier of arenas and lock-rooms.
    const wall = mk(spec('arenaL'), { x0: 0, x1: 0.4, y0: 0, y1: 9, hidden: false });
    shot('wall', -0.15, 0.55, -0.1, 9.1, () => draw(wall), 120);
    const s = TU.combat.cube.sizePt * (TU.body.heightKL / 250);
    shot('cube', -0.05, s + 0.05, -0.05, s + 0.05, g => { g.lineJoin = 'round'; X.cube(0, 0, s, s, 0); });
    shot('mill', -0.7, 0.7, -0.7, 0.7, g => X.drawMill(g, 0, 0, 0));
    // The Pepper Mill in Bobbin's paws (game.js drawHeldGun: the small barrel, facing right, drawn 1.3 times).
    shot('heldgun', -0.45, 0.45, -0.25, 0.4, g => {
      g.scale(1.3, 1.3); g.strokeStyle = '#1c1a2b'; g.lineWidth = 0.035; g.lineJoin = 'round'; g.lineCap = 'round';
      const path = pts => { g.beginPath(); g.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]); g.closePath(); g.fill(); g.stroke(); };
      g.fillStyle = '#8a5a34'; path([-0.17, -0.1, 0.22, -0.07, 0.22, 0.07, -0.17, 0.1]);
      g.fillStyle = '#c9a36a'; g.beginPath(); g.ellipse(-0.19, 0, 0.06, 0.12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
      g.fillStyle = '#5a3a2a'; path([0.22, -0.075, 0.29, -0.075, 0.29, 0.075, 0.22, 0.075]);
      g.fillStyle = '#f3d27a'; g.beginPath(); g.moveTo(-0.05, 0.09); g.lineTo(-0.05, 0.19); g.stroke();
      g.beginPath(); g.arc(-0.05, 0.2, 0.04, 0, Math.PI * 2); g.fill(); g.stroke();
    });

    // The painted opening: one still per beat.
    let g;
    const openSprite = (name, cx, bottom, h, sx, sy) => {
      const a = M[name]; if (!a || !imgs[name]) return false;
      const k = h / (a.ref || a.h), ax = a.ref ? a.ax : a.w / 2, ay = a.ay || 0;
      g.save(); g.translate(cx, bottom); g.scale(sx || 1, sy || 1); g.drawImage(imgs[name], -ax * k, -(a.h + ay) * k, a.w * k, a.h * k); g.restore();
      return true;
    };
    for (let b = 0; b < 6; b++) {
      const c = document.createElement('canvas'); c.width = 1560; c.height = 720;
      g = c.getContext('2d');
      window.BB_OPENING.paint(g, 1560, 720, b, 0.85, { t: b * 2, still: true, sprite: openSprite });
      X.picture('opening_' + b, c);
    }
  },
};
