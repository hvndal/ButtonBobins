// The opening's pictures (design v3, Level 1 "The opening"): six beats painted in code, flat inked shapes on a painted
// night-room backdrop (props you could touch are inked, the backdrop is not). PLACEHOLDER ART: there is no art yet for Mother,
// the cream jug, the teapot, the Count or Old Tock, so they are drawn here with canvas paths; the kittens use the real sprites
// (the pair, Button and Bobbin frames cut from the art pack) through o.sprite. No text is drawn here: captions are catalog strings
// drawn by game.js. Grey appears only as the Hush's wisp (beat 5). The cream jug and Mrs. Brewster are the art pack's; their painted
// stand-ins show only until those frames load.
//
// BB_OPENING.paint(g, W, H, beat, bu, o) draws one frame at CSS size W x H.
//   beat 0..5, bu 0..1 the progress inside the beat, o.t seconds since the opening began,
//   o.still: Reduce flashing is on, so nothing pulses, pops or wriggles (the picture holds its beat's end pose),
//   o.sprite(name, cx, bottom, h, sx, sy) draws a frame on its anchor and foot line, h the pair's body height and returns false if it has not loaded.
// It returns {x, y}: where the kittens are on screen in beat 0, the point the opening's iris opens on.
(function () {
  'use strict';
  var INK = '#1c1a2b';
  var PAIR = 'rider_idle_1', SNEAK = 'rider_skid';

  function ease(u) { u = u < 0 ? 0 : (u > 1 ? 1 : u); return u * u * (3 - 2 * u); }
  function span(bu, a, b) { return ease((bu - a) / (b - a)); }
  function lerp(a, b, u) { return a + (b - a) * u; }

  function inkPath(g, fill, w) {
    if (fill) { g.fillStyle = fill; g.fill(); }
    g.strokeStyle = INK; g.lineWidth = w; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke();
  }
  function ell(g, cx, cy, rx, ry, rot) { g.beginPath(); g.ellipse(cx, cy, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, Math.PI * 2); }

  // ---------- the room ----------
  function room(g, W, H, fy) {
    var wall = g.createLinearGradient(0, 0, 0, fy);
    wall.addColorStop(0, '#1f2756'); wall.addColorStop(1, '#3a3a76');
    g.fillStyle = wall; g.fillRect(0, 0, W, fy);
    g.fillStyle = '#4a3257'; g.fillRect(0, fy - H * 0.035, W, H * 0.035);   // the skirting
    var fl = g.createLinearGradient(0, fy, 0, H);
    fl.addColorStop(0, '#85563f'); fl.addColorStop(1, '#5c3a30');
    g.fillStyle = fl; g.fillRect(0, fy, W, H - fy);
    g.fillStyle = 'rgba(150,200,230,0.10)';   // moonlight on the boards
    g.beginPath(); g.moveTo(W * 0.62, fy); g.lineTo(W * 0.92, fy); g.lineTo(W * 1.02, H); g.lineTo(W * 0.66, H); g.closePath(); g.fill();
  }

  function windowArch(g, cx, cy, w, h) {
    var x0 = cx - w / 2, y0 = cy - h / 2, r = w / 2;
    g.beginPath(); g.moveTo(x0, y0 + h); g.lineTo(x0, y0 + r); g.arc(cx, y0 + r, r, Math.PI, 0); g.lineTo(x0 + w, y0 + h); g.closePath();
    inkPath(g, '#3f2a40', 5);
    var m = w * 0.09;
    g.beginPath(); g.moveTo(x0 + m, y0 + h - m); g.lineTo(x0 + m, y0 + r); g.arc(cx, y0 + r, r - m, Math.PI, 0); g.lineTo(x0 + w - m, y0 + h - m); g.closePath();
    g.fillStyle = '#7fa6dc'; g.fill();
    g.fillStyle = '#f3efc4'; g.beginPath(); g.arc(cx + w * 0.12, y0 + r * 0.95, r * 0.34, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#3f2a40'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(cx, y0 + m); g.lineTo(cx, y0 + h - m); g.moveTo(x0 + m, y0 + h * 0.58); g.lineTo(x0 + w - m, y0 + h * 0.58); g.stroke();
  }

  function shelf(g, x0, x1, y, th) {
    g.beginPath(); g.rect(x0, y, x1 - x0, th); inkPath(g, '#9a6b45', 4);
    g.fillStyle = '#c28e5a'; g.fillRect(x0 + 3, y + 3, x1 - x0 - 6, th * 0.35);
  }

  // ---------- props ----------
  function basket(g, cx, fy, w, h) {
    var x0 = cx - w / 2, top = fy - h;
    g.beginPath(); g.moveTo(x0, top); g.lineTo(x0 + w * 0.06, fy - 4); g.quadraticCurveTo(cx, fy + 5, x0 + w * 0.94, fy - 4); g.lineTo(x0 + w, top); g.closePath();
    inkPath(g, '#c98b45', 5);
    g.save(); g.clip();
    g.strokeStyle = '#9a6630'; g.lineWidth = 3;
    for (var i = 0; i < 5; i++) { var yy = top + h * (0.2 + i * 0.18); g.beginPath(); g.moveTo(x0, yy); g.quadraticCurveTo(cx, yy + 8, x0 + w, yy); g.stroke(); }
    for (var j = 0; j < 9; j++) { var xx = x0 + w * (0.08 + j * 0.105); g.beginPath(); g.moveTo(xx, top); g.lineTo(xx + (xx < cx ? 2 : -2), fy); g.stroke(); }
    g.restore();
    g.beginPath(); g.ellipse(cx, top, w / 2, h * 0.16, 0, 0, Math.PI * 2); inkPath(g, '#dba75e', 5);
  }
  // The back half of the basket's rim, so what sits in it reads as inside.
  function basketFront(g, cx, fy, w, h) {
    var top = fy - h;
    g.beginPath(); g.ellipse(cx, top, w / 2, h * 0.16, 0, 0.05, Math.PI - 0.05); g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.ellipse(cx, top + 1, w / 2 - 2, h * 0.14, 0, 0.1, Math.PI - 0.1); g.strokeStyle = '#dba75e'; g.lineWidth = 7; g.stroke();
  }

  // Mother, asleep and curled in her basket. cy is the basket rim's height, s her scale (0.3 H tall at 1).
  function mother(g, cx, rim, s, o) {
    var breathe = o.still ? 1 : 1 + 0.022 * Math.sin(o.t * 2.2);
    g.save(); g.translate(cx, rim); g.scale(s, s * breathe);
    g.beginPath(); g.ellipse(0, -20, 92, 52, 0, 0, Math.PI * 2); inkPath(g, '#f0a557', 5);       // body
    g.beginPath(); g.ellipse(40, -4, 46, 22, 0.1, 0, Math.PI * 2); inkPath(g, '#fbe2b8', 4);        // cream belly
    g.beginPath(); g.ellipse(-56, -46, 42, 36, 0, 0, Math.PI * 2); inkPath(g, '#f0a557', 5);       // head
    g.beginPath(); g.moveTo(-88, -66); g.lineTo(-80, -102); g.lineTo(-62, -74); g.closePath(); inkPath(g, '#f0a557', 4);   // ears
    g.beginPath(); g.moveTo(-50, -76); g.lineTo(-30, -100); g.lineTo(-26, -66); g.closePath(); inkPath(g, '#f0a557', 4);
    g.strokeStyle = INK; g.lineWidth = 4; g.lineCap = 'round';
    g.beginPath(); g.arc(-70, -48, 8, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();                  // closed eyes
    g.beginPath(); g.arc(-44, -48, 8, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.beginPath(); g.ellipse(-58, -36, 5, 3.5, 0, 0, Math.PI * 2); inkPath(g, '#e07b7b', 2.5);      // nose
    g.beginPath(); g.moveTo(80, -28); g.quadraticCurveTo(128, -10, 100, 14); g.quadraticCurveTo(80, 22, 66, 8);   // tail curled round
    g.lineWidth = 15; g.strokeStyle = INK; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#e08b3e'; g.stroke();
    g.restore();
    // Z Z Z drifting up (held still under Reduce flashing)
    for (var i = 0; i < 3; i++) {
      var ph = o.still ? 0.2 + i * 0.3 : ((o.t * 0.28 + i / 3) % 1);
      var zx = cx - 78 * s - ph * 26 * s, zy = rim - 120 * s - ph * 70 * s, zs = (7 + i * 3 + ph * 5) * s;
      g.save(); g.globalAlpha = o.still ? 0.85 : Math.min(1, ph * 4) * (1 - ph * 0.7);
      g.beginPath(); g.moveTo(zx - zs, zy - zs); g.lineTo(zx + zs, zy - zs); g.lineTo(zx - zs, zy + zs); g.lineTo(zx + zs, zy + zs);
      g.strokeStyle = '#e9f3ff'; g.lineWidth = Math.max(2, 3.2 * s); g.lineJoin = 'round'; g.stroke(); g.restore();
    }
  }

  // Old Tock: the grandfather clock, hands at a minute to twelve.
  function clock(g, cx, fy, h, o) {
    var w = h * 0.26, x0 = cx - w / 2, top = fy - h;
    g.beginPath(); g.moveTo(x0 + w * 0.12, fy); g.lineTo(x0, fy - h * 0.1); g.lineTo(x0 + w * 0.06, top + h * 0.22);
    g.quadraticCurveTo(cx, top - h * 0.04, x0 + w * 0.94, top + h * 0.22); g.lineTo(x0 + w, fy - h * 0.1); g.lineTo(x0 + w * 0.88, fy); g.closePath();
    inkPath(g, '#7a4a2a', 5);
    var fr = w * 0.36, fcy = top + h * 0.2;
    g.beginPath(); g.arc(cx, fcy, fr, 0, Math.PI * 2); inkPath(g, '#f6e8b8', 4);
    g.strokeStyle = INK; g.lineWidth = 3; g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx, fcy); g.lineTo(cx - fr * 0.08, fcy - fr * 0.72); g.moveTo(cx, fcy); g.lineTo(cx + fr * 0.02, fcy - fr * 0.5); g.stroke();
    for (var i = 0; i < 12; i++) { var a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(cx + Math.sin(a) * fr * 0.84, fcy - Math.cos(a) * fr * 0.84); g.lineTo(cx + Math.sin(a) * fr * 0.96, fcy - Math.cos(a) * fr * 0.96); g.stroke(); }
    var gx = x0 + w * 0.22, gy = top + h * 0.42, gw = w * 0.56, gh = h * 0.46;   // the glass case and the pendulum
    g.beginPath(); g.rect(gx, gy, gw, gh); inkPath(g, '#3a2a3e', 4);
    var sw = o.still ? 0 : Math.sin(o.t * 3.1) * 0.35;
    g.save(); g.translate(cx, gy + 4); g.rotate(sw);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, gh * 0.66); g.strokeStyle = '#e2b24a'; g.lineWidth = 3; g.stroke();
    g.beginPath(); g.arc(0, gh * 0.72, gw * 0.2, 0, Math.PI * 2); inkPath(g, '#e2b24a', 3); g.restore();
  }

  // The cream jug, h tall standing on y = fy, its left rim at x = left. Returns its half width.
  function jug(g, left, fy, h, o) {
    var w = h * 0.62, cx = left + w * 0.55;
    if (o.sprite('cream_jug', cx, fy, h, 1, 1)) return w * 0.58;   // the pack's living jug; the painted one until it loads
    g.save();
    g.beginPath(); g.moveTo(cx - w * 0.28, fy);
    g.bezierCurveTo(cx - w * 0.56, fy - h * 0.04, cx - w * 0.58, fy - h * 0.55, cx - w * 0.2, fy - h * 0.72);
    g.lineTo(cx - w * 0.42, fy - h * 0.83);
    g.quadraticCurveTo(cx - w * 0.05, fy - h * 0.8, cx + w * 0.24, fy - h * 0.82);
    g.lineTo(cx + w * 0.2, fy - h * 0.72);
    g.bezierCurveTo(cx + w * 0.58, fy - h * 0.55, cx + w * 0.56, fy - h * 0.04, cx + w * 0.28, fy);
    g.closePath();
    var lw = Math.max(4, Math.min(9, h * 0.012));
    g.fillStyle = '#e1eaf6'; g.fill();
    g.save(); g.clip();
    g.fillStyle = '#b7c8e6'; g.beginPath(); g.ellipse(cx + w * 0.42, fy - h * 0.3, w * 0.22, h * 0.42, 0, 0, Math.PI * 2); g.fill();   // shade on the far side
    g.fillStyle = '#f7e9b4'; g.beginPath(); g.ellipse(cx - w * 0.1, fy - h * 0.78, w * 0.18, h * 0.04, 0, 0, Math.PI * 2); g.fill();     // the cream at the lip
    g.restore();
    g.strokeStyle = INK; g.lineWidth = lw; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(cx + w * 0.42, fy - h * 0.62); g.bezierCurveTo(cx + w * 0.98, fy - h * 0.74, cx + w * 0.98, fy - h * 0.2, cx + w * 0.44, fy - h * 0.2);
    g.strokeStyle = INK; g.lineWidth = lw * 2.6; g.stroke(); g.strokeStyle = '#e1eaf6'; g.lineWidth = lw * 1.2; g.stroke();
    g.restore();
    return w * 0.58;
  }

  // The teapot. s is its height; (cx, by) the middle of its base. spoutUp 0..1 turns the spout from down-left to straight up;
  // eye 0..1 opens one big eye (beat 3); face draws Mrs. Brewster's two eyes and smile (beat 6).
  function teapot(g, cx, by, s, spoutUp, eye, face) {
    var bw = s * 0.62, bh = s * 0.62, cy = by - bh * 0.5;
    var tipX = lerp(cx - bw * 0.98, cx - bw * 0.7, spoutUp), tipY = lerp(by - bh * 0.78, by - s * 1.12, spoutUp);
    g.beginPath(); g.moveTo(cx - bw * 0.4, by - bh * 0.38);                                         // spout: a tube from the body to its tip
    g.quadraticCurveTo(cx - bw * 0.78, by - bh * (0.3 + 0.5 * spoutUp), tipX, tipY);
    g.strokeStyle = INK; g.lineWidth = s * 0.15; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#df8f93'; g.lineWidth = s * 0.095; g.stroke();
    g.beginPath(); g.moveTo(cx + bw * 0.46, by - bh * 0.72);                                         // handle
    g.bezierCurveTo(cx + bw * 1.1, by - bh * 0.95, cx + bw * 1.15, by - bh * 0.18, cx + bw * 0.5, by - bh * 0.22);
    g.strokeStyle = INK; g.lineWidth = s * 0.1; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#df8f93'; g.lineWidth = s * 0.055; g.stroke();
    g.beginPath(); g.moveTo(cx - bw * 0.36, by);                                                    // body
    g.bezierCurveTo(cx - bw * 0.62, by - bh * 0.1, cx - bw * 0.62, by - bh * 0.9, cx - bw * 0.3, by - bh * 0.98);
    g.lineTo(cx + bw * 0.3, by - bh * 0.98);
    g.bezierCurveTo(cx + bw * 0.62, by - bh * 0.9, cx + bw * 0.62, by - bh * 0.1, cx + bw * 0.36, by); g.closePath();
    inkPath(g, '#eaa0a0', 5);
    g.save(); g.clip(); g.fillStyle = '#c97479'; g.beginPath(); g.ellipse(cx + bw * 0.5, cy, bw * 0.2, bh * 0.55, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f6d98a'; g.fillRect(cx - bw * 0.7, by - bh * 0.32, bw * 1.4, bh * 0.07); g.restore();   // a painted gold band
    g.beginPath(); g.ellipse(cx, by - bh * 1.0, bw * 0.3, bh * 0.1, 0, 0, Math.PI * 2); inkPath(g, '#d98487', 5);   // the lid
    g.beginPath(); g.arc(cx, by - bh * 1.12, bh * 0.08, 0, Math.PI * 2); inkPath(g, '#f6d98a', 4);
    if (eye > 0 || face) {
      var ey = by - bh * 0.62;
      var eyes = face ? [cx - bw * 0.17, cx + bw * 0.17] : [cx + bw * 0.02];
      for (var i = 0; i < eyes.length; i++) {
        var rx = bw * (face ? 0.1 : 0.17), ry = Math.max(1.5, rx * 1.1 * (face ? 1 : eye));
        g.beginPath(); g.ellipse(eyes[i], ey, rx, ry, 0, 0, Math.PI * 2); inkPath(g, '#fff6e0', 3.5);
        g.beginPath(); g.ellipse(eyes[i] + rx * 0.2, ey + ry * 0.05, rx * 0.42, Math.min(ry, rx * 0.5), 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
      }
      if (face) { g.beginPath(); g.arc(cx, by - bh * 0.5, bw * 0.17, 0.15 * Math.PI, 0.85 * Math.PI); g.strokeStyle = INK; g.lineWidth = 4; g.stroke(); }
    }
    return { tipX: tipX, tipY: tipY };
  }

  function key(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0);
    g.beginPath(); g.moveTo(0, 0); g.lineTo(s * 1.5, 0); g.moveTo(s * 1.1, 0); g.lineTo(s * 1.1, s * 0.4); g.moveTo(s * 1.5, 0); g.lineTo(s * 1.5, s * 0.5);
    g.strokeStyle = INK; g.lineWidth = s * 0.34; g.lineCap = 'round'; g.stroke(); g.strokeStyle = '#f0c24a'; g.lineWidth = s * 0.18; g.stroke();
    g.beginPath(); g.arc(-s * 0.3, 0, s * 0.42, 0, Math.PI * 2); inkPath(g, '#f0c24a', s * 0.16);
    g.beginPath(); g.arc(-s * 0.3, 0, s * 0.16, 0, Math.PI * 2); g.fillStyle = '#7b6a3e'; g.fill();
    g.restore();
  }

  // Count Cobweb on his thread: (cx, topY) is where the thread hangs from, drop how far he has come down, bow 0..1.
  function count(g, cx, topY, drop, s, bow, o) {
    var by = topY + drop;
    g.beginPath(); g.moveTo(cx, topY); g.lineTo(cx, by - s * 0.5); g.strokeStyle = '#e9e3f5'; g.lineWidth = 2.5; g.stroke();
    g.save(); g.translate(cx, by - s * 0.5); g.rotate(bow * 0.42);
    var legs = [[-1, 0.1, -0.9, 0.7], [-1, 0.3, -1.15, 0.2], [1, 0.1, 0.9, 0.7], [1, 0.3, 1.15, 0.2]];
    g.strokeStyle = INK; g.lineWidth = Math.max(3, s * 0.07); g.lineCap = 'round'; g.lineJoin = 'round';
    for (var i = 0; i < legs.length; i++) {
      var L = legs[i], sx = L[0], y0 = s * L[1];
      var wob = o.still ? 0 : Math.sin(o.t * 4 + i) * s * 0.04;
      g.beginPath(); g.moveTo(sx * s * 0.28, y0 + s * 0.4); g.lineTo(sx * s * 0.62, y0 + s * 0.1 + wob); g.lineTo(L[2] * s * 0.7, y0 + s * (L[3] * 0.9) + wob); g.stroke();
    }
    g.beginPath(); g.moveTo(-s * 0.5, s * 0.3); g.quadraticCurveTo(-s * 0.8, s * 1.1, -s * 0.3, s * 1.0); g.lineTo(s * 0.3, s * 1.0); g.quadraticCurveTo(s * 0.8, s * 1.1, s * 0.5, s * 0.3); g.closePath();
    inkPath(g, '#8b2f55', 4);                                                                       // the cape
    g.beginPath(); g.ellipse(0, s * 0.62, s * 0.34, s * 0.4, 0, 0, Math.PI * 2); inkPath(g, '#3a2860', 4);   // body
    g.beginPath(); g.ellipse(0, s * 0.18, s * 0.27, s * 0.25, 0, 0, Math.PI * 2); inkPath(g, '#e9d8f2', 4);   // face
    g.fillStyle = INK; g.beginPath(); g.arc(-s * 0.1, s * 0.12, s * 0.045, 0, Math.PI * 2); g.arc(s * 0.1, s * 0.12, s * 0.045, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-s * 0.15, s * 0.27); g.quadraticCurveTo(0, s * 0.2, s * 0.15, s * 0.27); g.strokeStyle = INK; g.lineWidth = 3.5; g.stroke();   // moustache
    key(g, s * 0.34, s * 0.55, s * 0.34, -0.5);
    g.restore();
  }

  // The Hush: a grey wisp curling out along the floor from (x0, y) toward the left, len 0..1 of maxLen long.
  function wisp(g, x0, y, maxLen, len, o) {
    var n = 22, L = maxLen * len;
    for (var pass = 0; pass < 2; pass++) {
      g.beginPath();
      for (var i = 0; i <= n; i++) {
        var u = i / n, x = x0 - L * u, ph = o.still ? 0 : o.t * 1.6;
        var yy = y - 6 - Math.sin(u * 9 + ph) * 9 * (1 - u * 0.3) - u * 14;
        if (i === 0) g.moveTo(x, yy); else g.lineTo(x, yy);
      }
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = pass === 0 ? 'rgba(88,96,112,0.9)' : 'rgba(150,158,174,0.95)';
      g.lineWidth = pass === 0 ? 17 : 10; g.stroke();
    }
    if (len > 0.1) { g.beginPath(); g.arc(x0 - L, y - 16 - (o.still ? 0 : Math.sin(o.t * 2) * 3), 11, 0, Math.PI * 2); g.fillStyle = 'rgba(150,158,174,0.95)'; g.fill(); g.strokeStyle = 'rgba(88,96,112,0.9)'; g.lineWidth = 4; g.stroke(); }
  }

  function door(g, x0, fy, w, h) {
    g.beginPath(); g.rect(x0, fy - h, w, h); inkPath(g, '#684234', 5);
    g.beginPath(); g.rect(x0 + w * 0.14, fy - h * 0.9, w * 0.72, h * 0.38); inkPath(g, '#5a372b', 3);
    g.beginPath(); g.rect(x0 + w * 0.14, fy - h * 0.46, w * 0.72, h * 0.38); inkPath(g, '#5a372b', 3);
    g.beginPath(); g.arc(x0 + w * 0.2, fy - h * 0.5, w * 0.05, 0, Math.PI * 2); inkPath(g, '#f0c24a', 3);
    g.fillStyle = '#15121f'; g.fillRect(x0 + 3, fy - 7, w - 6, 7);   // the gap under the door
  }

  function steamKey(g, cx, cy, s, a) {
    g.save(); g.globalAlpha = a; g.translate(cx, cy);
    g.beginPath(); g.arc(0, -s * 0.5, s * 0.45, 0, Math.PI * 2); g.rect(-s * 0.1, -s * 0.1, s * 0.2, s * 1.3); g.rect(s * 0.1, s * 0.7, s * 0.34, s * 0.18); g.rect(s * 0.1, s * 1.0, s * 0.26, s * 0.18);
    g.fillStyle = '#bde7ee'; g.fill();
    g.beginPath(); g.arc(0, -s * 0.5, s * 0.17, 0, Math.PI * 2); g.fillStyle = '#7fb6c6'; g.fill();
    g.strokeStyle = '#3d7e92'; g.lineWidth = 3; g.lineJoin = 'round';
    g.beginPath(); g.arc(0, -s * 0.5, s * 0.45, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.rect(-s * 0.1, -s * 0.1, s * 0.2, s * 1.3); g.stroke();
    g.restore();
  }

  function puff(g, x, y, r) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.arc(x + r * 0.9, y + r * 0.1, r * 0.8, 0, Math.PI * 2); g.arc(x - r * 0.8, y + r * 0.2, r * 0.7, 0, Math.PI * 2);
    g.fillStyle = '#bde7ee'; g.fill();
  }

  function burst(g, x, y, r) {
    g.beginPath();
    for (var i = 0; i < 16; i++) { var a = i / 16 * Math.PI * 2, rr = i % 2 ? r * 0.55 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    g.closePath(); inkPath(g, '#ffd27a', 4);
  }

  // A sprite or, if it has not loaded, an inked blob in its place.
  function kitten(g, o, name, cx, bottom, h, sx, sy, colour) {
    if (o.sprite(name, cx, bottom, h, sx, sy)) return;
    g.save(); g.translate(cx, bottom); g.scale(sx || 1, sy || 1);
    g.beginPath(); g.ellipse(0, -h * 0.4, h * 0.34, h * 0.4, 0, 0, Math.PI * 2); inkPath(g, colour || '#e87a2a', 5);
    g.restore();
  }

  // ---------- the six beats ----------
  function paint(g, W, H, beat, bu, o) {
    var fy = H * 0.72, FL = H * 0.855, t = o.t, focus = { x: W * 0.1, y: FL - H * 0.135 };   // fy: where the wall meets the floor; FL: the kittens' feet (above the caption strip)
    var bw = W * 0.3, bh = H * 0.15, bx = W * 0.34, rim = fy - bh;
    room(g, W, H, fy);

    if (beat === 0) {
      // Tiptoe past Mother: she sleeps in her basket, the pair cross the foreground on their toes.
      windowArch(g, W * 0.82, H * 0.3, W * 0.17, H * 0.42);
      jug(g, W * 0.9, fy + 4, H * 0.4, o);
      basket(g, bx, fy, bw, bh);
      mother(g, bx, rim + 4, H / 380 * 0.95, o);
      basketFront(g, bx, fy, bw, bh);
      var u = span(bu, 0, 1);
      var px = lerp(W * 0.1, W * 0.8, u), hop = o.still ? 0 : Math.abs(Math.sin(bu * 22)) * H * 0.014;
      kitten(g, o, SNEAK, px, FL - hop, H * 0.27, 1, 1);
      focus = { x: W * 0.1, y: FL - H * 0.135 };
    } else if (beat === 1) {
      // The dare: Button points at Old Tock and puffs his chest, pulls Bobbin out of the basket, Bobbin tugs his thimble and follows.
      clock(g, W * 0.87, fy + 4, H * 0.64, o);
      basket(g, bx, fy, bw, bh);
      mother(g, bx, rim + 4, H / 380 * 0.95, o);
      var out = span(bu, 0.3, 0.62), walk = span(bu, 0.78, 1);
      var bobX = lerp(bx, W * 0.42, out) + walk * W * 0.14, arcY = Math.sin(out * Math.PI) * H * 0.2;
      var bobY = lerp(rim + 6, FL, out) - arcY;
      if (out < 1) kitten(g, o, 'bobbin_hop', bobX, bobY, H * 0.27, 1, 1);
      basketFront(g, bx, fy, bw, bh);
      var pulse = o.still ? 1 : 1 + 0.05 * Math.sin(bu * Math.PI * 6) * (1 - span(bu, 0.45, 0.6));
      var butX = lerp(W * 0.6, W * 0.5, span(bu, 0.25, 0.6)) + walk * W * 0.14;
      // Button puffs his chest and points at Old Tock, then walks on.
      var step = o.still ? 1 : 1 + (Math.floor(t / 0.2) % 2);
      var pose = walk > 0 ? 'button_walk_' + step : (bu < 0.12 ? 'button_dare_1' : (bu < 0.32 ? 'button_dare_2' : 'button_dare_3'));
      kitten(g, o, pose, butX, FL, H * 0.27, 1, pulse, '#e87a2a');
      if (out >= 1) {
        var tug = o.still ? 0 : Math.sin(bu * 40) * 0.04 * (1 - walk);
        var pull = o.still || Math.floor(t / 0.2) % 2 ? 'bobbin_tug_1' : 'bobbin_tug_2';   // tugging his thimble on
        kitten(g, o, walk > 0 ? 'bobbin_flutter' : pull, bobX, FL - walk * H * 0.04, H * 0.27, 1, 1 + tug, '#f3ead8');
      }
      focus = { x: butX, y: FL - H * 0.15 };
    } else if (beat === 2) {
      // Twelve licks, three squash-and-pops: the pair shrink to a quarter while the jug grows into a white cliff.
      var scales = [1, 0.75, 0.56, 0.42], pops = window.BB_OPENING.POPS;
      var k = 0, sv = 1, squash = 0, popAt = -1;
      for (var i = 0; i < 3; i++) {
        var d = o.still ? (bu >= pops[i] ? 1 : 0) : span(bu, pops[i], pops[i] + 0.09);
        if (bu >= pops[i]) { k = i + 1; if (d < 1) popAt = i; }
        if (!o.still && d > 0 && d < 1) squash = Math.sin(d * Math.PI);
      }
      sv = scales[k];
      if (k > 0) { var dd = o.still ? 1 : span(bu, pops[k - 1], pops[k - 1] + 0.09); sv = lerp(scales[k - 1], scales[k], dd); }
      var pairH = H * 0.27 * sv, pairX = W * 0.36;
      var licks = o.still ? 0 : Math.abs(Math.sin(bu * Math.PI * 12 * 0.999)) * (bu < 0.95 ? 1 : 0);   // twelve strokes
      var jugH = (H * 0.42) / sv;
      jug(g, pairX + W * 0.07, fy + 4, jugH, o);
      kitten(g, o, licks > 0.5 ? 'rider_idle_4' : PAIR, pairX + licks * W * 0.012, FL, pairH, 1 + squash * 0.3, 1 - squash * 0.28);
      if (popAt >= 0 && !o.still) { var pd = span(bu, pops[popAt], pops[popAt] + 0.09); burst(g, pairX, FL - pairH * 0.55, H * (0.04 + 0.08 * pd)); }
      focus = { x: pairX, y: FL - pairH * 0.5 };
    } else if (beat === 3) {
      // The teapot on the shelf opens an eye; the Count, on a thread past the attic window, bows with the key.
      windowArch(g, W * 0.76, H * 0.3, W * 0.2, H * 0.5);
      shelf(g, W * 0.08, W * 0.56, H * 0.46, H * 0.04);
      // Mrs. Brewster dozes on the shelf, then opens her eyes.
      var eye = o.still ? 1 : span(bu, 0.1, 0.4);
      if (!o.sprite(eye < 0.5 ? 'brewster_doze' : 'brewster_awake', W * 0.3, H * 0.46, H * 0.36, 1, 1)) teapot(g, W * 0.3, H * 0.46, H * 0.36, 0, eye, false);
      var drop = o.still ? H * 0.34 : span(bu, 0.3, 0.6) * H * 0.34, bow = o.still ? 1 : span(bu, 0.62, 0.8) * (1 - span(bu, 0.9, 1) * 0.5);
      count(g, W * 0.76, 0, drop, H * 0.2, bow, o);
      kitten(g, o, PAIR, W * 0.5, FL, H * 0.2, 1, 1);
    } else if (beat === 4) {
      // The first grey wisp of the Hush curls under the door toward the basket.
      basket(g, W * 0.2, fy, W * 0.24, H * 0.13);
      mother(g, W * 0.2, fy - H * 0.13 + 4, H / 380 * 0.72, o);
      basketFront(g, W * 0.2, fy, W * 0.24, H * 0.13);
      door(g, W * 0.76, fy + 4, W * 0.14, H * 0.58);
      wisp(g, W * 0.76 + 4, fy + 2, W * 0.46, o.still ? 0.6 : 0.15 + 0.85 * ease(bu), o);
      kitten(g, o, SNEAK, W * 0.52, FL, H * 0.2, 1, 1);
    } else {
      // Mrs. Brewster puffs a steam key and points up.
      windowArch(g, W * 0.76, H * 0.3, W * 0.2, H * 0.5);
      shelf(g, W * 0.08, W * 0.56, H * 0.46, H * 0.04);
      var up = o.still ? 1 : span(bu, 0.4, 0.62);
      // Her spout is on the right in the pack's drawing: the steam leaves from there (fractions of her height, measured on the frame).
      var tp = o.sprite('brewster_puff', W * 0.3, H * 0.46, H * 0.36, 1, 1) ? { tipX: W * 0.3 + H * 0.36 * 0.36, tipY: H * 0.46 - H * 0.36 * 0.8 } : teapot(g, W * 0.3, H * 0.46, H * 0.36, up, 1, true);
      var rise = o.still ? 0.7 : span(bu, 0.4, 1), keyY = lerp(tp.tipY - H * 0.08, H * 0.12, rise), keyA = o.still ? 1 : span(bu, 0.42, 0.55) * (1 - span(bu, 0.93, 1));
      // a trail of puffs from the spout's tip up to the key, which is steam too (pale aqua, never white)
      if (rise > 0.02) for (var q = 0; q < 4; q++) { var qu = (q + 1) / 5; g.save(); g.globalAlpha = 0.9 * keyA * (1 - qu * 0.4); puff(g, tp.tipX + Math.sin(q * 1.7) * 6, lerp(tp.tipY, keyY, qu), H * 0.018 + q * 1.5); g.restore(); }
      steamKey(g, tp.tipX, keyY - H * 0.05, H * 0.07, keyA);
      kitten(g, o, 'rider_idle_4', W * 0.5, FL, H * 0.2, 1, 1);
    }
    return focus;
  }

  window.BB_OPENING = { paint: paint, BEATS: 6, POPS: [0.3, 0.55, 0.8] };
})();
