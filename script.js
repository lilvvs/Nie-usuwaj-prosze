(function () {
  "use strict";

  var TAU = Math.PI * 2;

  var BG = "#050505";
  var BG_MID = "#0b0509";

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(a, b, x) {
    var t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hexToHsl(hex) {
    var r = parseInt(hex.substr(1, 2), 16) / 255;
    var g = parseInt(hex.substr(3, 2), 16) / 255;
    var b = parseInt(hex.substr(5, 2), 16) / 255;
    var max = Math.max(r, g, b);
    var min = Math.min(r, g, b);
    var h = 0;
    var s = 0;
    var l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
    }
    return [h, s, l];
  }

  function hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360;
    var c = (1 - Math.abs(2 * l - 1)) * s;
    var x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    var m = l - c / 2;
    var r = 0;
    var g = 0;
    var b = 0;
    if (h < 60) { r = c; g = x; }
    else if (h < 120) { r = x; g = c; }
    else if (h < 180) { g = c; b = x; }
    else if (h < 240) { g = x; b = c; }
    else if (h < 300) { r = x; b = c; }
    else { r = c; b = x; }
    var to = function (v) {
      return ("0" + Math.round((v + m) * 255).toString(16)).slice(-2);
    };
    return "#" + to(r) + to(g) + to(b);
  }

  function hexToRgb01(hex) {
    return [
      parseInt(hex.substr(1, 2), 16) / 255,
      parseInt(hex.substr(3, 2), 16) / 255,
      parseInt(hex.substr(5, 2), 16) / 255
    ];
  }

  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    var c1 = 0.72;
    var c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  var FONT_STACK =
    '"Cormorant Garamond","Iowan Old Style","Palatino Linotype",Palatino,' +
    '"Book Antiqua","Noto Serif","Noto Serif Display",Georgia,"Times New Roman",' +
    '"Noto Naskh Arabic","Noto Sans Arabic","Noto Serif JP","Yu Mincho",' +
    '"Hiragino Mincho ProN","Noto Serif KR","Noto Serif SC",' +
    '"Noto Sans Devanagari","Noto Sans Thai","Noto Sans Hebrew",serif';

  var CONFIG = {
    seed: 14022026,

    glow: 1,

    view: {
      widthFill: 0.92,
      heightFill: 0.8,
      halfWidth: 2,
      halfHeight: 1.8,
      compositionCenterY: 0.26,
      mobileCenterY: -0.18,
      maxDpr: 1,

      renderScale: 0.9,

      maxPixels: 320000,

      contentHalfWidth: 1.1,
      contentTop: 1.45,
      contentBottom: 0.95
    },

    text: {
      referenceScale: 270,
      minSize: 5,
      maxSize: 13,
      maxPhraseWidth: 150,
      densityAreaDivisor: 520,
      minFragments: 800,
      maxFragments: 3200,
      lowPowerFactor: 0.65,

      grain: 0.6,
      brightness: 1,

      snapRatio: 0.35
    },

    camera: {
      start: 1.2,
      end: 4.3,
      pitch: 0.66,
      yaw: 0.24
    },

    flower: {
      centerY: 0.5,

      openSpread: 1.05,
      shapeExp: 0.5,
      bud: {
        baseY: 0.03,
        height: 0.66,
        radius: 0.155,
        wrap: 0.8
      },

      layers: [
        { count: 9, length: 0.58, width: 0.27, cup: -0.03, tilt: -0.06, z: -0.1, base: 0.42 },
        { count: 8, length: 0.52, width: 0.245, cup: 0.02, tilt: -0.02, z: -0.05, base: 0.33 },
        { count: 7, length: 0.46, width: 0.225, cup: 0.07, tilt: 0.02, z: 0.02, base: 0.25 },
        { count: 6, length: 0.4, width: 0.2, cup: 0.12, tilt: 0.05, z: 0.09, base: 0.17 },
        { count: 5, length: 0.32, width: 0.165, cup: 0.17, tilt: 0.08, z: 0.16, base: 0.1 },
        { count: 4, length: 0.24, width: 0.135, cup: 0.2, tilt: 0.1, z: 0.23, base: 0 }
      ]
    },

    stem: {
      length: 1.1,
      width: 0.07,
      particles: 330,
      bend: 0.06
    },

    leaves: [
      { t: 0.3, side: 1, angle: 0.62, length: 0.36, width: 0.115, particles: 70 },
      { t: 0.55, side: -1, angle: 0.52, length: 0.32, width: 0.105, particles: 62 },
      { t: 0.76, side: 1, angle: 0.38, length: 0.27, width: 0.095, particles: 54 }
    ],

    timing: {

      bloomStart: 2.2,
      bloomEnd: 3.1,
      settleEnd: 4.3,
      tightenDuration: 1,
      tightenGather: 0.08,
      tightenDarken: 0.22
    },

    projection: {
      perspective: 0.18
    },

    colors: {
      pinks: [
        "#f7afc4", "#ec97b4", "#de819f", "#d06d8d", "#c0597a", "#ad4566",
        "#9a3354", "#852640", "#701a31", "#5c1022", "#4a0816", "#f4a4bd",
        "#c0597a", "#ad4566", "#ffcbdd", "#ffb6cc"
      ],
      greens: [
        "#d4ffe5", "#a9f5c6", "#83e9ad", "#5fd996", "#40c47c",
        "#2cac68", "#1e9056", "#147546", "#b8f5d1", "#6fe2a3"
      ],

      core: [
        "#fff6c2", "#ffe98a", "#ffd94f", "#f7c62e", "#e8b21a", "#d29c0e",
        "#fff0a8", "#ffdf6e"
      ],

      thorn: ["#6b2230", "#4a1420", "#8a2c3c", "#2f0a12"],
      anther: ["#8a2c20", "#b8432c", "#d9a13a", "#f2c14e", "#e0b04a"],

      glow: [0.62, 0.18, 0.35]
    }
  };

  var FONT_MIN = 5;
  var FONT_MAX = 30;
  var FONT_STEP = 3;
  var FONT_WEIGHTS = [400, 700];
  var fontTable = null;

  function buildFontTable() {
    fontTable = [];
    for (var size = FONT_MIN; size <= FONT_MAX + 0.001; size += FONT_STEP) {
      var row = [];
      for (var w = 0; w < FONT_WEIGHTS.length; w++) {
        row.push(FONT_WEIGHTS[w] + " " + size.toFixed(1) + "px " + FONT_STACK);
      }
      fontTable.push(row);
    }
  }

  function fontFor(size, weightIndex) {
    var idx = Math.round((size - FONT_MIN) / FONT_STEP);
    if (idx >= 0 && idx < fontTable.length) {
      return fontTable[idx][Math.min(weightIndex, FONT_WEIGHTS.length - 1)];
    }

    var weight = FONT_WEIGHTS[Math.min(weightIndex, FONT_WEIGHTS.length - 1)];
    return weight + " " + size.toFixed(1) + "px " + FONT_STACK;
  }

  function quantizedSize(size) {
    return FONT_MIN + Math.round((size - FONT_MIN) / FONT_STEP) * FONT_STEP;
  }

  class GlyphAtlas {
    constructor(size) {
      this.size = size;
      this.canvas = document.createElement("canvas");
      this.canvas.width = size;
      this.canvas.height = size;
      this.ctx = this.canvas.getContext("2d");
      this.ctx.textAlign = "left";
      this.ctx.textBaseline = "middle";
      this.entries = new Map();
      this.pending = [];
      this.x = 2;
      this.y = 2;
      this.rowH = 0;
    }

    get(text, sizePx, weightIndex) {
      var key = weightIndex + "|" + sizePx + "|" + text;
      var e = this.entries.get(key);
      if (e) return e;

      var ctx = this.ctx;
      ctx.font = fontFor(sizePx, weightIndex);
      var w = Math.ceil(ctx.measureText(text).width) + 4;
      var h = Math.ceil(sizePx * 1.5) + 4;
      if (this.x + w > this.size - 2) {
        this.x = 2;
        this.y += this.rowH + 1;
        this.rowH = 0;
      }
      if (this.y + h > this.size - 2) return null;

      ctx.fillStyle = "#fff";
      ctx.fillText(text, this.x + 2, this.y + h / 2);

      e = {
        x: this.x,
        y: this.y,
        w: w,
        h: h,
        u0: this.x / this.size,
        v0: this.y / this.size,
        u1: (this.x + w) / this.size,
        v1: (this.y + h) / this.size
      };
      this.entries.set(key, e);
      this.pending.push(e);
      this.x += w + 1;
      if (h > this.rowH) this.rowH = h;
      return e;
    }
  }

  class WebGLRenderer {
    constructor(canvas) {
      var gl = canvas.getContext("webgl", {
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: true
      });
      if (!gl) throw new Error("webgl unavailable");
      this.gl = gl;
      this.isGL = true;
      this.dpr = 1;
      this.atlas = new GlyphAtlas(2048);
      this.colorCache = new Map();
      this.vertexData = new Float32Array(4096 * 6 * 8);
      this.vertexCount = 0;
      this.initGL();
    }

    initGL() {
      var gl = this.gl;
      var compile = function (type, src) {
        var sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        return sh;
      };
      var vs = [
        "attribute vec2 a_pos;",
        "attribute vec2 a_uv;",
        "attribute vec4 a_color;",
        "uniform vec2 u_res;",
        "varying vec2 v_uv;",
        "varying vec4 v_color;",
        "void main() {",
        "  v_uv = a_uv;",
        "  v_color = a_color;",
        "  vec2 p = a_pos / u_res * 2.0 - 1.0;",
        "  gl_Position = vec4(p.x, -p.y, 0.0, 1.0);",
        "}"
      ].join("\n");
      var fs = [
        "precision mediump float;",
        "uniform sampler2D u_tex;",
        "varying vec2 v_uv;",
        "varying vec4 v_color;",
        "void main() {",
        "  float a = texture2D(u_tex, v_uv).a * v_color.a;",
        "  gl_FragColor = vec4(v_color.rgb * a, a);",
        "}"
      ].join("\n");
      var prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      this.program = prog;
      this.aPos = gl.getAttribLocation(prog, "a_pos");
      this.aUv = gl.getAttribLocation(prog, "a_uv");
      this.aColor = gl.getAttribLocation(prog, "a_color");
      this.uRes = gl.getUniformLocation(prog, "u_res");
      this.uTex = gl.getUniformLocation(prog, "u_tex");

      this.buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.vertexData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this.aPos);
      gl.vertexAttribPointer(this.aPos, 2, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(this.aUv);
      gl.vertexAttribPointer(this.aUv, 2, gl.FLOAT, false, 32, 8);
      gl.enableVertexAttribArray(this.aColor);
      gl.vertexAttribPointer(this.aColor, 4, gl.FLOAT, false, 32, 16);

      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(
        gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE,
        this.atlas.canvas
      );
      gl.uniform1i(this.uTex, 0);

      this.atlas.ctx.fillStyle = "#fff";
      this.atlas.ctx.fillRect(0, 0, 2, 2);
      this.whiteU = 1 / this.atlas.size;
      this.whiteV = 1 / this.atlas.size;
      gl.texSubImage2D(
        gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE,
        this.atlas.ctx.getImageData(0, 0, 2, 2)
      );

      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0, 0, 0, 0);
    }

    resize(w, h, dpr) {
      this.dpr = dpr;
      var gl = this.gl;
      gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
      gl.uniform2f(this.uRes, gl.canvas.width, gl.canvas.height);
    }

    rgb(hex) {
      var c = this.colorCache.get(hex);
      if (!c) {
        c = [
          parseInt(hex.substr(1, 2), 16) / 255,
          parseInt(hex.substr(3, 2), 16) / 255,
          parseInt(hex.substr(5, 2), 16) / 255
        ];
        this.colorCache.set(hex, c);
      }
      return c;
    }

    begin() {
      var gl = this.gl;
      gl.clear(gl.COLOR_BUFFER_BIT);
      this.vertexCount = 0;
      this.uploadAtlas();
    }

    uploadAtlas() {
      var pending = this.atlas.pending;
      if (!pending.length) return;
      var gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      for (var i = 0; i < pending.length; i++) {
        var e = pending[i];
        var data = this.atlas.ctx.getImageData(e.x, e.y, e.w, e.h);
        gl.texSubImage2D(
          gl.TEXTURE_2D, 0, e.x, e.y, gl.RGBA, gl.UNSIGNED_BYTE, data
        );
      }
      pending.length = 0;
    }

    ensure(vertices) {
      if ((this.vertexCount + vertices) * 8 > this.vertexData.length) this.grow();
    }

    emit(x, y, u, v, r, g, b, a) {
      var d = this.vertexData;
      var i = this.vertexCount * 8;
      d[i] = x;
      d[i + 1] = y;
      d[i + 2] = u;
      d[i + 3] = v;
      d[i + 4] = r;
      d[i + 5] = g;
      d[i + 6] = b;
      d[i + 7] = a;
      this.vertexCount++;
    }

    backdrop(cx, cy, radius) {
      var glow = CONFIG.glow;
      if (glow <= 0) return;
      var dpr = this.dpr;
      var u = this.whiteU;
      var v = this.whiteV;
      var px = cx * dpr;
      var py = cy * dpr;
      var pr = radius * dpr;
      var gc = CONFIG.colors.glow;
      var ca = Math.min(1, 0.16 * glow);
      var segments = 40;
      this.ensure(segments * 3);
      for (var i = 0; i < segments; i++) {
        var a0 = (i / segments) * TAU;
        var a1 = ((i + 1) / segments) * TAU;
        this.emit(px, py, u, v, gc[0], gc[1], gc[2], ca);
        this.emit(px + Math.cos(a0) * pr, py + Math.sin(a0) * pr, u, v, 0, 0, 0, 0);
        this.emit(px + Math.cos(a1) * pr, py + Math.sin(a1) * pr, u, v, 0, 0, 0, 0);
      }
    }

    text(text, sizePx, weightIndex, color, alpha, x, y, dirX, dirY) {
      var e = this.atlas.get(text, quantizedSize(sizePx), weightIndex);
      if (!e) return;
      this.ensure(6);

      var d = this.vertexData;
      var i = this.vertexCount * 8;
      var dpr = this.dpr;
      var hw = (e.w / 2) * dpr;
      var hh = (e.h / 2) * dpr;
      var cx = x * dpr;
      var cy = y * dpr;
      var c = dirX;
      var s = dirY;
      var rgb = this.rgb(color);
      var r = rgb[0];
      var g = rgb[1];
      var b = rgb[2];

      var lx = [-hw, hw, hw, -hw];
      var ly = [-hh, -hh, hh, hh];
      var uu = [e.u0, e.u1, e.u1, e.u0];
      var vv = [e.v0, e.v0, e.v1, e.v1];
      var order = [0, 1, 2, 0, 2, 3];
      for (var k = 0; k < 6; k++) {
        var o = order[k];
        d[i++] = cx + lx[o] * c - ly[o] * s;
        d[i++] = cy + lx[o] * s + ly[o] * c;
        d[i++] = uu[o];
        d[i++] = vv[o];
        d[i++] = r;
        d[i++] = g;
        d[i++] = b;
        d[i++] = alpha;
      }
      this.vertexCount += 6;
    }

    grow() {
      var next = new Float32Array(this.vertexData.length * 2);
      next.set(this.vertexData);
      this.vertexData = next;
      var gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferData(gl.ARRAY_BUFFER, this.vertexData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(this.aPos);
      gl.vertexAttribPointer(this.aPos, 2, gl.FLOAT, false, 32, 0);
      gl.enableVertexAttribArray(this.aUv);
      gl.vertexAttribPointer(this.aUv, 2, gl.FLOAT, false, 32, 8);
      gl.enableVertexAttribArray(this.aColor);
      gl.vertexAttribPointer(this.aColor, 4, gl.FLOAT, false, 32, 16);
    }

    end() {
      if (!this.vertexCount) return;
      var gl = this.gl;
      gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        0,
        this.vertexData.subarray(0, this.vertexCount * 8)
      );
      gl.drawArrays(gl.TRIANGLES, 0, this.vertexCount);
    }
  }

  class CanvasRenderer {
    constructor(ctx) {
      this.ctx = ctx;
      this.isGL = false;
      this.dpr = 1;
      this.font = "";
      this.color = "";
    }

    resize(w, h, dpr) {
      this.dpr = dpr;
      this.font = "";
      this.color = "";
    }

    begin() {
      var ctx = this.ctx;
      ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      ctx.clearRect(0, 0, ctx.canvas.width / this.dpr, ctx.canvas.height / this.dpr);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
    }

    backdrop(cx, cy, radius) {
      var glow = CONFIG.glow;
      if (glow <= 0) return;
      var ctx = this.ctx;
      var gc = CONFIG.colors.glow;
      var rgb =
        Math.round(gc[0] * 255) + "," + Math.round(gc[1] * 255) + "," + Math.round(gc[2] * 255);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
      g.addColorStop(0, "rgba(" + rgb + "," + Math.min(1, 0.2 * glow) + ")");
      g.addColorStop(0.55, "rgba(" + rgb + "," + Math.min(1, 0.09 * glow) + ")");
      g.addColorStop(1, "rgba(" + rgb + ",0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }

    text(text, sizePx, weightIndex, color, alpha, x, y, dirX, dirY) {
      var ctx = this.ctx;
      var font = fontFor(sizePx, weightIndex);
      if (font !== this.font) {
        ctx.font = font;
        this.font = font;
      }
      if (color !== this.color) {
        ctx.fillStyle = color;
        this.color = color;
      }
      ctx.globalAlpha = alpha;
      var d = this.dpr;
      ctx.setTransform(
        d * dirX, d * dirY, -d * dirY, d * dirX, d * x, d * y
      );
      ctx.fillText(text, 0, 0);
    }

    end() {
      this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    }
  }

  class View {
    constructor(canvas, hero) {
      this.canvas = canvas;
      this.hero = hero;
      this.w = 0;
      this.h = 0;
      this.dpr = 1;
      this.scale = 1;
      this.originX = 0;
      this.originY = 0;
      this.baseOriginY = 0;
      this.sizeFactor = 1;

      this.textScale = 1;
      this.lowPower = false;

      this.pitch = 0;
      this.yaw = 0;
      this.cp = 1;
      this.sp = 0;
      this.cy = 1;
      this.sy = 0;
    }

    setCamera(pitch, yaw) {
      this.pitch = pitch;
      this.yaw = yaw;
      this.cp = Math.cos(pitch);
      this.sp = Math.sin(pitch);
      this.cy = Math.cos(yaw);
      this.sy = Math.sin(yaw);
    }

    resize() {
      var rect = this.hero.getBoundingClientRect();
      var heroW = Math.max(1, rect.width);
      var heroH = Math.max(1, rect.height);
      this.heroW = heroW;
      this.heroH = heroH;

      this.scale = Math.max(
        60,
        Math.min(
          (heroW * CONFIG.view.widthFill) / CONFIG.view.halfWidth,
          (heroH * CONFIG.view.heightFill) / CONFIG.view.halfHeight
        )
      );

      var pad = 24;
      var boxW = Math.min(
        heroW,
        2 * CONFIG.view.contentHalfWidth * this.scale + pad
      );
      var boxH = Math.min(
        heroH,
        (CONFIG.view.contentTop + CONFIG.view.contentBottom) * this.scale + pad
      );

      var cap = this.lowPower ? 1 : CONFIG.view.maxDpr;
      var dprCap =
        Math.min(window.devicePixelRatio || 1, cap) * CONFIG.view.renderScale;
      var budgetDpr = Math.sqrt(
        CONFIG.view.maxPixels / Math.max(1, boxW * boxH)
      );
      this.dpr = Math.max(0.5, Math.min(dprCap, budgetDpr));

      var heroOriginY =
        heroH / 2 +
        (heroW < 720 ? CONFIG.view.mobileCenterY : CONFIG.view.compositionCenterY) *
          this.scale;
      var left = (heroW - boxW) / 2;

      var originInBox = CONFIG.view.contentTop * this.scale + pad / 2;
      var top = clamp(heroOriginY - originInBox, 0, heroH - boxH);

      this.w = boxW;
      this.h = boxH;
      this.originX = heroW / 2 - left;
      this.baseOriginY = heroOriginY - top;
      this.originY = this.baseOriginY;

      this.canvas.width = Math.round(this.w * this.dpr);
      this.canvas.height = Math.round(this.h * this.dpr);
      this.canvas.style.width = this.w + "px";
      this.canvas.style.height = this.h + "px";
      this.canvas.style.left = left + "px";
      this.canvas.style.top = top + "px";
      this.canvas.style.right = "auto";
      this.canvas.style.bottom = "auto";

      this.sizeFactor = clamp(
        0.55 + 0.45 * (this.scale / CONFIG.text.referenceScale),
        0.72,
        1.2
      );
    }
  }

  class TranslationManager {
    constructor(data) {
      this.data = data;
      this.love = data.love;
      this.growth = data.growth && data.growth.length ? data.growth : data.love;
      this.widths = new Map();
      this.shortLove = this.love.slice();
      this.baseShortLove = this.shortLove;
      this.ctx = null;
    }

    measure(ctx) {
      this.ctx = ctx;
      ctx.save();
      ctx.font = "400 10px " + FONT_STACK;
      var i;
      for (i = 0; i < this.love.length; i++) {
        this.widths.set(this.love[i].text, ctx.measureText(this.love[i].text).width / 10);
      }
      for (i = 0; i < this.growth.length; i++) {
        this.widths.set(this.growth[i].text, ctx.measureText(this.growth[i].text).width / 10);
      }
      ctx.restore();

      var self = this;
      var short = this.love.filter(function (item) {
        return self.width(item.text) <= 5.6;
      });
      if (short.length > 12) this.shortLove = short;
      this.baseShortLove = this.shortLove;
    }

    width(text) {
      var w = this.widths.get(text);
      if (w !== undefined) return w;
      if (this.ctx) {
        this.ctx.save();
        this.ctx.font = "400 10px " + FONT_STACK;
        w = this.ctx.measureText(text).width / 10;
        this.ctx.restore();
        this.widths.set(text, w);
        return w;
      }
      return text.length * 0.5;
    }

    setPhrase(text) {
      var phrase = (text || "").trim();
      if (!phrase) {
        this.love = this.data.love;
        this.shortLove = this.baseShortLove;
      } else {
        this.love = [{ lang: "Custom", text: phrase, script: "Latin" }];
        this.shortLove = this.love;
      }
    }

    pickLove(rng, short) {
      var pool = short ? this.shortLove : this.love;
      return pool[(rng() * pool.length) | 0];
    }

    pickGrowth(rng) {
      return this.growth[(rng() * this.growth.length) | 0];
    }
  }

  class TextParticle {
    constructor(text, size, alpha, color, phase, weightIndex) {
      this.text = text;
      this.size = size;
      this.alpha = alpha;
      this.color = color;
      this.phase = phase;
      this.weightIndex = weightIndex;
      this.u = 0;
      this.v = 0;

      this.hw = 0;
      this.relW = 0;
      this.fontSlot = 0;
      this.colorSlot = 0;

      this.ax = 0;
      this.ay = 0;
      this.az = 0;

      this.bx = 0;
      this.by = 0;
      this.bz = 0;

      this.tax = 0;
      this.tay = 0;
      this.taz = 0;
      this.tbx = 0;
      this.tby = 0;
      this.tbz = 0;

      this.sx0 = 0;
      this.sy0 = 0;
      this.sz0 = 0;

      this.shx = 0;
      this.shy = 0;
      this.shz = 0;

      this.formDelay = 0;
      this.formDur = 0.8;
      this.angleJitter = 0;
      this.jitterCos = 1;
      this.jitterSin = 0;
      this.snap = false;
      this.keep = 1;

      this.x = 0;
      this.y = 0;
      this.dirX = 1;
      this.dirY = 0;
      this.sizePx = size;
      this.opacity = 0;
    }

    updatePetal(t, petal, view) {
      var formP = clamp((t - this.formDelay) / this.formDur, 0, 1);
      var f = easeOutCubic(formP);
      var k = 1 - f;

      var x = lerp(this.sx0, this.ax, f) + Math.cos(this.phase + f * 2.6) * 0.055 * k;
      var y = lerp(this.sy0, this.ay, f) + Math.sin(this.phase * 1.4 + f * 2.2) * 0.035 * k;
      var z = lerp(this.sz0, this.az, f) + Math.sin(this.phase + f * 2.6) * 0.05 * k;

      var b = petal.bloomEase;

      if (b !== 0) {
        x = lerp(x, this.bx, b);
        y = lerp(y, this.by, b);
        z = lerp(z, this.bz, b);

        var arc = Math.sin(Math.PI * petal.bloomRaw) * 0.07;
        if (arc > 0.0001) {
          var ca = Math.cos(petal.angle);
          var sa = Math.sin(petal.angle);
          x += ca * arc * this.u;
          y += sa * arc * this.u;
          z += arc * (0.4 + this.u) * 0.8;
        }

        if (b > 0) {
          var breath = 1 + Math.sin(t * 0.55 + 0.4) * 0.005;
          x *= breath;
          y = CONFIG.flower.centerY + (y - CONFIG.flower.centerY) * breath;
        }
      }

      var sway = Math.sin(t * 0.55 + petal.phase) * 0.006;
      x += sway * (0.4 + this.u);
      z += Math.cos(t * 0.45 + petal.phase) * 0.004;

      var shimmerAmp = 0.0018 + Math.sin(Math.PI * petal.bloomRaw) * 0.006;
      x += Math.sin(t * 0.9 + this.phase) * shimmerAmp;
      y += Math.cos(t * 0.75 + this.phase * 1.3) * shimmerAmp;
      z += Math.sin(t * 0.6 + this.phase * 0.7) * shimmerAmp * 0.8;

      if (petal.shuffle > 0) {
        x += this.shx * petal.shuffle;
        y += this.shy * petal.shuffle;
        z += this.shz * petal.shuffle;
      }

      var x1 = x * view.cy + z * view.sy;
      var z1 = -x * view.sy + z * view.cy;
      var y2 = y * view.cp + z1 * view.sp;
      var z2 = -y * view.sp + z1 * view.cp;
      var pf = 1 / (1 - z2 * CONFIG.projection.perspective);
      var sx = view.originX + x1 * view.scale * pf;
      var sy = view.originY - y2 * view.scale * pf;

      var tb = clamp(b, 0, 1.2);
      var tx = lerp(this.tax, this.tbx, tb);
      var ty = lerp(this.tay, this.tby, tb);
      var tz = lerp(this.taz, this.tbz, tb);
      var tl = Math.sqrt(tx * tx + ty * ty + tz * tz) || 1;
      tx /= tl;
      ty /= tl;
      tz /= tl;

      var px2 = x + tx * 0.02;
      var py2 = y + ty * 0.02;
      var pz2 = z + tz * 0.02;
      var px21 = px2 * view.cy + pz2 * view.sy;
      var pz21 = -px2 * view.sy + pz2 * view.cy;
      var py22 = py2 * view.cp + pz21 * view.sp;
      var pz22 = -py2 * view.sp + pz21 * view.cp;
      var pf2 = 1 / (1 - pz22 * CONFIG.projection.perspective);
      var sx2 = view.originX + px21 * view.scale * pf2;
      var sy2 = view.originY - py22 * view.scale * pf2;

      var dirX = sx2 - sx;
      var dirY = sy2 - sy;
      var dl = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
      dirX /= dl;
      dirY /= dl;
      if (dirX === 0 && dirY === 0) dirX = 1;
      if (dirX < 0) {
        dirX = -dirX;
        dirY = -dirY;
      }
      if (this.snap) {
        if (Math.abs(dirX) >= Math.abs(dirY)) {
          dirX = 1;
          dirY = 0;
        } else {
          dirX = 0;
          dirY = dirY < 0 ? -1 : 1;
        }
      } else {
        var rx = dirX * this.jitterCos - dirY * this.jitterSin;
        var ry = dirX * this.jitterSin + dirY * this.jitterCos;
        dirX = rx;
        dirY = ry;
      }

      var depth = clamp((z2 + 0.55) / 1.1, 0, 1);
      var depthAlpha = 0.5 + 0.5 * depth;
      var formAlpha = smoothstep(0, 0.35, formP);

      this.x = sx;
      this.y = sy;
      this.dirX = dirX;
      this.dirY = dirY;

      var bloomScale = 1 + 0.08 * smoothstep(0.4, 1, clamp(b, 0, 1));
      var sizePx =
        this.size * view.sizeFactor * view.textScale * pf * bloomScale;

      if (b > 0.04 && this.relW > 0) {
        var avail =
          2 * this.hw * (1 - Math.abs(this.v) * 0.5) * view.scale * pf * 0.95;
        var textW = this.relW * sizePx;
        if (textW > avail) sizePx = Math.max(4.5, sizePx * (avail / textW));
      }

      this.sizePx = clamp(sizePx, CONFIG.text.minSize, CONFIG.text.maxSize);

      var edgeTone = 0.92 + 0.2 * smoothstep(0.7, 1, Math.abs(this.v));

      edgeTone *= 1 - smoothstep(0.85, 1, this.u) * 0.5;
      this.opacity = clamp(
        this.alpha * depthAlpha * formAlpha * petal.tone * petal.gatherTone * edgeTone,
        0,
        0.98
      );
    }

    updatePlant(t, view) {
      var formP = clamp((t - this.formDelay) / this.formDur, 0, 1);
      var f = easeOutCubic(formP);

      var sway = Math.sin(t * 0.8 + this.phase + this.ay * 3.0) * 0.009;
      var x = lerp(this.sx0, this.ax, f) + sway * f;
      var y = lerp(this.sy0, this.ay, f) + Math.cos(t * 0.65 + this.phase) * 0.003 * f;
      var z = this.az;

      var x1 = x * view.cy + z * view.sy;
      var z1 = -x * view.sy + z * view.cy;
      var y2 = y * view.cp + z1 * view.sp;
      var z2 = -y * view.sp + z1 * view.cp;
      var pf = 1 / (1 - z2 * CONFIG.projection.perspective);
      var sx = view.originX + x1 * view.scale * pf;
      var sy = view.originY - y2 * view.scale * pf;

      var px2 = x + this.tax * 0.02;
      var py2 = y + this.tay * 0.02;
      var pz2 = z + this.taz * 0.02;
      var px21 = px2 * view.cy + pz2 * view.sy;
      var pz21 = -px2 * view.sy + pz2 * view.cy;
      var py22 = py2 * view.cp + pz21 * view.sp;
      var pz22 = -py2 * view.sp + pz21 * view.cp;
      var pf2 = 1 / (1 - pz22 * CONFIG.projection.perspective);
      var sx2 = view.originX + px21 * view.scale * pf2;
      var sy2 = view.originY - py22 * view.scale * pf2;

      var dirX = sx2 - sx;
      var dirY = sy2 - sy;
      var dl = Math.sqrt(dirX * dirX + dirY * dirY) || 1;
      dirX /= dl;
      dirY /= dl;
      if (dirX === 0 && dirY === 0) dirX = 1;
      if (dirX < 0) {
        dirX = -dirX;
        dirY = -dirY;
      }

      var depth = clamp((z2 + 0.55) / 1.1, 0, 1);
      var depthAlpha = 0.6 + 0.4 * depth;

      this.x = sx;
      this.y = sy;
      this.dirX = dirX;
      this.dirY = dirY;
      this.sizePx = clamp(this.size * view.sizeFactor, 5, 12);
      this.opacity = this.alpha * depthAlpha * smoothstep(0, 0.4, formP);
    }

    draw(renderer) {

      if (this.opacity < 0.045) return;
      renderer.text(
        this.text,
        this.sizePx,
        this.weightIndex,
        this.color,
        Math.min(1, this.opacity * (CONFIG.text.brightness || 1)),
        this.x,
        this.y,
        this.dirX,
        this.dirY
      );
    }
  }

  class Petal {
    constructor(index, layerIndex, layer, angle, manager, densityScale) {
      var rng = mulberry32(CONFIG.seed + index * 7919);
      this.rng = rng;
      this.index = index;
      this.layer = layerIndex;
      this.angle = angle;
      this.kind = layer.kind || "petal";

      this.length =
        layer.length *
        (0.95 + rng() * 0.1) *
        (1 + 0.05 * Math.sin(3 * angle + layerIndex));
      this.width = layer.width * (0.9 + rng() * 0.2);
      this.baseRadius = (layer.base || 0) * (0.94 + rng() * 0.12);
      this.cup = layer.cup * (0.8 + rng() * 0.4) + (rng() - 0.5) * 0.05;
      this.tilt = layer.tilt * (0.75 + rng() * 0.5) + (rng() - 0.5) * 0.04;
      this.z = layer.z + (rng() - 0.5) * 0.025;

      this.wrap = CONFIG.flower.bud.wrap * (0.82 + rng() * 0.34);
      this.budRadius = 1 - layerIndex * 0.034 + (rng() - 0.5) * 0.012;
      this.budHeight = 1 + layerIndex * 0.012 + (rng() - 0.5) * 0.01;

      this.phase = rng() * TAU;
      this.shapeExp = CONFIG.flower.shapeExp || 0.5;

      this.tone = clamp(
        (1.25 - layerIndex * 0.15 + (rng() - 0.5) * 0.1) * (0.86 + rng() * 0.26),
        0.45,
        1.25
      );

      this.bloomDelay = layerIndex * 0.055 + rng() * 0.07;
      this.bloomDuration = 0.6 + rng() * 0.12;
      this.bloomRaw = 0;
      this.bloomEase = 0;
      this.centerZ = 0;

      this.tighten = 1;
      this.gatherTone = 1;

      this.fragments = [];
      this.tmpA = { x: 0, y: 0, z: 0 };
      this.tmpB = { x: 0, y: 0, z: 0 };

      this.buildFragments(manager, densityScale);
    }

    halfWidth(u) {
      var s = Math.sin(Math.PI * clamp(0.04 + 0.92 * u, 0, 1));
      return this.width * Math.pow(s, this.shapeExp) * (0.85 + 0.15 * u);
    }

    closedPosition(u, v, out) {
      if (this.kind === "stem" || this.kind === "thorn") {
        out.x = v * 0.02;
        out.z = -0.08;
        out.y = CONFIG.flower.bud.baseY + u * 0.18;
        return;
      }
      var t = 0.06 + 0.92 * u;
      var profile = Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), 0.72));
      var r = CONFIG.flower.bud.radius * profile * this.budRadius * this.tighten;
      var a = this.angle + v * this.wrap + this.layer * 0.16;
      out.x = Math.cos(a) * r;
      out.z = Math.sin(a) * r;
      out.y =
        CONFIG.flower.bud.baseY +
        CONFIG.flower.bud.height * t * this.budHeight;
    }

    openPosition(u, v, out) {
      if (this.kind === "stem") {
        out.x = Math.sin(u * 4.5) * 0.035 + v * 0.02;
        out.y = -0.15 - u * 0.85;
        out.z = -0.15;
        return;
      }
      if (this.kind === "thorn") {
        var side = v < 0 ? -1 : 1;
        out.x =
          Math.sin(u * 4.5) * 0.035 + side * (0.02 + Math.abs(v) * 0.055);
        out.y = -0.2 - u * 0.75 + (Math.abs(v) - 0.5) * 0.05;
        out.z = -0.13;
        return;
      }
      if (this.kind === "pad") {
        var pr = (0.15 + 0.85 * u) * 0.6;
        var pa = this.angle + v * 1.15 + this.layer * 0.27;
        out.x = Math.cos(pa) * pr * 1.15;
        out.y = CONFIG.flower.centerY * 0.42 + Math.sin(pa) * pr * 0.34;
        out.z = -0.24 + (1 - u) * 0.02;
        return;
      }
      if (this.kind === "core") {
        var cr = u * 0.14;
        var caa = this.angle + v * 2.2 + this.layer * 0.3;
        out.x = Math.cos(caa) * cr;
        out.y = CONFIG.flower.centerY + Math.sin(caa) * cr * 0.9 + 0.02;
        out.z = 0.18 + (1 - u) * 0.03;
        return;
      }

      var hw = this.halfWidth(u);
      var lat = v * hw;
      var d =
        this.baseRadius +
        this.length * (0.05 + 0.95 * u) * CONFIG.flower.openSpread;
      var ca = Math.cos(this.angle);
      var sa = Math.sin(this.angle);
      var cup = this.cup * Math.sin(Math.PI * u) * (0.3 + 0.7 * v * v);
      var tilt = this.tilt * u * u;

      out.x = ca * d - sa * lat;
      out.y = CONFIG.flower.centerY + sa * d + ca * lat;
      out.z = this.z + cup + tilt;
    }

    buildFragments(manager, densityScale) {
      var rng = this.rng;
      var grain = CONFIG.text.grain || 1;
      var rows = Math.max(
        7,
        Math.round((16 + this.length * 25) * (0.8 + 0.25 * densityScale))
      );
      var a = this.tmpA;
      var b = this.tmpB;

      for (var r = 0; r < rows; r++) {

        var u = Math.pow((r + 0.5) / rows, 0.9);
        var hw = this.halfWidth(u);
        var cols = Math.max(
          2,
          Math.round(
            (hw * 44 * densityScale * (1 + 0.4 * (1 - u))) / grain
          )
        );

        for (var c = 0; c < cols; c++) {
          if (rng() < 0.05) continue;

          var v = clamp(
            ((c + 0.5) / cols) * 2 - 1 + (rng() - 0.5) * (0.6 / cols),
            -1,
            1
          );

          if (cols > 1 && (c === 0 || c === cols - 1)) {
            v = (c === 0 ? -1 : 1) * (0.94 + rng() * 0.06);
          }
          var uu = clamp(
            u + (rng() - 0.5) * (0.4 / rows) * (1 - 0.6 * u),
            0.01,
            0.99
          );
          var edge = Math.abs(v);

          var radial = clamp((this.baseRadius + this.length * uu) / 0.95, 0, 1);
          var light =
            smoothstep(0.66, 0.95, edge) * 0.9 +
            radial * 0.55 +
            smoothstep(0.6, 1, uu) * 0.25;

          var crease =
            smoothstep(0.3, 0.55, edge) *
            (1 - smoothstep(0.66, 0.88, edge)) *
            (0.4 + 0.6 * radial);

          var trans = manager.pickLove(rng, edge > 0.72 || uu > 0.88);
          var relW = manager.width(trans.text);

          var size;
          var alpha;
          var palette;
          var colorIndex;
          var weightIndex;
          var darkBias = this.layer / 5;

          if (this.kind === "petal" || this.kind === "filament") {
            size = (6 + rng() * 3.2) * grain;
            if (rng() < 0.08) size += 1.6 * grain;
            size *= 1 - 0.22 * smoothstep(0.55, 1, edge);
            palette = CONFIG.colors.pinks;
            var colorT = clamp(
              darkBias * 0.38 + (1 - light) * 0.44 + crease * 0.1 + rng() * 0.03,
              0,
              0.999
            );
            colorIndex = Math.min(13, (colorT * 14) | 0);
            if (edge > 0.9 && radial > 0.85) colorIndex = 14 + ((rng() * 2) | 0);
            alpha = 0.78 + rng() * 0.18;
            alpha *= 0.6 + 0.75 * light;
            alpha *= 1 - crease * 0.25;
            if (rng() < 0.06) alpha *= 0.6;
            if (radial < 0.3) alpha = Math.max(alpha, 0.5);
            weightIndex = edge > 0.62 ? 0 : rng() < 0.55 ? 1 : 0;
            if (this.kind === "filament") {
              colorIndex = 11 + ((rng() * 3) | 0);
              alpha = 0.6 + rng() * 0.3;
              weightIndex = 0;
              if (uu > 0.93) {
                palette = CONFIG.colors.anther;
                colorIndex = (rng() * palette.length) | 0;
                size = 5.5 + rng() * 1.5;
                alpha = 0.9;
              }
            }
          } else if (this.kind === "core") {
            palette = CONFIG.colors.core;
            colorIndex = (rng() * palette.length) | 0;
            size = 5.4 + rng() * 2.8;
            alpha = 0.75 + rng() * 0.22;
            weightIndex = rng() < 0.5 ? 1 : 0;
          } else if (this.kind === "pad") {
            palette = CONFIG.colors.greens;
            colorIndex = (rng() * palette.length) | 0;
            size = 5.8 + rng() * 2.6;
            alpha = 0.35 + rng() * 0.4;
            weightIndex = 0;
          } else if (this.kind === "stem") {
            palette = CONFIG.colors.greens;
            colorIndex = (rng() * palette.length) | 0;
            size = 5.4 + rng() * 2.4;
            alpha = 0.45 + rng() * 0.4;
            weightIndex = 0;
          } else {
            palette = CONFIG.colors.thorn;
            colorIndex = (rng() * palette.length) | 0;
            size = 5.2 + rng() * 2;
            alpha = 0.55 + rng() * 0.35;
            weightIndex = 0;
          }

          size = clamp(
            Math.min(size, CONFIG.text.maxPhraseWidth / Math.max(relW, 0.8)),
            5,
            12
          );
          var color = palette[colorIndex];

          var p = new TextParticle(trans.text, size, alpha, color, rng() * TAU, weightIndex);
          p.u = uu;
          p.v = v;
          p.hw = hw;
          p.relW = relW;
          p.fontSlot = Math.round((size - 6) / 2);
          p.colorSlot = colorIndex;

          this.closedPosition(uu, v, a);
          p.ax = a.x;
          p.ay = a.y;
          p.az = a.z;

          this.openPosition(uu, v, b);
          p.bx = b.x;
          p.by = b.y;
          p.bz = b.z;

          var alongEdge = this.kind === "filament" ? false : edge > 0.65;
          var eps = 0.02;
          var ew = 0.06;

          this.closedPosition(Math.max(0, uu - eps), v, a);
          this.closedPosition(Math.min(1, uu + eps), v, b);
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var dz = b.z - a.z;
          if (alongEdge) {
            this.closedPosition(uu, Math.max(-1, v - ew), a);
            this.closedPosition(uu, Math.min(1, v + ew), b);
            dx = b.x - a.x;
            dy = b.y - a.y;
            dz = b.z - a.z;
          }
          var inv = 1 / (Math.hypot(dx, dy, dz) || 1);
          p.tax = dx * inv;
          p.tay = dy * inv;
          p.taz = dz * inv;

          this.openPosition(Math.max(0, uu - eps), v, a);
          this.openPosition(Math.min(1, uu + eps), v, b);
          dx = b.x - a.x;
          dy = b.y - a.y;
          dz = b.z - a.z;
          if (alongEdge) {
            this.openPosition(uu, Math.max(-1, v - ew), a);
            this.openPosition(uu, Math.min(1, v + ew), b);
            dx = b.x - a.x;
            dy = b.y - a.y;
            dz = b.z - a.z;
          }
          inv = 1 / (Math.hypot(dx, dy, dz) || 1);
          p.tbx = dx * inv;
          p.tby = dy * inv;
          p.tbz = dz * inv;

          var sa = rng() * TAU;
          var sr = 0.1 + rng() * 0.45;
          p.sx0 = Math.cos(sa) * sr;
          p.sz0 = Math.sin(sa) * sr * 0.8;
          p.sy0 =
            CONFIG.flower.bud.baseY +
            CONFIG.flower.bud.height * (0.05 + rng() * 0.85);

          p.formDelay = 0.05 + rng() * 0.44 + (1 - uu) * 0.13;
          p.formDur = 0.45 + rng() * 0.3;

          var jitter = (rng() - 0.5) * 0.08;
          p.angleJitter = jitter;
          p.jitterCos = Math.cos(jitter);
          p.jitterSin = Math.sin(jitter);
          p.snap =
            this.kind === "filament" || alongEdge
              ? false
              : rng() < CONFIG.text.snapRatio;
          p.keep = rng();

          this.fragments.push(p);
        }
      }

      this.fragments.sort(function (a, b) {
        return (
          a.weightIndex - b.weightIndex ||
          a.fontSlot - b.fontSlot ||
          a.colorSlot - b.colorSlot
        );
      });
    }
  }

  class Flower {
    constructor(manager, densityScale, budget) {
      this.petals = [];
      var layers = CONFIG.flower.layers;
      var rng = mulberry32(CONFIG.seed + 4242);
      var index = 0;

      for (var l = 0; l < layers.length; l++) {
        var layer = layers[l];
        var offset = rng() * TAU;
        for (var i = 0; i < layer.count; i++) {
          var angle =
            offset + (i / layer.count) * TAU + (rng() - 0.5) * 0.11;
          this.petals.push(
            new Petal(index++, l, layer, angle, manager, densityScale)
          );
        }
      }

      this.sorted = this.petals.slice();
      this.frameEma = 16.7;
      this.sampledFrame = false;
      this.quality = 1;
      this.qualityTarget = 1;
      this.gather = 0;
      this.shuffle = 0;
      this.debug = {
        drawn: 0,
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        opacity: 0,
        msClip: 0,
        msUpdate: 0,
        msDraw: 0,
        msTotal: 0
      };
      this.compare = function (a, b) {
        return a.centerZ - b.centerZ;
      };
    }

    update(t, frameMs) {
      var bloomStart = CONFIG.timing.bloomStart;

      if (this.shuffle > 0) {
        this.shuffle *= 0.9;
        if (this.shuffle < 0.002) this.shuffle = 0;
      }

      if (t > 0.4 && t < 1.2 && frameMs > 0) {
        this.frameEma = this.frameEma * 0.92 + frameMs * 0.08;
        this.sampledFrame = true;
      }
      if (t < 0.4) {
        this.sampledFrame = false;
        this.qualityTarget = 1;
      }

      var target = 1;

      if (this.sampledFrame && this.frameEma > 40) target = 0.7;

      if (t < 1.2) this.qualityTarget = Math.min(this.qualityTarget, target);
      target = this.qualityTarget;

      this.quality = lerp(1, target, smoothstep(0.6, 1.2, t));

      var tighten = easeInOutCubic(
        clamp(
          (t - (bloomStart - CONFIG.timing.tightenDuration)) /
            CONFIG.timing.tightenDuration,
          0,
          1
        )
      );
      this.gather = tighten;

      for (var i = 0; i < this.petals.length; i++) {
        var p = this.petals[i];
        var raw = clamp(
          (t - bloomStart - p.bloomDelay) / p.bloomDuration,
          0,
          1
        );
        p.bloomRaw = raw;
        p.bloomEase = raw <= 0 ? 0 : easeOutBack(raw);

        p.tighten = 1 - CONFIG.timing.tightenGather * tighten;
        p.gatherTone =
          1 -
          CONFIG.timing.tightenDarken *
            tighten *
            (1 - clamp(p.bloomEase, 0, 1));
        p.shuffle = this.shuffle;

        var profile = Math.sin(Math.PI * Math.pow(0.55, 0.72));
        var budZ =
          CONFIG.flower.bud.radius * profile * p.budRadius *
          Math.sin(p.angle + p.layer * 0.16);
        var openZ = p.z + p.cup * 0.55 + p.tilt * 0.5;
        p.centerZ = lerp(budZ, openZ, clamp(p.bloomEase, 0, 1.2));
      }

      this.sorted.sort(this.compare);
    }

    startShuffle() {
      this.shuffle = 1;
      var rng = mulberry32(CONFIG.seed + 991);
      for (var i = 0; i < this.petals.length; i++) {
        var fs = this.petals[i].fragments;
        for (var j = 0; j < fs.length; j++) {
          var f = fs[j];
          f.shx = (rng() - 0.5) * 0.18;
          f.shy = (rng() - 0.5) * 0.18;
          f.shz = (rng() - 0.5) * 0.12;
        }
      }
    }

    draw(renderer, view, t, from, to) {
      var dbg = this.debug;
      var start = from === undefined ? 0 : from;
      var end = to === undefined ? this.sorted.length : to;
      dbg.drawn = 0;
      dbg.minX = 1e9;
      dbg.maxX = -1e9;
      dbg.minY = 1e9;
      dbg.maxY = -1e9;
      dbg.opacity = 0;
      dbg.msClip = 0;
      dbg.msUpdate = 0;
      dbg.msDraw = 0;
      var frameStart = performance.now();

      for (var i = start; i < end; i++) {
        var petal = this.sorted[i];

        var tUpdate = performance.now();
        for (var j = 0; j < petal.fragments.length; j++) {
          var fj = petal.fragments[j];
          if (fj.keep > this.quality) continue;
          fj.updatePetal(t, petal, view);
        }
        dbg.msUpdate += performance.now() - tUpdate;

        var tDraw = performance.now();
        for (var k = 0; k < petal.fragments.length; k++) {
          var frag = petal.fragments[k];
          if (frag.keep > this.quality) continue;
          if (frag.opacity > 0.05) {
            dbg.drawn++;
            dbg.opacity += frag.opacity;
            if (frag.x < dbg.minX) dbg.minX = frag.x;
            if (frag.x > dbg.maxX) dbg.maxX = frag.x;
            if (frag.y < dbg.minY) dbg.minY = frag.y;
            if (frag.y > dbg.maxY) dbg.maxY = frag.y;
          }
          frag.draw(renderer);
        }
        dbg.msDraw += performance.now() - tDraw;
      }
      dbg.msTotal = performance.now() - frameStart;
    }
  }

  class Stem {
    constructor(manager, densityScale) {
      this.particles = [];
      this.tmpA = { x: 0, y: 0, z: 0 };
      this.tmpB = { x: 0, y: 0, z: 0 };
      this.tmpC = { x: 0, y: 0, z: 0 };
      this.build(manager, densityScale);
    }

    point(t, out) {
      var y = -CONFIG.stem.length * t;
      var x =
        Math.sin(t * 2.2 + 0.5) * CONFIG.stem.bend * t +
        Math.sin(t * 5.4 + 1.2) * 0.012 * t;
      out.x = x;
      out.y = y;
      out.z = 0.02;
      return out;
    }

    build(manager, densityScale) {
      var rng = mulberry32(CONFIG.seed + 999);
      var count = Math.max(60, Math.round(CONFIG.stem.particles * densityScale));
      var greens = CONFIG.colors.greens;
      var a = this.tmpA;
      var b = this.tmpB;
      var c = this.tmpC;

      for (var i = 0; i < count; i++) {
        var t = (i + 0.5) / count;
        var shape = Math.sin(Math.PI * clamp(t * 1.12, 0, 1));
        var lat = (rng() * 2 - 1) * CONFIG.stem.width * (0.4 + 0.6 * shape);

        this.point(t, a);
        this.point(Math.min(1, t + 0.01), b);
        this.point(Math.max(0, t - 0.01), c);

        var dx = b.x - c.x;
        var dy = b.y - c.y;
        var dl = Math.hypot(dx, dy) || 1;
        dx /= dl;
        dy /= dl;

        var nx = -dy;
        var ny = dx;
        var fx = a.x + nx * lat;
        var fy = a.y + ny * lat;

        var trans = manager.pickGrowth(rng);
        var p = new TextParticle(
          trans.text,
          6.8 + rng() * 3.6,
          0.45 + rng() * 0.5,
          greens[(rng() * greens.length) | 0],
          rng() * TAU,
          rng() < 0.2 ? 1 : 0
        );

        p.ax = fx;
        p.ay = fy;
        p.az = a.z + (rng() - 0.5) * 0.02;
        p.tax = dx;
        p.tay = dy;
        p.taz = 0;

        p.sx0 = fx * 0.3 + (rng() - 0.5) * 0.22;
        p.sy0 = fy - 0.12 - rng() * 0.28;
        p.sz0 = (rng() - 0.5) * 0.1;

        p.formDelay = 0.18 + (1 - t) * 0.55 + rng() * 0.2;
        p.formDur = 0.45 + rng() * 0.3;

        this.particles.push(p);
      }
    }

    update(t, view) {
      for (var i = 0; i < this.particles.length; i++) {
        this.particles[i].updatePlant(t, view);
      }
    }

    draw(renderer) {
      for (var i = 0; i < this.particles.length; i++) {
        this.particles[i].draw(renderer);
      }
    }
  }

  class Leaf {
    constructor(cfg, index, stem, manager, densityScale) {
      this.cfg = cfg;
      this.index = index;
      this.particles = [];
      this.tmpA = { x: 0, y: 0, z: 0 };
      this.tmpB = { x: 0, y: 0, z: 0 };

      var base = stem.point(cfg.t, { x: 0, y: 0, z: 0 });
      this.bx = base.x;
      this.by = base.y;

      this.dirX = Math.cos(cfg.angle) * cfg.side;
      this.dirY = Math.sin(cfg.angle);
      this.perpX = -this.dirY;
      this.perpY = this.dirX;

      this.build(manager, densityScale);
    }

    halfWidth(u) {
      return (
        this.cfg.width *
        Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.8)), 0.7) *
        (1 - u * 0.12)
      );
    }

    point(u, v, out) {
      var hw = this.halfWidth(u);
      var along = u * this.cfg.length;
      var droop = -this.cfg.length * 0.18 * u * u;
      out.x = this.bx + this.dirX * along + this.perpX * (v * hw);
      out.y = this.by + this.dirY * along + this.perpY * (v * hw) + droop;
      out.z = 0.04 + Math.sin(u * Math.PI) * 0.02 + v * 0.008;
    }

    build(manager, densityScale) {
      var rng = mulberry32(CONFIG.seed + 3000 + this.index * 131);
      var greens = CONFIG.colors.greens;
      var a = this.tmpA;
      var b = this.tmpB;
      var rows = Math.max(8, Math.round((10 + this.cfg.length * 22) * 0.85));
      var target = Math.round(this.cfg.particles * densityScale);
      var made = 0;

      for (var r = 0; r < rows; r++) {
        var u = (r + 0.5) / rows;
        var hw = this.halfWidth(u);
        var cols = Math.max(2, Math.round(hw * 45 * densityScale));

        for (var c = 0; c < cols; c++) {
          if (made >= target) break;
          if (rng() < 0.08) continue;

          var v = clamp(
            ((c + 0.5) / cols) * 2 - 1 + (rng() - 0.5) * (1.2 / cols),
            -1,
            1
          );
          var uu = clamp(u + (rng() - 0.5) * (0.35 / rows), 0.01, 0.99);

          var trans = manager.pickGrowth(rng);
          var p = new TextParticle(
            trans.text,
            6.6 + rng() * 3.8,
            0.45 + rng() * 0.5,
            greens[(rng() * greens.length) | 0],
            rng() * TAU,
            rng() < 0.2 ? 1 : 0
          );

          this.point(uu, v, a);
          p.ax = a.x;
          p.ay = a.y;
          p.az = a.z;

          this.point(Math.max(0, uu - 0.02), v, a);
          this.point(Math.min(1, uu + 0.02), v, b);
          var dx = b.x - a.x;
          var dy = b.y - a.y;
          var dl = Math.hypot(dx, dy) || 1;
          p.tax = dx / dl;
          p.tay = dy / dl;
          p.taz = 0;

          p.sx0 = this.bx + (rng() - 0.5) * 0.1;
          p.sy0 = this.by + (rng() - 0.5) * 0.1;
          p.sz0 = (rng() - 0.5) * 0.08;

          p.formDelay = 0.55 + this.index * 0.1 + uu * 0.35 + rng() * 0.25;
          p.formDur = 0.45 + rng() * 0.35;

          this.particles.push(p);
          made++;
        }
      }
    }

    update(t, view) {
      for (var i = 0; i < this.particles.length; i++) {
        this.particles[i].updatePlant(t, view);
      }
    }

    draw(renderer) {
      for (var i = 0; i < this.particles.length; i++) {
        this.particles[i].draw(renderer);
      }
    }
  }

  class AnimationController {
    constructor(render) {
      this.render = render;
      this.elapsed = 0;
      this.running = false;
      this.raf = 0;
      this.last = 0;
      this.lastPaint = 0;
      this.frameMs = 16.7;
      this.frameEma = 16.7;
      this.tick = this.tick.bind(this);
    }

    start() {
      if (this.running || typeof requestAnimationFrame !== "function") return;
      this.running = true;
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.tick);
    }

    stop() {
      this.running = false;
      if (this.raf) cancelAnimationFrame(this.raf);
      this.raf = 0;
    }

    reset() {
      this.elapsed = 0;
      this.last = performance.now();
    }

    seek(seconds) {
      this.stop();
      this.elapsed = seconds;
      this.render(this.elapsed);
    }

    tick(now) {
      if (!this.running) return;
      var dt = Math.min((now - this.last) / 1000, 1 / 20);
      this.last = now;
      this.elapsed += dt;
      this.frameMs = dt * 1000;
      this.frameEma = this.frameEma * 0.9 + this.frameMs * 0.1;

      var gap = 1000 / 24;
      if (now - this.lastPaint < gap) {
        this.raf = requestAnimationFrame(this.tick);
        return;
      }

      this.lastPaint = now;
      this.render(this.elapsed);
      this.raf = requestAnimationFrame(this.tick);
    }
  }

  function isLowPower() {
    var cores = navigator.hardwareConcurrency || 8;
    var memory = navigator.deviceMemory || 8;
    var conn = navigator.connection;
    var saveData = !!(conn && conn.saveData);
    return cores <= 4 || memory <= 4 || saveData;
  }

  function boot() {
    var hero = document.getElementById("hero");
    var canvas = document.getElementById("flower-canvas");
    if (!hero || !canvas) return;

    var renderer = null;
    var ctx = null;
    try {
      renderer = new WebGLRenderer(canvas);
    } catch (e) {
      renderer = null;
    }
    if (!renderer) {
      ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;
      renderer = new CanvasRenderer(ctx);
    }
    var measureCtx = ctx || document.createElement("canvas").getContext("2d");

    var data = window.LanguageData;
    if (!data || !data.love || !data.love.length) return;

    buildFontTable();
    CONFIG.seed = 1 + Math.floor(Math.random() * 99999998);

    var view = new View(canvas, hero);
    view.lowPower = isLowPower();
    view.resize();
    renderer.resize(view.w, view.h, view.dpr);

    var manager = new TranslationManager(data);
    manager.measure(measureCtx);

    var budget = clamp(
      Math.round(
        (view.heroW * view.heroH) / CONFIG.text.densityAreaDivisor
      ),
      CONFIG.text.minFragments,
      CONFIG.text.maxFragments
    );
    if (view.lowPower) {
      budget = Math.max(600, Math.round(budget * CONFIG.text.lowPowerFactor));
    }

    var detailFactor = 250;

    function detailFromUi(ui) {
      return ui <= 100 ? 100 + (ui - 50) * 3 : 250 + (ui - 100) * 2.5;
    }

    function densityFor(detail) {
      return clamp(
        Math.sqrt(budget / 2400) * Math.pow(detail / 250, 1.64),
        0.5,
        4
      );
    }

    var densityScale = densityFor(detailFactor);

    var flower = new Flower(manager, densityScale, budget);
    var idleCache = { ready: false, canvas: null, w: 0, h: 0, dpr: 0 };

    var idleAt = CONFIG.timing.settleEnd + 1.1;

    function idleCacheValid() {
      return (
        idleCache.ready &&
        idleCache.w === view.w &&
        idleCache.h === view.h &&
        idleCache.dpr === view.dpr
      );
    }

    function drawIdle(t, blend) {
      var alpha = blend === undefined ? 1 : blend;
      var swayX = Math.sin(t * 0.5) * 2.4;
      var swayY = Math.cos(t * 0.37) * 1.2;
      var rot = Math.sin(t * 0.42) * 0.0016;
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      if (alpha >= 1) {
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, view.w, view.h);
      }
      ctx.globalAlpha = alpha;
      ctx.translate(view.w / 2 + swayX, view.h / 2 + swayY);
      ctx.rotate(rot);
      ctx.translate(-view.w / 2, -view.h / 2);

      ctx.drawImage(
        idleCache.canvas,
        -view.w * 0.01,
        -view.h * 0.01,
        view.w * 1.02,
        view.h * 1.02
      );
      ctx.globalAlpha = 1;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    }

    function captureIdle() {
      if (!idleCache.canvas) idleCache.canvas = document.createElement("canvas");
      idleCache.canvas.width = Math.round(view.w * view.dpr);
      idleCache.canvas.height = Math.round(view.h * view.dpr);
      var cctx = idleCache.canvas.getContext("2d");
      cctx.setTransform(1, 0, 0, 1, 0, 0);
      cctx.clearRect(0, 0, idleCache.canvas.width, idleCache.canvas.height);
      cctx.drawImage(canvas, 0, 0);
      idleCache.w = view.w;
      idleCache.h = view.h;
      idleCache.dpr = view.dpr;
      idleCache.ready = true;
    }

    function render(t) {

      var useIdleCache = !renderer.isGL && t >= idleAt && flower.shuffle === 0;
      var cacheReady = idleCacheValid();
      var fade = clamp((t - idleAt) / 0.6, 0, 1);

      if (useIdleCache && cacheReady && (flower.quality > 0.99 || fade >= 1)) {
        drawIdle(t);
        return;
      }

      var camP = easeInOutCubic(
        clamp(
          (t - CONFIG.camera.start) / (CONFIG.camera.end - CONFIG.camera.start),
          0,
          1
        )
      );
      view.setCamera(
        CONFIG.camera.pitch * camP + (lookPitch || 0),
        CONFIG.camera.yaw * camP + (lookYaw || 0)
      );

      view.originY =
        view.baseOriginY -
        CONFIG.flower.centerY * (1 - view.cp) * view.scale +
        (CONFIG.flower.typeOffsetY || 0) * view.scale;

      renderer.begin();
      renderer.backdrop(
        view.originX,
        view.originY - CONFIG.flower.centerY * view.cp * view.scale,
        view.scale * 1.15
      );

      flower.update(t, controller.frameMs);

      if (useIdleCache) flower.quality = 1;

      flower.draw(renderer, view, t);
      renderer.end();

      if (useIdleCache) {
        if (!cacheReady) captureIdle();
        else drawIdle(t, fade);
      }
    }

    var controller = new AnimationController(render);
    var motionQuery = window.matchMedia
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : { matches: false };

    function reduced() {
      return motionQuery.matches;
    }

    function replay() {
      controller.reset();
      if (reduced()) {
        controller.seek(10);
      } else {
        controller.start();
      }
    }

    var replayButton = document.getElementById("replay");
    if (replayButton) {
      replayButton.addEventListener("click", replay);
    }

    if (reduced() || typeof window.requestAnimationFrame !== "function") {
      controller.seek(10);
    } else {
      controller.start();
    }

    var io = null;
    if ("IntersectionObserver" in window) {
      io = new IntersectionObserver(
        function (entries) {
          var visible = entries[0].isIntersecting;
          if (visible && !document.hidden && !reduced()) controller.start();
          else controller.stop();
        },
        { threshold: 0.02 }
      );
      io.observe(hero);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) controller.stop();
      else if (!reduced()) controller.start();
    });

    if (motionQuery.addEventListener) {
      motionQuery.addEventListener("change", function () {
        if (reduced()) controller.seek(10);
        else controller.start();
      });
    }

    var resizeRaf = 0;
    function scheduleResize() {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(function () {
        resizeRaf = 0;
        view.resize();
        renderer.resize(view.w, view.h, view.dpr);
        render(reduced() ? 10 : controller.elapsed);
      });
    }

    window.addEventListener("resize", scheduleResize, { passive: true });
    if ("ResizeObserver" in window) {
      new ResizeObserver(scheduleResize).observe(hero);
    }

    var loader = document.getElementById("loader");
    var loaderBar = document.getElementById("loader-bar");
    var loaderLabel = document.getElementById("loader-label");

    function showLoader(label, progress) {
      if (!loader) return;
      loader.classList.remove("is-hidden");
      if (progress === undefined) {
        loader.classList.remove("is-progress");
      } else {
        loader.classList.add("is-progress");
        if (loaderBar) loaderBar.style.width = Math.round(progress * 100) + "%";
      }
      if (label && loaderLabel) loaderLabel.textContent = label;
    }

    function hideLoader() {
      if (loader) loader.classList.add("is-hidden");
    }

    var phraseInput = document.getElementById("ctl-phrase");
    var glowInput = document.getElementById("ctl-glow");
    var glowOut = document.getElementById("out-glow");
    var brightInput = document.getElementById("ctl-brightness");
    var brightOut = document.getElementById("out-brightness");
    var detailInput = document.getElementById("ctl-detail");
    var detailOut = document.getElementById("out-detail");
    var hueInput = document.getElementById("ctl-hue");
    var hueOut = document.getElementById("out-hue");
    var satInput = document.getElementById("ctl-sat");
    var satOut = document.getElementById("out-sat");
    var typeButtons = document.querySelectorAll(".type-btn");
    var resetBtn = document.getElementById("reset");

    var basePinks = CONFIG.colors.pinks.slice();
    var baseRose = "#f3a8c8";
    var baseRoseHsl = hexToHsl(baseRose);
    var satMul = 1;
    var bgGlow = hslToHex(baseRoseHsl[0], 0.5, 0.08);
    document.documentElement.style.setProperty("--bg-glow", bgGlow);

    var defaultLayers = CONFIG.flower.layers;
    var TYPES = {
      default: {
        shapeExp: 0.5,
        accent: "#f3a8c8",
        pinks: basePinks.slice()
      },
      lotus: {
        shapeExp: 0.42,
        accent: "#a8c4f3",
        offsetY: 0.07,
        corePinks: CONFIG.colors.core.slice(),
        pinks: [
          "#dcebff", "#c4dcff", "#aacdff", "#93bdff", "#7caeff", "#679df5",
          "#548ce3", "#427acb", "#3169b2", "#235897", "#17477c", "#d3e6ff",
          "#7caeff", "#679df5", "#f0f6ff", "#cfe4ff"
        ],
        layers: [
          { count: 8, length: 0.6, width: 0.26, cup: -0.03, tilt: -0.05, z: -0.08, base: 0.2 },
          { count: 7, length: 0.52, width: 0.23, cup: 0.02, tilt: 0, z: 0, base: 0.14 },
          { count: 6, length: 0.42, width: 0.19, cup: 0.06, tilt: 0.05, z: 0.08, base: 0.08 },
          { count: 4, kind: "core", length: 0.16, width: 0.1, cup: 0.05, tilt: 0.05, z: 0.3, base: 0 }
        ]
      },
      spider: {
        shapeExp: 1.05,
        accent: "#e0483a",
        offsetY: -0.02,
        pinks: [
          "#ff8a7a", "#f7766a", "#ea6258", "#dc5048", "#cc3f38", "#b83029",
          "#a2231d", "#8c1814", "#760f0c", "#600806", "#4a0403", "#f97e6f",
          "#cc3f38", "#b83029", "#ffd0c8", "#ffb0a4"
        ],
        layers: [
          { count: 7, length: 0.6, width: 0.12, cup: -0.06, tilt: -0.12, z: -0.05, base: 0.22 },
          { count: 7, length: 0.52, width: 0.11, cup: -0.02, tilt: -0.06, z: 0, base: 0.16 },
          { count: 6, length: 0.44, width: 0.1, cup: 0.04, tilt: 0, z: 0.05, base: 0.1 },
          { count: 5, length: 0.34, width: 0.08, cup: 0.08, tilt: 0.06, z: 0.1, base: 0.05 },
          { count: 4, length: 0.26, width: 0.06, cup: 0.12, tilt: 0.1, z: 0.15, base: 0 },
          { count: 7, kind: "filament", length: 0.85, width: 0.02, cup: -0.05, tilt: -0.2, z: 0.1, base: 0.18 },
          { count: 6, kind: "filament", length: 0.72, width: 0.018, cup: 0.02, tilt: -0.14, z: 0.16, base: 0.12 }
        ]
      }
    };
    var currentType = "default";
    var typeSettings = {};

    function refresh() {
      idleCache.ready = false;
      render(
        controller.running
          ? controller.elapsed
          : Math.max(controller.elapsed, idleAt)
      );
    }

    function rebuild() {
      var ds = densityFor(detailFactor);
      flower = new Flower(manager, ds, budget);
      refresh();
    }

    function applyHue(deg) {
      CONFIG.colors.pinks = basePinks.map(function (hex) {
        var hsl = hexToHsl(hex);
        return hslToHex(hsl[0] + deg, clamp(hsl[1] * satMul, 0, 1), hsl[2]);
      });
      var rose = hslToHex(
        baseRoseHsl[0] + deg,
        clamp(baseRoseHsl[1] * satMul, 0, 1),
        baseRoseHsl[2]
      );
      CONFIG.colors.core = TYPES.lotus.corePinks.map(function (hex) {
        var hsl = hexToHsl(hex);
        return hslToHex(hsl[0], clamp(hsl[1] * satMul, 0, 1), hsl[2]);
      });
      document.documentElement.style.setProperty("--rose", rose);
      bgGlow = hslToHex(baseRoseHsl[0] + deg, 0.5, 0.08);
      document.documentElement.style.setProperty("--bg-glow", bgGlow);
      CONFIG.colors.glow = hexToRgb01(hslToHex(baseRoseHsl[0] + deg, 0.72, 0.28));
      rebuild();
    }

    function syncDetailWarning() {
      if (!detailInput) return;
      var limit =
        currentType === "lotus" ? 400 : currentType === "spider" ? 450 : 350;
      var hot =
        currentType === "default" ? detailFactor >= limit : detailFactor > limit;
      detailInput.classList.toggle("is-hot", hot);
      if (detailOut) detailOut.classList.toggle("is-hot", hot);
    }

    function syncTypeButtons() {
      for (var i = 0; i < typeButtons.length; i++) {
        var on = typeButtons[i].getAttribute("data-type") === currentType;
        typeButtons[i].classList.toggle("is-active", on);
        typeButtons[i].setAttribute("aria-pressed", on ? "true" : "false");
      }
    }

    function defaultSettings() {
      return {
        phrase: "",
        glow: "100",
        brightness: "100",
        detail: "100",
        hue: "0",
        sat: "1"
      };
    }

    function captureSettings() {
      return {
        phrase: phraseInput ? phraseInput.value : "",
        glow: glowInput ? glowInput.value : "100",
        brightness: brightInput ? brightInput.value : "100",
        detail: detailInput ? detailInput.value : "100",
        hue: hueInput ? hueInput.value : "0",
        sat: satInput ? satInput.value : "1"
      };
    }

    function restoreSettings(s) {
      if (phraseInput) phraseInput.value = s.phrase;
      manager.setPhrase(s.phrase);
      if (glowInput) glowInput.value = s.glow;
      CONFIG.glow = parseFloat(s.glow) / 100;
      if (glowOut) glowOut.textContent = Math.round(parseFloat(s.glow)) + "%";
      if (brightInput) brightInput.value = s.brightness;
      CONFIG.text.brightness = parseFloat(s.brightness) / 100;
      if (brightOut) {
        brightOut.textContent = Math.round(parseFloat(s.brightness)) + "%";
      }
      if (detailInput) detailInput.value = s.detail;
      detailFactor = detailFromUi(parseFloat(s.detail));
      if (detailOut) detailOut.textContent = Math.round(parseFloat(s.detail)) + "%";
      if (hueInput) hueInput.value = s.hue;
      if (hueOut) hueOut.textContent = Math.round(parseFloat(s.hue)) + "°";
      if (satInput) satInput.value = s.sat;
      satMul = parseFloat(s.sat);
      if (satOut) satOut.textContent = satMul.toFixed(2);
    }

    function loadType(name) {
      var type = TYPES[name] || TYPES.default;
      currentType = TYPES[name] ? name : "default";
      CONFIG.flower.layers = type.layers || defaultLayers;
      CONFIG.flower.shapeExp = type.shapeExp;
      CONFIG.flower.typeOffsetY = type.offsetY || 0;
      basePinks = type.pinks.slice();
      baseRose = type.accent;
      baseRoseHsl = hexToHsl(baseRose);
      syncTypeButtons();
      restoreSettings(typeSettings[currentType] || defaultSettings());
      syncDetailWarning();
      var fromPinks = CONFIG.colors.pinks.slice();
      var fromRose = getComputedStyle(document.documentElement)
        .getPropertyValue("--rose")
        .trim();
      applyHue(hueInput ? parseFloat(hueInput.value) || 0 : 0);
      var toPinks = CONFIG.colors.pinks.slice();
      var toRose = getComputedStyle(document.documentElement)
        .getPropertyValue("--rose")
        .trim();
      if (fromPinks.length === toPinks.length && fromRose && toRose) {
        startPaletteTween(fromPinks, toPinks, fromRose, toRose, 550);
      }
      if (!reduced()) {
        flower.startShuffle();
        refresh();
      }
    }

    function applyType(name) {
      if (name === currentType) return;
      typeSettings[currentType] = captureSettings();
      loadType(name);
    }

    var paletteTween = null;

    function mixHex(a, b, t) {
      var ar = parseInt(a.substr(1, 2), 16);
      var ag = parseInt(a.substr(3, 2), 16);
      var ab = parseInt(a.substr(5, 2), 16);
      var br = parseInt(b.substr(1, 2), 16);
      var bg = parseInt(b.substr(3, 2), 16);
      var bb = parseInt(b.substr(5, 2), 16);
      var to = function (x) {
        return ("0" + Math.round(x).toString(16)).slice(-2);
      };
      return (
        "#" + to(ar + (br - ar) * t) + to(ag + (bg - ag) * t) + to(ab + (bb - ab) * t)
      );
    }

    function recolorPinkFragments() {
      for (var i = 0; i < flower.petals.length; i++) {
        var petal = flower.petals[i];
        if (petal.kind !== "petal" && petal.kind !== "filament") continue;
        for (var j = 0; j < petal.fragments.length; j++) {
          var f = petal.fragments[j];
          f.color = CONFIG.colors.pinks[f.colorSlot] || f.color;
        }
      }
    }

    function startPaletteTween(from, to, roseFrom, roseTo, ms) {
      var start = performance.now();
      var lastPaint = 0;
      paletteTween = function (now) {
        var t = clamp((now - start) / ms, 0, 1);
        var e = smoothstep(0, 1, t);
        for (var i = 0; i < from.length; i++) {
          CONFIG.colors.pinks[i] = mixHex(from[i], to[i], e);
        }
        document.documentElement.style.setProperty("--rose", mixHex(roseFrom, roseTo, e));
        recolorPinkFragments();
        if (now - lastPaint >= 33 || t >= 1) {
          lastPaint = now;
          refresh();
        }
        if (t >= 1) paletteTween = null;
      };
    }

    if (phraseInput) {
      phraseInput.addEventListener("change", function () {
        manager.setPhrase(phraseInput.value);
        rebuild();
      });
      phraseInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") phraseInput.blur();
      });
    }
    if (glowInput) {
      glowInput.addEventListener("input", function () {
        var v = parseFloat(glowInput.value);
        CONFIG.glow = v / 100;
        if (glowOut) glowOut.textContent = Math.round(v) + "%";
        refresh();
      });
    }
    if (brightInput) {
      brightInput.addEventListener("input", function () {
        var v = parseFloat(brightInput.value);
        CONFIG.text.brightness = v / 100;
        if (brightOut) brightOut.textContent = Math.round(v) + "%";
        refresh();
      });
    }
    if (detailInput) {
      detailInput.addEventListener("input", function () {
        var ui = parseFloat(detailInput.value);
        detailFactor = detailFromUi(ui);
        if (detailOut) detailOut.textContent = Math.round(ui) + "%";
        syncDetailWarning();
        rebuild();
      });
    }
    if (hueInput) {
      hueInput.addEventListener("input", function () {
        var v = parseFloat(hueInput.value);
        if (hueOut) hueOut.textContent = v + "°";
        applyHue(v);
      });
    }
    if (satInput) {
      satInput.addEventListener("input", function () {
        satMul = parseFloat(satInput.value);
        if (satOut) satOut.textContent = satMul.toFixed(2);
        applyHue(hueInput ? parseFloat(hueInput.value) || 0 : 0);
      });
    }
    for (var ti = 0; ti < typeButtons.length; ti++) {
      typeButtons[ti].addEventListener("click", function () {
        applyType(this.getAttribute("data-type"));
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        typeSettings = {};
        CONFIG.camera.pitch = 0.66;
        CONFIG.camera.yaw = 0.24;
        loadType("default");
      });
    }

    var cursorEl = document.getElementById("cursor");
    var cursorDot = document.getElementById("cursor-dot");
    var cursorRing = document.getElementById("cursor-ring");
    if (
      cursorEl && cursorDot && cursorRing &&
      window.matchMedia && window.matchMedia("(pointer: fine)").matches
    ) {
      cursorEl.classList.add("is-hidden");
      var mx = -100, my = -100, rx = -100, ry = -100;
      document.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        mx = e.clientX;
        my = e.clientY;
        cursorDot.style.transform = "translate3d(" + mx + "px," + my + "px,0)";
        cursorEl.classList.remove("is-hidden");
      });
      document.addEventListener("pointerleave", function () {
        cursorEl.classList.add("is-hidden");
      });
      (function ringLoop() {
        rx += (mx - rx) * 0.16;
        ry += (my - ry) * 0.16;
        cursorRing.style.transform = "translate3d(" + rx + "px," + ry + "px,0)";
        requestAnimationFrame(ringLoop);
      })();
    }

    var lookYaw = 0;
    var lookPitch = 0;
    var targetYaw = 0;
    var targetPitch = 0;
    var lastLookMove = 0;
    var lastLookPaint = 0;

    document.addEventListener("pointermove", function (e) {
      if (e.pointerType === "touch") return;
      var nx = e.clientX / window.innerWidth - 0.5;
      var ny = e.clientY / window.innerHeight - 0.5;
      targetYaw = nx * 0.4;
      targetPitch = -ny * 0.3;
      lastLookMove = performance.now();
    });

    (function lookLoop() {
      var now = performance.now();
      var idle = now - lastLookMove > 700;
      var ty = idle ? 0 : targetYaw;
      var tp = idle ? 0 : targetPitch;
      var k = idle ? 0.05 : 0.045;
      lookYaw += (ty - lookYaw) * k;
      lookPitch += (tp - lookPitch) * k;
      var moving =
        Math.abs(lookYaw) + Math.abs(lookPitch) > 0.0008 ||
        Math.abs(ty) + Math.abs(tp) > 0.0008;
      if (paletteTween) paletteTween(now);
      if (moving && now - lastLookPaint > 1000 / 24) {
        lastLookPaint = now;
        refresh();
      }
      requestAnimationFrame(lookLoop);
    })();

    var exportBtn = document.getElementById("export-btn");

    function exportPng() {
      var ew = 1080;
      var eh = 1080;

      var ec = document.createElement("canvas");
      ec.width = ew;
      ec.height = eh;
      var ectx = ec.getContext("2d", { alpha: false });
      if (!ectx) return;

      var eview = new View(canvas, hero);
      eview.w = ew;
      eview.h = eh;
      eview.dpr = 1;
      eview.scale = Math.max(
        60,
        Math.min(
          (ew * CONFIG.view.widthFill) / CONFIG.view.halfWidth,
          (eh * CONFIG.view.heightFill) / CONFIG.view.halfHeight
        )
      );
      eview.originX = ew / 2;
      eview.baseOriginY = eh / 2 + CONFIG.view.compositionCenterY * eview.scale;
      eview.sizeFactor = clamp(
        0.55 + 0.45 * (eview.scale / CONFIG.text.referenceScale),
        0.72,
        1.2
      );
      eview.textScale =
        (view.sizeFactor / eview.sizeFactor) * (eview.scale / view.scale);
      eview.setCamera(CONFIG.camera.pitch, CONFIG.camera.yaw);
      eview.originY =
        eview.baseOriginY -
        CONFIG.flower.centerY * (1 - eview.cp) * eview.scale +
        (CONFIG.flower.typeOffsetY || 0) * eview.scale;

      var erenderer = new CanvasRenderer(ectx);
      erenderer.resize(ew, eh, 1);

      var t = Math.max(idleAt + 1, controller.elapsed);
      controller.stop();
      flower.update(t, 16.7);
      flower.quality = 1;

      var total = flower.sorted.length;
      var done = 0;
      erenderer.begin();
      var gcx = eview.originX;
      var gcy =
        eview.originY - CONFIG.flower.centerY * eview.cp * eview.scale;
      var grad = ectx.createRadialGradient(
        gcx,
        gcy,
        0,
        gcx,
        gcy,
        Math.max(ew, eh) * 0.62
      );
      grad.addColorStop(0, bgGlow);
      grad.addColorStop(0.38, BG_MID);
      grad.addColorStop(0.68, BG);
      ectx.fillStyle = grad;
      ectx.fillRect(0, 0, ew, eh);
      erenderer.backdrop(
        eview.originX,
        eview.originY - CONFIG.flower.centerY * eview.cp * eview.scale,
        eview.scale * 1.15
      );

      if (exportBtn) exportBtn.disabled = true;
      showLoader("Painting your bloom…", 0);

      function chunk() {
        var end = Math.min(total, done + 4);
        flower.draw(erenderer, eview, t, done, end);
        done = end;
        showLoader("Painting your bloom…", (done / total) * 0.94);
        if (done < total) {
          requestAnimationFrame(chunk);
          return;
        }
        erenderer.end();
        showLoader("Encoding PNG…", 0.97);
        ec.toBlob(function (blob) {
          if (blob) {
            var a = document.createElement("a");
            var url = URL.createObjectURL(blob);
            a.href = url;
            a.download = "florilegium-1080.png";
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(function () {
              URL.revokeObjectURL(url);
            }, 5000);
          }
          if (exportBtn) exportBtn.disabled = false;
          hideLoader();
          if (!reduced()) controller.start();
        }, "image/png");
      }
      requestAnimationFrame(chunk);
    }

    if (exportBtn) {
      exportBtn.addEventListener("click", function () {
        exportBtn.classList.remove("is-popping");
        void exportBtn.offsetWidth;
        exportBtn.classList.add("is-popping");
        exportPng();
      });
      exportBtn.addEventListener("animationend", function () {
        exportBtn.classList.remove("is-popping");
      });
    }

    var bootedAt = performance.now();
    setTimeout(function () {
      hideLoader();
    }, Math.max(0, 380 - (performance.now() - bootedAt)));

    window.FlowerHero = {
      replay: replay,
      seek: function (seconds) {
        controller.seek(clamp(seconds, 0, 60));
      },
      play: function () {
        controller.start();
      },
      pause: function () {
        controller.stop();
      },
      stats: function () {
        var fragments = 0;
        var sizeSum = 0;
        var alphaSum = 0;
        for (var i = 0; i < flower.petals.length; i++) {
          var list = flower.petals[i].fragments;
          fragments += list.length;
          for (var k = 0; k < list.length; k++) {
            sizeSum += list[k].size;
            alphaSum += list[k].alpha;
          }
        }
        var leafCount = 0;
        return {
          petals: flower.petals.length,
          flowerFragments: fragments,
          stemFragments: 0,
          leafFragments: leafCount,
          avgSize: Math.round((sizeSum / Math.max(1, fragments)) * 100) / 100,
          avgAlpha: Math.round((alphaSum / Math.max(1, fragments)) * 100) / 100,
          scale: Math.round(view.scale),
          sizeFactor: Math.round(view.sizeFactor * 100) / 100,
          quality: Math.round(flower.quality * 100) / 100,
          frameMs: Math.round(flower.frameEma * 10) / 10,
          lastDraw: flower.debug
            ? {
                drawn: flower.debug.drawn,
                avgOpacity:
                  Math.round(
                    (flower.debug.opacity / Math.max(1, flower.debug.drawn)) * 100
                  ) / 100,
                bbox: [
                  Math.round(flower.debug.minX),
                  Math.round(flower.debug.minY),
                  Math.round(flower.debug.maxX),
                  Math.round(flower.debug.maxY)
                ],
                msClip: Math.round(flower.debug.msClip * 10) / 10,
                msUpdate: Math.round(flower.debug.msUpdate * 10) / 10,
                msDraw: Math.round(flower.debug.msDraw * 10) / 10,
                msTotal: Math.round(flower.debug.msTotal * 10) / 10
              }
            : null
        };
      },
      get time() {
        return controller.elapsed;
      },

      get _flower() {
        return flower;
      },
      _view: view,
      _idleCache: idleCache
    };
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
