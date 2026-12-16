/* ملصق نص عربي داخل مشاهد A-Frame: يرسم النص على Canvas (يدعم تشكيل الحروف واتجاه RTL) */
(function () {
  if (!window.AFRAME || AFRAME.components["ar-label"]) return;
  var THREE = AFRAME.THREE, FONT = '"Baloo Bhaijaan 2","Tajawal",sans-serif';
  AFRAME.registerComponent("ar-label", {
    schema: { text: { type: "string" }, w: { default: 1 }, h: { default: 0.25 }, bg: { default: "#0B3C5D" }, fg: { default: "#ffffff" }, size: { default: 80 }, border: { default: "" } },
    init: function () {
      this.cv = document.createElement("canvas");
      this.tex = new THREE.CanvasTexture(this.cv);
      if ("colorSpace" in this.tex) this.tex.colorSpace = THREE.SRGBColorSpace; else this.tex.encoding = THREE.sRGBEncoding;
      this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: this.tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
      this.el.setObject3D("mesh", this.mesh);
      var self = this; if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { self.draw(); });
    },
    update: function () { this.mesh.scale.set(this.data.w, this.data.h, 1); this.draw(); },
    draw: function () {
      var d = this.data, W = 1024, H = Math.max(64, Math.round(1024 * d.h / d.w)), c = this.cv; c.width = W; c.height = H;
      var x = c.getContext("2d"); x.clearRect(0, 0, W, H);
      if (d.bg !== "none") {
        var r = Math.min(40, H / 2); x.fillStyle = d.bg; x.beginPath();
        x.moveTo(r, 0); x.arcTo(W, 0, W, H, r); x.arcTo(W, H, 0, H, r); x.arcTo(0, H, 0, 0, r); x.arcTo(0, 0, W, 0, r); x.closePath(); x.fill();
        if (d.border) { x.lineWidth = 12; x.strokeStyle = d.border; x.stroke(); }
      }
      x.fillStyle = d.fg; x.textAlign = "center"; x.textBaseline = "middle"; x.direction = "rtl";
      var lines = d.text.split("|"), fs = d.size; x.font = "800 " + fs + "px " + FONT;
      function mw() { return lines.reduce(function (m, l) { return Math.max(m, x.measureText(l).width); }, 0); }
      while ((mw() > W * 0.92 || fs * 1.25 * lines.length > H * 0.9) && fs > 16) { fs -= 2; x.font = "800 " + fs + "px " + FONT; }
      lines.forEach(function (l, i) { x.fillText(l, W / 2, H / 2 + (i - (lines.length - 1) / 2) * fs * 1.25); });
      this.tex.needsUpdate = true;
    }
  });
})();
