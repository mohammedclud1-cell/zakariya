/* مكتبة الرسوم: رسوم SVG أصلية بهوية «النوخذة الصغير» */
(function () {
  "use strict";
  var C = { deep: "#0B3C5D", sea: "#1B7F8C", wave: "#58B9C4", foam: "#E6F6F7", sand: "#F5E6C8", sandD: "#E8CF9E",
    sail: "#FFF9EF", coral: "#EF6A4C", gold: "#F2B33D", wood: "#8B5A3C", woodD: "#6B4129", ink: "#17323F", skin: "#C68B59", leaf: "#3E9B5A" };
  function g(x, y, s, flip, inner) {
    return '<g transform="translate(' + x + " " + y + ") scale(" + (s * (flip ? -1 : 1)) + " " + s + ')">' + inner + "</g>";
  }
  var A = {
    C: C,
    svg: function (inner, w, h, label) {
      w = w || 400; h = h || 220;
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="' + (label || "رسم توضيحي") +
        '" font-family="Tajawal, Baloo Bhaijaan 2, sans-serif">' + inner + "</svg>";
    },
    sky: function (w, h) { return '<rect width="' + (w || 400) + '" height="' + (h || 220) + '" fill="#EAF6F8"/>'; },
    water: function (y, w, h) {
      w = w || 400; h = h || 80;
      var d = "M0 " + y; for (var x = 0; x <= w; x += 40) d += " Q" + (x + 10) + " " + (y - 6) + " " + (x + 20) + " " + y + " T" + (x + 40) + " " + y;
      return '<path d="' + d + " V" + (y + h) + " H0Z" + '" fill="' + C.wave + '" opacity=".85"/><rect x="0" y="' + (y + 14) + '" width="' + w + '" height="' + h + '" fill="' + C.sea + '" opacity=".35"/>';
    },
    ground: function (y, w, color) { return '<rect x="0" y="' + y + '" width="' + (w || 400) + '" height="60" fill="' + (color || C.sand) + '"/>'; },
    label: function (x, y, t, size, color, weight) {
      return '<text x="' + x + '" y="' + y + '" font-size="' + (size || 18) + '" fill="' + (color || C.deep) + '" font-weight="' + (weight || 700) + '" text-anchor="middle">' + t + "</text>";
    },
    tag: function (x, y, t, bg) {
      return '<g><circle cx="' + x + '" cy="' + y + '" r="15" fill="' + (bg || C.gold) + '"/>' + '<text x="' + x + '" y="' + (y + 6) + '" font-size="17" fill="' + C.deep + '" font-weight="800" text-anchor="middle" font-family="Tajawal, sans-serif">' + t + "</text></g>";
    },
    arrow: function (x1, y1, x2, y2, color, w) {
      color = color || C.coral; w = w || 6;
      var ang = Math.atan2(y2 - y1, x2 - x1), hl = w * 3.2, hw = w * 2.2;
      var bx = x2 - Math.cos(ang) * hl, by = y2 - Math.sin(ang) * hl;
      var px = Math.sin(ang) * hw, py = -Math.cos(ang) * hw;
      return '<g><line x1="' + x1 + '" y1="' + y1 + '" x2="' + bx + '" y2="' + by + '" stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round"/>' +
        '<polygon points="' + x2 + "," + y2 + " " + (bx + px) + "," + (by + py) + " " + (bx - px) + "," + (by - py) + '" fill="' + color + '"/></g>';
    },
    /* سفينة شراعية (بوم) تتجه مقدمتها إلى اليسار افتراضيًا */
    dhow: function (x, y, s, flip, opt) {
      opt = opt || {};
      var hull = '<path d="M-78 -14 L-58 22 Q-48 32 -26 32 L44 32 Q62 30 66 8 L72 -6 L60 -4 Q20 2 -40 -2 Z" fill="' + C.wood + '" stroke="' + C.woodD + '" stroke-width="3"/>' +
        '<path d="M-60 6 L64 6" stroke="' + C.gold + '" stroke-width="3"/>' +
        '<rect x="-3" y="-100" width="6" height="100" fill="' + C.woodD + '"/>';
      var sail = opt.nosail ? "" : '<path d="M-2 -108 L58 -14 L-54 -12 Z" fill="' + C.sail + '" stroke="#d8cbb0" stroke-width="3"/><line x1="-12" y1="-120" x2="66" y2="-10" stroke="' + C.woodD + '" stroke-width="4"/>';
      return g(x, y, s || 1, flip, hull + sail);
    },
    boat: function (x, y, s, flip, color) { // قارب صغير
      return g(x, y, s || 1, flip, '<path d="M-40 -6 L-28 14 Q-20 20 0 20 L30 20 Q40 18 44 -6 Z" fill="' + (color || C.coral) + '" stroke="' + C.woodD + '" stroke-width="3"/><rect x="-2" y="-46" width="4" height="40" fill="' + C.woodD + '"/><path d="M2 -44 L30 -10 L2 -10Z" fill="' + C.sail + '" stroke="#d8cbb0" stroke-width="2"/>');
    },
    box: function (x, y, w, h) {
      w = w || 90; h = h || 60;
      return '<g><rect x="' + (x - w / 2) + '" y="' + (y - h) + '" width="' + w + '" height="' + h + '" rx="6" fill="' + C.gold + '" stroke="' + C.wood + '" stroke-width="4"/>' +
        '<path d="M' + (x - w / 2) + " " + (y - h) + " L" + (x + w / 2) + " " + y + " M" + (x + w / 2) + " " + (y - h) + " L" + (x - w / 2) + " " + y + '" stroke="' + C.wood + '" stroke-width="3" opacity=".6"/></g>';
    },
    crab: function (x, y, s) {
      var legs = ""; for (var i = -1; i <= 1; i += 2) for (var k = 0; k < 3; k++) legs += '<path d="M' + (i * 14) + " " + (2 + k * 4) + " q" + (i * 12) + " " + (-4 + k * 4) + " " + (i * 20) + " " + (6 + k * 3) + '" stroke="#C4472D" stroke-width="3" fill="none"/>';
      return g(x, y, s || 1, false, legs +
        '<ellipse cx="0" cy="2" rx="22" ry="14" fill="' + C.coral + '" stroke="#C4472D" stroke-width="2"/>' +
        '<path d="M-18 -8 q-14 -14 -4 -22 q4 10 10 8" fill="' + C.coral + '" stroke="#C4472D" stroke-width="2"/><path d="M18 -8 q14 -14 4 -22 q-4 10 -10 8" fill="' + C.coral + '" stroke="#C4472D" stroke-width="2"/>' +
        '<line x1="-6" y1="-10" x2="-7" y2="-20" stroke="#C4472D" stroke-width="2"/><line x1="6" y1="-10" x2="7" y2="-20" stroke="#C4472D" stroke-width="2"/>' +
        '<circle cx="-7" cy="-22" r="4" fill="#fff" stroke="' + C.ink + '"/><circle cx="7" cy="-22" r="4" fill="#fff" stroke="' + C.ink + '"/><circle cx="-7" cy="-22" r="1.8" fill="' + C.ink + '"/><circle cx="7" cy="-22" r="1.8" fill="' + C.ink + '"/>' +
        '<path d="M-6 6 q6 5 12 0" stroke="' + C.ink + '" stroke-width="2" fill="none"/>');
    },
    pearl: function (x, y, r) {
      r = r || 10;
      return '<g><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#F7F5F0" stroke="#d9d3c4" stroke-width="2"/><circle cx="' + (x - r * .35) + '" cy="' + (y - r * .35) + '" r="' + r * .3 + '" fill="#fff"/></g>';
    },
    ball: function (x, y, r) {
      r = r || 18;
      return '<g><circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#fff" stroke="' + C.ink + '" stroke-width="2.5"/><path d="M' + (x - r) + " " + y + " Q" + x + " " + (y - r * .6) + " " + (x + r) + " " + y + '" stroke="' + C.coral + '" stroke-width="4" fill="none"/><path d="M' + (x - r * .7) + " " + (y + r * .6) + " Q" + x + " " + (y + r * .1) + " " + (x + r * .7) + " " + (y + r * .6) + '" stroke="' + C.sea + '" stroke-width="4" fill="none"/></g>';
    },
    palm: function (x, y, s) {
      return g(x, y, s || 1, false, '<path d="M-4 0 Q-10 -50 4 -96 L10 -94 Q0 -50 6 0Z" fill="' + C.wood + '"/>' +
        ['M5 -96 q-40 -14 -58 6 q30 -6 58 -6', 'M5 -96 q40 -14 58 6 q-30 -6 -58 -6', 'M5 -96 q-24 -34 -50 -28 q28 6 50 28', 'M5 -96 q24 -34 50 -28 q-28 6 -50 28', 'M5 -96 q2 -30 -6 -44 q14 16 6 44'].map(function (d) { return '<path d="' + d + '" fill="' + C.leaf + '" stroke="#2c7a44" stroke-width="2"/>'; }).join("") +
        '<circle cx="0" cy="-90" r="5" fill="#8a5a2b"/><circle cx="10" cy="-88" r="5" fill="#8a5a2b"/>');
    },
    house: function (x, y, s) {
      return g(x, y, s || 1, false, '<rect x="-36" y="-56" width="72" height="56" fill="#F2E3C6" stroke="' + C.wood + '" stroke-width="3"/>' +
        '<rect x="-40" y="-64" width="80" height="10" fill="' + C.sandD + '" stroke="' + C.wood + '" stroke-width="3"/>' +
        '<rect x="-10" y="-30" width="20" height="30" rx="10" fill="' + C.wood + '"/><rect x="-28" y="-46" width="12" height="14" fill="' + C.sea + '"/><rect x="16" y="-46" width="12" height="14" fill="' + C.sea + '"/>' +
        '<rect x="-30" y="-82" width="16" height="20" fill="#F2E3C6" stroke="' + C.wood + '" stroke-width="2"/>');
    },
    lighthouse: function (x, y, s) {
      return g(x, y, s || 1, false, '<path d="M-18 0 L-12 -90 L12 -90 L18 0Z" fill="#fff" stroke="' + C.deep + '" stroke-width="3"/>' +
        '<path d="M-16 -30 L16 -30 L15 -46 L-15 -46Z M-14 -62 L14 -62 L13 -76 L-13 -76Z" fill="' + C.coral + '"/>' +
        '<rect x="-14" y="-108" width="28" height="18" fill="' + C.gold + '" stroke="' + C.deep + '" stroke-width="3"/><path d="M-18 -108 L0 -124 L18 -108Z" fill="' + C.deep + '"/>' +
        '<path d="M14 -100 L60 -112 L60 -88Z" fill="' + C.gold + '" opacity=".35"/>');
    },
    rock: function (x, y, s) { return g(x, y, s || 1, false, '<path d="M-30 0 Q-30 -26 -8 -30 Q14 -36 26 -18 Q34 -6 30 0Z" fill="#9AA5AB" stroke="#6d787e" stroke-width="3"/>'); },
    island: function (x, y, s) { return g(x, y, s || 1, false, '<ellipse cx="0" cy="0" rx="60" ry="16" fill="' + C.sandD + '"/>') + A.palm(x + 6 * (s || 1), y - 4, (s || 1) * .6); },
    gull: function (x, y, s) { return g(x, y, s || 1, false, '<path d="M-24 0 Q-12 -14 0 0 Q12 -14 24 0" stroke="' + C.ink + '" stroke-width="4" fill="none" stroke-linecap="round"/>'); },
    fish: function (x, y, s, flip) {
      return g(x, y, s || 1, flip, '<ellipse cx="0" cy="0" rx="22" ry="12" fill="' + C.gold + '" stroke="#c98a14" stroke-width="2"/><path d="M20 0 L36 -12 L36 12Z" fill="' + C.gold + '" stroke="#c98a14" stroke-width="2"/><circle cx="-12" cy="-3" r="3" fill="' + C.ink + '"/>');
    },
    /* شخص: pose = stand | push | pull | pullDown ; يواجه اليسار افتراضيًا */
    person: function (x, y, s, color, pose, flip) {
      color = color || C.sea; pose = pose || "stand";
      var arms = {
        stand: '<path d="M-6 -40 L-14 -18 M6 -40 L14 -18" stroke="' + C.skin + '" stroke-width="6" stroke-linecap="round"/>',
        push: '<path d="M-4 -42 L-30 -40 M2 -36 L-28 -30" stroke="' + C.skin + '" stroke-width="6" stroke-linecap="round"/>',
        pull: '<path d="M-2 -40 L-26 -34 M2 -34 L-24 -28" stroke="' + C.skin + '" stroke-width="6" stroke-linecap="round"/>',
        pullDown: '<path d="M-4 -44 L-14 -70 M4 -44 L-6 -68" stroke="' + C.skin + '" stroke-width="6" stroke-linecap="round"/>'
      }[pose];
      var lean = pose === "push" ? "rotate(-12)" : pose === "pull" ? "rotate(12)" : "";
      return g(x, y, s || 1, flip, '<g transform="' + lean + '">' +
        '<path d="M-6 -12 L-10 0 M6 -12 L10 0" stroke="' + C.ink + '" stroke-width="6" stroke-linecap="round"/>' +
        '<rect x="-12" y="-48" width="24" height="38" rx="9" fill="' + color + '"/>' + arms +
        '<circle cx="0" cy="-60" r="12" fill="' + C.skin + '"/><path d="M-12 -64 Q0 -80 12 -64 Q6 -70 0 -70 Q-6 -70 -12 -64Z" fill="#fff"/>' +
        '<circle cx="-5" cy="-60" r="1.8" fill="' + C.ink + '"/></g>');
    },
    cart: function (x, y, s, flip) {
      return g(x, y, s || 1, flip, '<path d="M-36 -40 L30 -40 L22 -10 L-30 -10Z" fill="' + C.wood + '" stroke="' + C.woodD + '" stroke-width="3"/>' +
        '<circle cx="-18" cy="-6" r="9" fill="' + C.ink + '"/><circle cx="14" cy="-6" r="9" fill="' + C.ink + '"/>' +
        A.pearl(-14, -46, 7) + A.pearl(0, -48, 8) + A.pearl(14, -46, 7) + '<line x1="30" y1="-40" x2="52" y2="-54" stroke="' + C.woodD + '" stroke-width="5" stroke-linecap="round"/>');
    },
    ruler: function (x, y, cm, px) {
      var s = '<rect x="' + x + '" y="' + y + '" width="' + (cm * px + 20) + '" height="34" rx="4" fill="#FCE9A8" stroke="' + C.wood + '" stroke-width="2"/>';
      for (var i = 0; i <= cm; i++) {
        var xx = x + 10 + i * px; s += '<line x1="' + xx + '" y1="' + y + '" x2="' + xx + '" y2="' + (y + 14) + '" stroke="' + C.ink + '" stroke-width="2"/>' +
          '<text x="' + xx + '" y="' + (y + 30) + '" font-size="13" text-anchor="middle" fill="' + C.ink + '">' + i + "</text>";
      }
      return s;
    },
    rope: function (x1, x2, y, color) {
      return '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="' + (color || C.wood) + '" stroke-width="9" stroke-linecap="round"/>' +
        '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#fff" stroke-width="2" stroke-dasharray="4 6" opacity=".6"/>';
    },
    motion: function (x, y, dir) { // خطوط حركة خلف جسم
      var s = ""; for (var i = 0; i < 3; i++) s += '<line x1="' + (x + dir * (8 + i * 2)) + '" y1="' + (y - 14 + i * 14) + '" x2="' + (x + dir * (34 + i * 6)) + '" y2="' + (y - 14 + i * 14) + '" stroke="' + C.deep + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
      return s;
    },
    panel: function (x, w, n) { return '<rect x="' + x + '" y="6" width="' + w + '" height="208" rx="12" fill="none" stroke="' + C.wave + '" stroke-width="3"/>' + A.tag(x + 22, 28, n); }
  };

  /* رسوم أسئلة الاختبار التشخيصي */
  var F = {};
  F[1] = function () { return A.svg(A.sky() + A.ground(170) + A.box(200, 172, 120, 80) + A.crab(200, 78, 1.3) + A.pearl(300, 160, 12) + A.palm(70, 172, .9), 400, 220, "سلطعون فوق صندوق"); };
  F[2] = function () {
    var p = function (ox, ballX) { return A.palm(ox + 40, 180, .7) + A.house(ox + 150, 180, .8) + A.ball(ballX, 166, 14); };
    return A.svg(A.sky() + A.ground(180) + p(0, 68) + p(205, 205 + 103) + A.panel(4, 192, "1") + A.panel(204, 192, "2"), 400, 220, "الكرة بجانب النخلة ثم بجانب البيت");
  };
  F[3] = function () { return A.svg(A.sky() + A.water(150) + A.ground(150, 110) + A.house(55, 150, .7) + A.rock(125, 158, .6) + A.island(340, 158, .9) + A.dhow(215, 150, .65, true) + A.motion(158, 110, -1) + A.label(55, 205, "الميناء", 15) + A.label(340, 205, "الجزيرة", 15), 400, 220, "سفينة تبحر من الميناء إلى الجزيرة"); };
  F[4] = function () {
    var seats = ""; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3, sx = 200 + Math.cos(a) * 70, sy = 110 + Math.sin(a) * 34; seats += '<line x1="200" y1="70" x2="' + sx + '" y2="' + (sy - 10) + '" stroke="' + C.wood + '" stroke-width="2"/><rect x="' + (sx - 10) + '" y="' + (sy - 10) + '" width="20" height="16" rx="4" fill="' + [C.coral, C.gold, C.sea][i % 3] + '"/>'; }
    return A.svg(A.sky() + A.ground(185) + '<rect x="196" y="60" width="8" height="125" fill="' + C.wood + '"/><path d="M140 70 L200 34 L260 70Z" fill="' + C.coral + '"/>' + seats +
      '<ellipse cx="200" cy="112" rx="110" ry="54" fill="none" stroke="' + C.deep + '" stroke-width="3" stroke-dasharray="8 8"/>' + A.arrow(300, 96, 306, 120, C.deep, 4), 400, 220, "أرجوحة دوّارة");
  };
  F[5] = function () { return A.svg(A.sky() + A.ground(180) + A.cart(170, 180, 1.2) + A.person(260, 180, 1.3, C.sea, "push") + A.arrow(120, 120, 60, 120, C.coral, 6), 400, 220, "ولد يُبعد العربة عنه"); };
  F[6] = function () { return A.svg(A.sky() + A.ground(170, 400, "#8FCB7A") + A.ball(200, 152, 20) + '<rect x="40" y="90" width="8" height="80" fill="#fff"/><rect x="40" y="90" width="80" height="8" fill="#fff"/><rect x="112" y="90" width="8" height="80" fill="#fff"/>', 400, 220, "كرة ساكنة على العشب"); };
  F[7] = function () { return A.svg(A.sky() + A.arrow(300, 110, 90, 110, C.coral, 14), 400, 220, "سهم"); };
  F[8] = function () { return A.svg(A.sky() + '<line x1="60" y1="40" x2="60" y2="190" stroke="' + C.deep + '" stroke-width="3" stroke-dasharray="6 6"/>' + A.rope(60, 340, 80) + A.rope(60, 210, 150) + A.tag(30, 80, "أ") + A.tag(30, 150, "ب"), 400, 220, "حبلان"); };
  F[9] = function () {
    return A.svg(A.sky() + A.water(40, 400, 200) + '<line x1="360" y1="40" x2="360" y2="215" stroke="' + C.coral + '" stroke-width="4" stroke-dasharray="10 6"/>' + A.label(360, 30, "خط البداية", 14, C.coral) +
      A.boat(110, 90, 1) + A.boat(270, 170, 1) + A.tag(110, 128, "أ") + A.tag(270, 208 - 2, "ب"), 400, 220, "قاربان");
  };
  F[11] = function () { return A.svg(A.sky() + A.water(150, 400, 80) + A.dhow(200, 150, .9) + A.gull(205, 30, 1) + A.fish(150, 196, .9) + A.label(330, 40, "النورس", 14) + A.label(70, 200, "السمكة", 14), 400, 220, "سفينة ونورس وسمكة"); };
  F[12] = function () {
    var p = function (ox, bx) { return A.rock(ox + 22, 178, .35) + A.lighthouse(ox + 50, 175, .9) + A.boat(bx, 168, .8); };
    return A.svg(A.sky() + A.water(150, 400, 80) + p(0, 100) + p(205, 205 + 152) + A.panel(4, 192, "1") + A.panel(204, 192, "2"), 400, 220, "قارب ومنارة في صورتين");
  };
  F[13] = function () {
    return A.svg(A.sky() + A.water(160, 400, 70) + '<rect x="0" y="150" width="60" height="70" fill="' + C.wood + '"/>' + A.dhow(220, 160, 1.1, false, { nosail: true }) +
      A.person(150, 132, .9, C.coral, "stand") + A.arrow(170, 92, 270, 92, C.deep, 4) + '<g opacity=".5">' + A.person(280, 132, .9, C.coral, "stand") + "</g>", 400, 220, "بحّار يمشي على سطح سفينة واقفة");
  };
  F[14] = function () {
    return A.svg(A.sky() + '<rect x="150" y="14" width="100" height="10" fill="' + C.wood + '"/><line x1="200" y1="22" x2="200" y2="170" stroke="' + C.ink + '" stroke-width="3"/><circle cx="200" cy="170" r="18" fill="' + C.gold + '" stroke="' + C.wood + '" stroke-width="3"/>' +
      '<g opacity=".35"><line x1="200" y1="22" x2="125" y2="155" stroke="' + C.ink + '" stroke-width="3"/><circle cx="125" cy="155" r="18" fill="' + C.gold + '"/><line x1="200" y1="22" x2="275" y2="155" stroke="' + C.ink + '" stroke-width="3"/><circle cx="275" cy="155" r="18" fill="' + C.gold + '"/></g>' +
      '<path d="M120 190 Q200 222 280 190" stroke="' + C.coral + '" stroke-width="4" fill="none"/>' + A.arrow(250, 202, 284, 188, C.coral, 4) + A.arrow(150, 202, 116, 188, C.coral, 4), 400, 220, "رقّاص ساعة");
  };
  F[15] = function () {
    return A.svg(A.sky() + '<rect x="0" y="190" width="400" height="30" fill="' + C.wood + '"/><rect x="236" y="20" width="8" height="170" fill="' + C.woodD + '"/>' +
      '<path d="M244 30 L330 120 L244 120Z" fill="' + C.sail + '" stroke="#d8cbb0" stroke-width="3"/>' + A.arrow(300, 70, 300, 30, C.sea, 4) +
      '<path d="M240 22 Q200 30 160 110" stroke="' + C.wood + '" stroke-width="4" fill="none"/>' + A.person(160, 190, 1.2, C.sea, "pullDown", true), 400, 220, "بحّار يشد حبل الشراع");
  };
  F[17] = function () {
    return A.svg(A.sky() + A.water(30, 400, 200) + A.island(50, 130, .8) + A.dhow(250, 150, .6) +
      A.arrow(250, 50, 250, 14, C.deep, 5) + A.tag(274, 26, "أ") + A.arrow(310, 120, 370, 120, C.deep, 5) + A.tag(370, 96, "ب") +
      A.arrow(250, 170, 250, 210, C.deep, 5) + A.tag(276, 200, "ج") + A.arrow(190, 120, 130, 120, C.deep, 5) + A.tag(130, 96, "د"), 400, 220, "سفينة وجزيرة وأربعة أسهم");
  };
  F[18] = function () {
    var px = 34, x0 = 40;
    return A.svg(A.sky() + A.ruler(x0, 168, 10, px) + A.rope(x0 + 10 + 3 * px, x0 + 10 + 8 * px, 70) + A.rope(x0 + 10, x0 + 10 + 6 * px, 130) +
      '<line x1="' + (x0 + 10 + 3 * px) + '" y1="80" x2="' + (x0 + 10 + 3 * px) + '" y2="168" stroke="' + C.wave + '" stroke-dasharray="4 4"/><line x1="' + (x0 + 10 + 8 * px) + '" y1="80" x2="' + (x0 + 10 + 8 * px) + '" y2="168" stroke="' + C.wave + '" stroke-dasharray="4 4"/>' +
      '<line x1="' + (x0 + 10 + 6 * px) + '" y1="140" x2="' + (x0 + 10 + 6 * px) + '" y2="168" stroke="' + C.wave + '" stroke-dasharray="4 4"/>' +
      A.tag(x0 + 10 + 3 * px - 30, 70, "أ") + A.tag(x0 - 10, 130, "ب"), 400, 220, "حبلان على مسطرة");
  };
  A.figure = function (n) { return F[n] ? F[n]() : ""; };
  window.Art = A;
})();
