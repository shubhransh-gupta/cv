/**
 * LUNAR ENGINE — REVERSE-ENGINEERED RMOON ARCHITECTURE FOR SHUBHRANSH GUPTA
 * Procedural Point-Cloud 3D Moon · Biometric HUD · Isometric Shaders · Zero Dependencies
 * Locked 60/120 FPS on all devices · High-Performance Client Execution
 */

(function () {
  'use strict';

  // Global loading state flag for accelerated 3D procedural moon rotation
  window.__lunarLoading = !!document.getElementById('lunar-loader');

  /* ==========================================================================
     1. PROCEDURAL 3D LUNAR SPHERE (REVERSE-ENGINEERED FROM RMOON.ME)
     ========================================================================== */
  class ProceduralMoon {
    constructor(container) {
      this.root = typeof container === 'string' ? document.querySelector(container) : container;
      if (!this.root) return;

      this.canvas = this.root.querySelector('.nh-moon__canvas');
      this.grab = this.root.querySelector('.nh-moon__grab');
      if (!this.canvas) return;

      this.ctx = this.canvas.getContext('2d');
      if (!this.ctx) return;

      // Base mathematical constants
      this.Gl = 1283;
      this.Kl = 110;
      this.ql = 641.5;
      this.Jl = 376;
      this.Yl = 375.5; // Radius
      this.Xl = 1.42;  // Orbit scale
      this.Zl = '#cfeaff'; // Dot color
      this.X = 720;    // Longitude samples
      this.Ql = 360;   // Latitude samples
      this.$l = 2.2;
      this.eu = 2;
      this.tu = 1.25;
      this.nu = 32;
      this.ru = 2.6;
      this.iu = 0.04;
      this.au = 3;
      this.ou = 12;
      this.su = 4;
      this.cu = 0.4;
      this.lu = 1400;
      this.uu = 3;
      this.du = 6.5;   // Base cosmic cruising spin rate (deg/s)
      this.activeDu = (typeof window !== 'undefined' && window.__lunarLoading) ? 36.0 : 6.5; // High-velocity spin during loading phase
      this.fu = 1.6;   // Satellite rate (visibly orbiting dot)
      this.pu = 50;
      this.mu = 720;

      this.a = 1503;
      this.o = this.toRad(22);
      this.s = this.toRad(16);
      this.c = [207, 234, 255];

      // Dynamic motion state
      this.F = 1;
      this.R = 1;
      this.De = 1;
      this.Oe = 1;
      this.ke = 1;
      this.Ae = 1;
      this.je = 0;
      this.Me = 0;  // Rotation Y angle
      this.Ne = 20; // Satellite orbit angle
      this.Pe = false; // Is dragging
      this.Fe = null;  // Drag pointer state
      this.W = 0;   // Inertia angular velocity
      this.G = 0;
      this.Ie = 0;
      this.Le = true;
      this.ze = 0;
      this.K = true;
      this.Ve = false;
      this.He = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // Craters & terrain precomputations
      this.initTerrain();
      this.initEvents();
      this.onResize();

      // Start animation loop
      this.animate = this.animate.bind(this);
      this.requestFrame();
    }

    toRad(deg) {
      return deg * Math.PI / 180;
    }

    packColor(r, g, b) {
      return ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }

    sphereProject(e, t, n) {
      return [
        this.ql + this.Yl * e,
        this.Jl - this.Yl * (t * Math.cos(this.o) - n * Math.sin(this.o)),
        t * Math.sin(this.o) + n * Math.cos(this.o)
      ];
    }

    latLonToSphere(lat, lon) {
      return this.sphereProject(
        Math.cos(lat) * Math.sin(lon),
        Math.sin(lat),
        Math.cos(lat) * Math.cos(lon)
      );
    }

    orbitProject(e) {
      const t = this.Xl * Math.cos(e);
      return this.sphereProject(
        t * Math.cos(this.s),
        t * Math.sin(this.s),
        this.Xl * Math.sin(e)
      );
    }

    range(start, end, step) {
      return Array.from({ length: Math.floor((end - start) / step) + 1 }, (_, r) => this.toRad(start + r * step));
    }

    splitFrontBack(pointsList, classifier) {
      const res = { front: [], back: [] };
      for (const line of pointsList) {
        let currentSide = null;
        let buf = [];
        line.forEach((pt, idx) => {
          const side = classifier(pt);
          if (side !== currentSide) {
            if (currentSide && buf.length > 1) res[currentSide].push(buf);
            buf = [];
            if (side && currentSide && buf.length > 0) {
              buf.push([line[idx - 1][0], line[idx - 1][1]]);
            }
          }
          if (side) buf.push([pt[0], pt[1]]);
          currentSide = side;
        });
        if (currentSide && buf.length > 1) res[currentSide].push(buf);
      }
      return res;
    }

    initTerrain() {
      const rngGen = (seed) => {
        return () => {
          seed = (seed + 1831565813) | 0;
          let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
          t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
          return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
      };

      const clamp = (v) => Math.min(Math.max(v, 0), 1);
      const hash2D = (e, t) => {
        let n = Math.imul(e ^ 2654435769, 2246822507) ^ Math.imul(t + 1663821227, 3266489909);
        n ^= n >>> 13;
        n = Math.imul(n, 668265261);
        n ^= n >>> 15;
        return (n >>> 0) / 4294967296;
      };

      // Major crater coordinate definitions
      const majorCraters = [
        [12, 22, 8], [-32, -38, 7], [-44, -8, 5], [46, -2, 5],
        [-14, 40, 5], [2, -52, 4.5], [34, 30, 3.5], [-4, -14, 3],
        [-52, 26, 3], [22, 52, 2.5], [-24, 12, 2], [56, 30, 2]
      ];
      const rng = rngGen(7);
      const randomCraters = Array.from({ length: 90 }, () => [
        Math.asin(rng() * 1.8 - 0.9) * (180 / Math.PI),
        rng() * 360 - 180,
        1 + Math.pow(rng(), 3) * 2.6
      ]);
      this.C = [...majorCraters, ...randomCraters];
      this.w = [[28, -32, 16, 0], [6, 8, 11, 2], [-18, -12, 9, 4], [-38, 48, 8, 1]];

      // Precompute terrain maps
      this.albedo = new Float32Array(this.X * this.Ql);
      this.terrainHeight = new Float32Array(this.X * this.Ql);
      const n = Math.PI / this.Ql;

      for (let t = 0; t < this.Ql; t++) {
        const r = Math.PI / 2 - (t + 0.5) * n;
        for (let i = 0; i < this.X; i++) {
          const a = (i + 0.5) * n - Math.PI;
          this.albedo[t * this.X + i] = 0.86 + 0.05 * Math.sin(3 * a + 2.1 * r * 3) + 0.04 * Math.sin(7 * a - 5 * r + 1.3) + 0.03 * Math.sin(13 * a + 11 * r + 0.4);
        }
      }

      const greatCircleDist = (e, t, n, r) => {
        const i = Math.sin(e) * Math.sin(n) + Math.cos(e) * Math.cos(n) * Math.cos(t - r);
        return Math.acos(Math.min(1, Math.max(-1, i)));
      };

      const applyCraterCircle = (e, t, radius, fn) => {
        const i = Math.PI / this.Ql;
        const a = Math.max(0, Math.floor((Math.PI / 2 - e - radius) / i));
        const o = Math.min(359, Math.ceil((Math.PI / 2 - e + radius) / i));
        const s = Math.min(Math.PI, radius / Math.max(0.05, Math.cos(e)));
        const c = Math.floor((t - s + Math.PI) / i);
        const l = Math.ceil((t + s + Math.PI) / i);

        for (let sRow = a; sRow <= o; sRow++) {
          const aLat = Math.PI / 2 - (sRow + 0.5) * i;
          for (let oCol = c; oCol <= l; oCol++) {
            const cIdx = (oCol % this.X + this.X) % this.X;
            const lLon = (cIdx + 0.5) * i - Math.PI;
            const u = greatCircleDist(e, t, aLat, lLon);
            if (u > radius) continue;
            const d = Math.atan2(aLat - e, Math.atan2(Math.sin(lLon - t), Math.cos(lLon - t)) * Math.cos(e));
            fn(sRow * this.X + cIdx, u, d);
          }
        }
      };

      for (const [t, nVal, r, i] of this.w) {
        const [a, o, s] = [this.toRad(t), this.toRad(nVal), this.toRad(r)];
        applyCraterCircle(a, o, s * 1.5, (idx, u, d) => {
          const aVar = s * (1 + 0.16 * Math.sin(3 * d + i) + 0.08 * Math.sin(5 * d + 2 * i));
          const oVar = clamp((aVar * 1.12 - u) / (aVar * 0.24));
          this.albedo[idx] = this.albedo[idx] * (1 - 0.55 * oVar);
        });
      }

      for (const [nVal, r, i] of this.C) {
        const [a, o, s] = [this.toRad(nVal), this.toRad(r), this.toRad(i)];
        const c = 0.42 * s;
        applyCraterCircle(a, o, s * 2.2, (idx, u) => {
          const aRatio = u / s;
          if (aRatio < 1) {
            this.terrainHeight[idx] += c * (aRatio * aRatio - 1);
          } else if (aRatio < 1.45) {
            this.terrainHeight[idx] += c * 0.35 * Math.pow(1 - (aRatio - 1) / 0.45, 2);
          }
          if (i >= 3 && aRatio > 0.9) {
            this.albedo[idx] += 0.1 * clamp(1 - (aRatio - 1) / 1.2);
          }
        });
      }

      // Normal map gradients
      this.gx = new Float32Array(this.X * this.Ql);
      this.gy = new Float32Array(this.X * this.Ql);
      for (let e = 1; e < 359; e++) {
        const a = Math.max(0.05, Math.cos(Math.PI / 2 - (e + 0.5) * n));
        for (let o = 0; o < this.X; o++) {
          const s = e * this.X + o;
          const c = e * this.X + (o + 1) % this.X;
          const l = e * this.X + (o - 1 + this.X) % this.X;
          this.gx[s] = (this.terrainHeight[c] - this.terrainHeight[l]) / (2 * n * a);
          this.gy[s] = (this.terrainHeight[s - this.X] - this.terrainHeight[s + this.X]) / (2 * n);
        }
      }

      // Final terrain buffers
      const totalPixels = this.X * this.Ql;
      this.normAlbedo = new Float32Array(totalPixels);
      this.normGe = new Float32Array(totalPixels);
      this.normGn = new Float32Array(totalPixels);
      this.normLen = new Float32Array(totalPixels);

      for (let a = 0; a < totalPixels; a++) {
        const r = 1 / Math.sqrt(1 + this.ru * this.ru * (this.gx[a] * this.gx[a] + this.gy[a] * this.gy[a]));
        this.normAlbedo[a] = 0.92 * Math.pow(this.albedo[a], 1.6);
        this.normGe[a] = this.ru * this.gx[a] * r;
        this.normGn[a] = this.ru * this.gy[a] * r;
        this.normLen[a] = r;
      }

      // Light vector
      const lightVec = [-0.74, 0.44, 0.5];
      const lightHyp = Math.hypot(...lightVec);
      this.te = lightVec.map((v) => v / lightHyp);

      // Lat/lon grid line geometry
      const classifier = (e) => (e[2] >= 0 ? 'front' : 'back');
      this.latLines = this.splitFrontBack(
        [-60, -30, 0, 30, 60].map((e) => this.range(0, 360, 3).map((t) => this.latLonToSphere(this.toRad(e), t))),
        classifier
      );

      const orbitClassifier = (e) =>
        e[2] >= 0 ? 'front' : Math.hypot(e[0] - this.ql, e[1] - this.Jl) > this.Yl ? 'back' : null;
      this.orbitLine = this.splitFrontBack([this.range(0, 360, 2).map((a) => this.orbitProject(a))], orbitClassifier);

      // Find orbit starting angle
      let startAngle = 0;
      for (; startAngle < 360 && (!orbitClassifier(this.orbitProject(this.toRad(startAngle))) || orbitClassifier(this.orbitProject(this.toRad(startAngle + 1))));) {
        startAngle++;
      }
      this.ge = startAngle - 4;

      // Color lookup tables
      this.colorCache = new Map();
      this.offscreenCanvas = document.createElement('canvas');
      this.offscreenCtx = this.offscreenCanvas.getContext('2d');
    }

    computeGeometryLookup(dotCount) {
      if (this.colorCache.has(dotCount)) return this.colorCache.get(dotCount);

      const cosO = Math.cos(this.o);
      const sinO = Math.sin(this.o);
      const r = this.te[0];
      const i = this.te[1] * cosO + this.te[2] * sinO;
      const a = -this.te[1] * sinO + this.te[2] * cosO;
      const s = Math.PI / this.Ql;

      const c = { index: [], row: [], col: [], lp: [], le: [], ln: [], limb: [], threshold: [] };
      const rowStart = new Int32Array(dotCount + 1);

      const noiseGen = (l, o) => {
        const frac = (v) => v - Math.floor(v);
        return frac(52.9829189 * frac(0.06711056 * l + 0.00583715 * o));
      };

      for (let oRow = 0; oRow < dotCount; oRow++) {
        rowStart[oRow] = c.index.length;
        const u = 1 - ((oRow + 0.5) / dotCount) * 2;
        for (let lCol = 0; lCol < dotCount; lCol++) {
          const d = ((lCol + 0.5) / dotCount) * 2 - 1;
          const f = d * d + u * u;
          if (f > 1) continue;
          const p = Math.sqrt(1 - f);
          const m = d;
          const h = u * cosO + p * sinO;
          const g = -u * sinO + p * cosO;
          const asinH = Math.asin(h);
          const atanMG = Math.atan2(m, g);
          const sinH = Math.sin(asinH);
          const cosH = Math.cos(asinH);
          const sinMG = Math.sin(atanMG);
          const cosMG = Math.cos(atanMG);

          c.index.push(oRow * dotCount + lCol);
          c.row.push(Math.min(359, Math.floor((Math.PI / 2 - asinH) / s)) * this.X);
          c.col.push((atanMG + Math.PI) / s);
          c.lp.push(m * r + h * i + g * a);
          c.le.push(cosMG * r - sinMG * a);
          c.ln.push(-sinH * sinMG * r + cosH * i - sinH * cosMG * a);
          c.limb.push(0.8 + 0.2 * p);
          c.threshold.push(noiseGen(lCol, oRow));
        }
      }
      rowStart[dotCount] = c.index.length;

      const lookup = {
        dots: dotCount,
        index: Int32Array.from(c.index),
        row: Int32Array.from(c.row),
        col: Float32Array.from(c.col),
        lp: Float32Array.from(c.lp),
        le: Float32Array.from(c.le),
        ln: Float32Array.from(c.ln),
        limb: Float32Array.from(c.limb),
        threshold: Float32Array.from(c.threshold),
        rowStart: rowStart
      };

      this.colorCache.set(dotCount, lookup);
      return lookup;
    }

    renderMoonDotTexture(spinAngle, dotScale, dotCount) {
      const geo = this.computeGeometryLookup(dotCount);
      if (this.offscreenCanvas.width !== dotCount) {
        this.offscreenCanvas.width = this.offscreenCanvas.height = dotCount;
        this.imgData = this.offscreenCtx.createImageData(dotCount, dotCount);
        this.pixels = new Uint32Array(this.imgData.data.buffer);
      }

      this.pixels.fill(0);
      const dotColor = this.packColor(...this.c);
      const E = (this.toRad(spinAngle) / Math.PI) * this.Ql;
      const maxDots = dotScale >= 1 ? geo.dots : Math.floor(geo.dots * dotScale);
      const totalRendered = geo.rowStart[Math.min(geo.dots, maxDots)];

      for (let i = 0; i < totalRendered; i++) {
        let t = geo.col[i] - E;
        t -= Math.floor(t / this.X) * this.X;
        const nIdx = geo.row[i] + Math.min(719, t | 0);
        const lightIntensity = Math.max(0, geo.lp[i] * this.normLen[nIdx] - this.normGe[nIdx] * geo.le[i] - this.normGn[nIdx] * geo.ln[i]);
        const lit = this.normAlbedo[nIdx] * lightIntensity * Math.sqrt(Math.sqrt(lightIntensity)) * geo.limb[i] + this.iu > geo.threshold[i];

        if (lit) {
          this.pixels[geo.index[i]] = dotColor;
        }
      }

      this.offscreenCtx.putImageData(this.imgData, 0, 0);
      return this.offscreenCanvas;
    }

    renderSatellite(ctx, orbitAngle, targetSide) {
      const orbitClassifier = (e) =>
        e[2] >= 0 ? 'front' : Math.hypot(e[0] - this.ql, e[1] - this.Jl) > this.Yl ? 'back' : null;

      const rot = this.ge + 360 * orbitAngle;
      const pt = this.orbitProject(this.toRad(rot));
      if (orbitClassifier(pt) === targetSide) {
        ctx.save();
        ctx.globalAlpha = 1;
        ctx.shadowBlur = 16 * this.F;
        ctx.shadowColor = '#1f94ff';
        ctx.fillStyle = '#a8dcff';
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    drawLines(ctx, paths, alpha, dashes = []) {
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.setLineDash(dashes.map((d) => d / this.De));
      ctx.beginPath();
      for (const line of paths) {
        ctx.moveTo(line[0][0], line[0][1]);
        for (let i = 1; i < line.length; i++) {
          ctx.lineTo(line[i][0], line[i][1]);
        }
      }
      ctx.stroke();
      ctx.restore();
    }

    render(ctx, scale, rotAngle, satAngle) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      ctx.setTransform(scale, 0, 0, scale, this.Kl * scale, this.Kl * scale);
      ctx.strokeStyle = this.Zl;
      ctx.fillStyle = this.Zl;
      ctx.lineWidth = 1 / this.De;
      ctx.lineJoin = 'round';

      // Back lines & orbit
      this.drawLines(ctx, this.latLines.back, 0.12, [2, 5]);
      this.drawLines(ctx, this.orbitLine.back, 0.45, [4, 6]);
      this.renderSatellite(ctx, satAngle / 360, 'back');

      // Texture dots
      const dotResolution = 340;
      const tex = this.renderMoonDotTexture(rotAngle, 1, dotResolution);
      ctx.save();
      ctx.globalAlpha = 1;
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(tex, 266, 0.5, 2 * this.Yl, 2 * this.Yl);
      ctx.restore();

      // Front lines & orbit
      this.drawLines(ctx, this.latLines.front, 0.2);
      this.drawLines(ctx, this.orbitLine.front, 0.9);
      this.renderSatellite(ctx, satAngle / 360, 'front');

      // Scanline CRT raster overlay
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = 'destination-out';
      ctx.globalAlpha = 0.35;
      ctx.fillStyle = '#000';
      const scanStep = 3 * this.F;
      for (let y = 0; y < ctx.canvas.height; y += scanStep) {
        ctx.fillRect(0, Math.round(y), ctx.canvas.width, 1);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = this.Zl;
      ctx.globalAlpha = 1;
    }

    onResize() {
      const w = parseFloat(getComputedStyle(this.root).width);
      if (!w) return;
      this.F = Math.min(window.devicePixelRatio || 1, 2);
      this.R = (w / this.Gl) * this.F;
      this.canvas.width = Math.round(this.a * this.R);
      this.canvas.height = Math.round(1054.5 * this.R);
      this.draw();
    }

    draw() {
      if (this.ctx) {
        this.render(this.ctx, this.R, this.Me, this.Ne);
      }
    }

    initEvents() {
      const resizeObserver = new ResizeObserver(() => this.onResize());
      resizeObserver.observe(this.root);
      window.addEventListener('orientationchange', () => {
        setTimeout(() => this.onResize(), 120);
      });

      if (this.grab) {
        this.grab.addEventListener('pointerdown', (e) => {
          if (e.button !== 0) return;
          this.grab.setPointerCapture(e.pointerId);
          this.Fe = { x: e.clientX, t: e.timeStamp, speed: 0 };
          this.Pe = true;
          this.grab.classList.add('is-grabbing');
          this.W = 0;
        });

        this.grab.addEventListener('pointerenter', () => {
          if (!this.Pe && this.W === 0) {
            this.W = (Math.random() > 0.5 ? 25 : -25);
            this.requestFrame();
          }
        });

        this.grab.addEventListener('pointermove', (e) => {
          if (!this.Fe) return;
          const w = parseFloat(getComputedStyle(this.root).width);
          const sensitivity = w ? (180 / Math.PI) / ((this.Yl / this.Gl) * w) : 0.2;
          const dx = (e.clientX - this.Fe.x) * sensitivity;
          const dt = Math.max(1, e.timeStamp - this.Fe.t) / 1000;

          this.Me = ((this.Me + dx) % 360 + 360) % 360;
          this.Fe.speed = this.Fe.speed * 0.6 + (dx / dt) * 0.4;
          this.Fe.x = e.clientX;
          this.Fe.t = e.timeStamp;
          this.requestFrame();
        });

        const onPointerUp = (e) => {
          if (!this.Fe) return;
          const isQuick = e.timeStamp - this.Fe.t < 80;
          if (isQuick) {
            this.W = Math.max(-720, Math.min(this.mu, this.Fe.speed));
          }
          this.Fe = null;
          this.Pe = false;
          this.grab.classList.remove('is-grabbing');
          this.requestFrame();
        };

        this.grab.addEventListener('pointerup', onPointerUp);
        this.grab.addEventListener('pointercancel', onPointerUp);
      }
    }

    animate(now) {
      this.Ie = 0;
      let shouldContinue = true;

      if (!this.Fe && this.W !== 0) {
        if (!this.G) this.G = now;
        const dt = (now - this.G) / 1000;
        this.G = now;
        this.Me = ((this.Me + this.W * dt) % 360 + 360) % 360;
        this.W *= Math.exp(-1.8 * dt);
        if (Math.abs(this.W) < 1) this.W = 0;
      } else {
        this.G = 0;
      }

      if (!this.Fe) {
        if (!this.ze) this.ze = now;
        const dt = now - this.ze;
        if (dt >= this.pu) {
          this.ze = now;
          const targetDu = (typeof window !== 'undefined' && window.__lunarLoading) ? 36.0 : this.du;
          this.activeDu += (targetDu - this.activeDu) * 0.08;
          this.Me = (this.Me + (this.activeDu * dt) / 1000) % 360;
          this.Ne = (this.Ne + (this.fu * dt) / 1000) % 360;
        }
      } else {
        this.ze = 0;
      }

      this.draw();
      this.requestFrame();
    }

    requestFrame() {
      if (!this.Ie) {
        this.Ie = requestAnimationFrame(this.animate);
      }
    }
  }

  /* ==========================================================================
     2. BIOMETRIC & RADAR HUD VISUALS (FOR ABOUT DOSSIER)
     ========================================================================== */
  class BiometricPortraitRevealController {
    static init() {
      const box = document.getElementById('id-portrait-box');
      const realImg = document.getElementById('id-portrait-real');
      if (!box || !realImg) return;

      let isHovered = false;
      let targetX = 85;
      let targetY = 107;
      let currentX = 85;
      let currentY = 107;
      let rafId = null;

      const render = () => {
        // High-framerate fluid cursor spring tracking (0.35 lerp)
        currentX += (targetX - currentX) * 0.35;
        currentY += (targetY - currentY) * 0.35;

        box.style.setProperty('--lens-x', currentX.toFixed(1) + 'px');
        box.style.setProperty('--lens-y', currentY.toFixed(1) + 'px');

        if (isHovered || Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
          rafId = requestAnimationFrame(render);
        } else {
          rafId = null;
        }
      };

      const setCoordsFromEvent = (clientX, clientY) => {
        const rect = box.getBoundingClientRect();
        targetX = Math.max(0, Math.min(rect.width, clientX - rect.left));
        targetY = Math.max(0, Math.min(rect.height, clientY - rect.top));
      };

      box.addEventListener('pointerenter', (e) => {
        isHovered = true;
        const rect = box.getBoundingClientRect();
        targetX = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
        targetY = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
        currentX = targetX;
        currentY = targetY;
        box.style.setProperty('--lens-x', currentX.toFixed(1) + 'px');
        box.style.setProperty('--lens-y', currentY.toFixed(1) + 'px');
        box.style.setProperty('--lens-opacity', '1');
        if (!rafId) rafId = requestAnimationFrame(render);
      });

      box.addEventListener('pointermove', (e) => {
        setCoordsFromEvent(e.clientX, e.clientY);
        if (!rafId) rafId = requestAnimationFrame(render);
      });

      box.addEventListener('pointerleave', () => {
        isHovered = false;
        box.style.setProperty('--lens-opacity', '0');
      });

      // Mobile touch interactions
      box.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          isHovered = true;
          setCoordsFromEvent(e.touches[0].clientX, e.touches[0].clientY);
          currentX = targetX;
          currentY = targetY;
          box.style.setProperty('--lens-x', currentX.toFixed(1) + 'px');
          box.style.setProperty('--lens-y', currentY.toFixed(1) + 'px');
          box.style.setProperty('--lens-opacity', '1');
          if (!rafId) rafId = requestAnimationFrame(render);
        }
      }, { passive: true });

      box.addEventListener('touchmove', (e) => {
        if (e.touches && e.touches[0]) {
          setCoordsFromEvent(e.touches[0].clientX, e.touches[0].clientY);
          if (!rafId) rafId = requestAnimationFrame(render);
        }
      }, { passive: true });

      box.addEventListener('touchend', () => {
        isHovered = false;
        box.style.setProperty('--lens-opacity', '0');
      });

      box.addEventListener('touchcancel', () => {
        isHovered = false;
        box.style.setProperty('--lens-opacity', '0');
      });
    }
  }

  class BiometricHUD {
    static initPortrait(canvasId) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 2;
      const displayW = 170;
      const displayH = 215;
      canvas.width = displayW * dpr;
      canvas.height = displayH * dpr;
      canvas.style.width = displayW + 'px';
      canvas.style.height = displayH + 'px';
      ctx.scale(dpr, dpr);

      ctx.fillStyle = '#09090c';
      ctx.fillRect(0, 0, displayW, displayH);

      // Procedural stippled biometric portrait
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = 'assets/images/profile-pixelated.png';
      img.onload = () => {
        const off = document.createElement('canvas');
        off.width = displayW;
        off.height = displayH;
        const octx = off.getContext('2d');
        if (!octx) return;

        // Cover fit aspect ratio
        const imgAspect = img.width / img.height;
        const boxAspect = displayW / displayH;
        let sW, sH, sX, sY;
        if (imgAspect > boxAspect) {
          sH = img.height;
          sW = img.height * boxAspect;
          sX = (img.width - sW) / 2;
          sY = 0;
        } else {
          sW = img.width;
          sH = img.width / boxAspect;
          sX = 0;
          sY = (img.height - sH) / 2;
        }
        octx.drawImage(img, sX, sY, sW, sH, 0, 0, displayW, displayH);

        const imgData = octx.getImageData(0, 0, displayW, displayH);
        const data = imgData.data;

        ctx.fillStyle = '#09090c';
        ctx.fillRect(0, 0, displayW, displayH);

        // Stippled pixelated point-cloud portrait matching Tier 1 & 3D Moon
        const step = 2.5;
        for (let y = 0; y < displayH; y += step) {
          for (let x = 0; x < displayW; x += step) {
            const px = Math.floor(x);
            const py = Math.floor(y);
            const idx = (py * displayW + px) * 4;
            let lum = 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
            lum = Math.pow(lum / 255, 1.25) * 255;
            if (lum > 25) {
              const r = (lum / 255) * (step * 0.72);
              const alpha = Math.min(1, (lum / 255) * 1.15);
              ctx.fillStyle = `rgba(207, 234, 255, ${alpha.toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(x, y, Math.max(0.65, r), 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      };
      img.onerror = () => {
        const fallbackImg = document.getElementById('id-portrait-img');
        if (fallbackImg) fallbackImg.style.display = 'block';
        if (canvas) canvas.style.display = 'none';
      };
    }

    static initRadar(canvasId) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 240;
      canvas.height = 90;

      let angle = 0;
      const render = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;
        const r = 32;

        ctx.strokeStyle = 'rgba(207, 234, 255, 0.2)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(cx, cy, r, r * 0.45, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating radar line
        const rx = cx + r * Math.cos(angle);
        const ry = cy + r * 0.45 * Math.sin(angle);
        ctx.strokeStyle = '#cfeaff';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(rx, ry);
        ctx.stroke();

        // Pulse dot
        ctx.fillStyle = '#78beff';
        ctx.beginPath();
        ctx.arc(rx, ry, 2.5, 0, Math.PI * 2);
        ctx.fill();

        angle += 0.035;
        requestAnimationFrame(render);
      };
      render();
    }

    static updateLiveClock(target = 'id-live-clock') {
      const getElements = () => {
        if (target.startsWith('#') || target.startsWith('.') || target.startsWith('[')) {
          return Array.from(document.querySelectorAll(target));
        }
        const byId = document.getElementById(target);
        if (byId) return [byId];
        return Array.from(document.querySelectorAll(target));
      };

      const update = () => {
        const elements = getElements();
        if (!elements.length) return;
        const d = new Date();
        const istOffset = 5.5 * 60 * 60 * 1000;
        const istDate = new Date(d.getTime() + (d.getTimezoneOffset() * 60000) + istOffset);
        let h = istDate.getHours();
        const m = String(istDate.getMinutes()).padStart(2, '0');
        const s = String(istDate.getSeconds()).padStart(2, '0');
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        const timeStr = `${h}:${m}:${s} ${ampm} (IST)`;
        elements.forEach((el) => {
          el.textContent = timeStr;
        });
      };
      update();
      setInterval(update, 1000);
    }
  }

  /* ==========================================================================
     3. ISOMETRIC WIREFRAME SHADERS (FOR SERVICES OFFERINGS)
     ========================================================================== */
  class IsometricServicesArt {
    static initCardArt(canvasId, type) {
      const canvas = document.getElementById(canvasId);
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = 480;
      canvas.height = 270;

      let frame = 0;
      const render = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        ctx.save();
        ctx.translate(cx, cy);

        const glowColor = 'rgba(120, 190, 255, 0.8)';
        ctx.strokeStyle = glowColor;
        ctx.shadowColor = '#4696ff';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 1.2;

        const isoX = (x, y) => (x - y) * Math.cos(Math.PI / 6);
        const isoY = (x, y, z) => (x + y) * Math.sin(Math.PI / 6) - z;

        if (type === 'brand') {
          for (let layer = 0; layer < 3; layer++) {
            const zOff = layer * 28 + Math.sin(frame * 0.04 + layer) * 5;
            ctx.beginPath();
            const s = 65;
            ctx.moveTo(isoX(-s, -s), isoY(-s, -s, zOff));
            ctx.lineTo(isoX(s, -s), isoY(s, -s, zOff));
            ctx.lineTo(isoX(s, s), isoY(s, s, zOff));
            ctx.lineTo(isoX(-s, s), isoY(-s, s, zOff));
            ctx.closePath();
            ctx.stroke();

            ctx.fillStyle = 'rgba(207, 234, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(isoX(0, 0), isoY(0, 0, zOff), 3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (type === 'web') {
          for (let layer = 0; layer < 4; layer++) {
            const zOff = layer * 22 + Math.cos(frame * 0.035 + layer * 0.8) * 4;
            const w = 75;
            const h = 45;
            ctx.beginPath();
            ctx.moveTo(isoX(-w, -h), isoY(-w, -h, zOff));
            ctx.lineTo(isoX(w, -h), isoY(w, -h, zOff));
            ctx.lineTo(isoX(w, h), isoY(w, h, zOff));
            ctx.lineTo(isoX(-w, h), isoY(-w, h, zOff));
            ctx.closePath();
            ctx.stroke();
          }
        } else {
          const nodes = 12;
          const radius = 55;
          ctx.beginPath();
          for (let i = 0; i < nodes; i++) {
            const a = (i / nodes) * Math.PI * 2 + frame * 0.02;
            const x = Math.cos(a) * radius;
            const y = Math.sin(a) * radius;
            const z = Math.sin(a * 3 + frame * 0.05) * 18;
            const ix = isoX(x, y);
            const iy = isoY(x, y, z);
            if (i === 0) ctx.moveTo(ix, iy);
            else ctx.lineTo(ix, iy);

            ctx.fillStyle = '#cfeaff';
            ctx.fillRect(ix - 2, iy - 2, 4, 4);
          }
          ctx.closePath();
          ctx.stroke();
        }

        ctx.restore();
        frame++;
        requestAnimationFrame(render);
      };
      render();
    }
  }

  /* ==========================================================================
     4. CIPHER TEXT DECRYPTOR (CLEAN RESOLUTION)
     ========================================================================== */
  class TextCipher {
    static init(selector) {
      // Ensure titles and headings are cleanly displayed without garbled delay
      const elements = document.querySelectorAll(selector || '[data-cipher]');
      elements.forEach((el) => {
        const final = el.getAttribute('data-cipher');
        if (final) {
          el.textContent = final;
        }
      });
    }
  }

  /* ==========================================================================
     5. FLOATING DOCK & CONTACT POPOVER CONTROLLER
     ========================================================================== */
  class FloatingDockController {
    static init() {
      const contactBtn = document.getElementById('sd-contact-btn');
      const heroContactBtn = document.getElementById('heroContactBtn');
      const drawer = document.getElementById('sd-contact-drawer');
      const copyBtn = document.getElementById('sd-copy-email-btn');

      // On narrow mobile viewports where .sd-bar scrolls horizontally, center the active item
      const bar = document.querySelector('.sd-bar');
      const activeItem = bar ? bar.querySelector('.sd-item.is-active') : null;
      if (bar && activeItem && bar.scrollWidth > bar.clientWidth) {
        requestAnimationFrame(() => {
          const targetScroll = activeItem.offsetLeft - (bar.clientWidth - activeItem.offsetWidth) / 2;
          bar.scrollLeft = Math.max(0, targetScroll);
        });
      }

      const toggleDrawer = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        if (!drawer) return;
        const isOpen = drawer.classList.contains('is-open');
        drawer.classList.toggle('is-open', !isOpen);
        contactBtn?.setAttribute('aria-expanded', String(!isOpen));
      };

      if (contactBtn && drawer) {
        contactBtn.addEventListener('click', toggleDrawer);
      }

      // Bind all external contact trigger buttons across the page (excluding dock button itself)
      const allContactTriggers = document.querySelectorAll('#heroContactBtn, .contact-trigger:not(#sd-contact-btn), [data-contact-trigger]');
      allContactTriggers.forEach((btn) => {
        if (btn === contactBtn) return;
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (drawer) {
            drawer.classList.add('is-open');
            contactBtn?.setAttribute('aria-expanded', 'true');
          }
        });
      });

      if (drawer) {
        document.addEventListener('click', (e) => {
          const isTrigger = e.target.closest('#sd-contact-btn') || 
                            e.target.closest('#heroContactBtn') || 
                            e.target.closest('.contact-trigger') || 
                            e.target.closest('[data-contact-trigger]');
          if (!drawer.contains(e.target) && !isTrigger) {
            drawer.classList.remove('is-open');
            contactBtn?.setAttribute('aria-expanded', 'false');
          }
        });
      }

      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          navigator.clipboard.writeText('gupta.subhransh@gmail.com').then(() => {
            const orig = copyBtn.textContent;
            copyBtn.textContent = 'COPIED!';
            copyBtn.style.background = '#22c55e';
            copyBtn.style.color = '#000';
            setTimeout(() => {
              copyBtn.textContent = orig;
              copyBtn.style.background = '';
              copyBtn.style.color = '';
            }, 2000);
          });
        });
      }

      // Ask AI Modal Trigger
      const askBtn = document.getElementById('sd-ask-btn');
      const askModal = document.getElementById('ask-modal');
      const askClose = document.getElementById('ask-close-btn');

      if (askBtn && askModal) {
        askBtn.addEventListener('click', () => {
          askModal.classList.add('is-active');
          document.body.style.overflow = 'hidden';
        });

        if (askClose) {
          askClose.addEventListener('click', () => {
            askModal.classList.remove('is-active');
            document.body.style.overflow = '';
          });
        }

        askModal.addEventListener('click', (e) => {
          if (e.target === askModal) {
            askModal.classList.remove('is-active');
            document.body.style.overflow = '';
          }
        });
      }
    }
  }

  /* ==========================================================================
     6. CASE STUDY MODAL CONTROLLER (FOR ALL ENGINEERING SHOWCASES)
     ========================================================================== */
  const CASE_STUDIES = {
    'pr-forge': {
      title: 'PR Forge',
      intro: 'AI-Powered Automated Pull Request & Code Review Workflow Engine',
      client: 'Open Source / Autonomous Tooling',
      scope: 'Architecture, Swift Toolchain, LLM Agent SDK',
      year: '2025 – Present',
      impact: '100% automated multi-pass reviewer with zero synthetic drift',
      linkText: 'github.com/shubhransh-gupta/PR-Forge ↗',
      linkUrl: 'https://github.com/shubhransh-gupta/PR-Forge',
      overview: 'PR Forge automates distributed Git code review, static AST linting, and automated patch validation across large modular codebases. Engineered with Swift concurrency actors and strict sandboxed execution.',
      architecture: [
        'Built with autonomous agent workflows that analyze diff chunks against AST symbol graphs.',
        'Eliminates hallucinated code recommendations by verifying compiler diagnostic output in containerized runners.',
        'Integrated with GitHub API webhooks for instant PR verification and zero-latency feedback.'
      ]
    },
    'zip-to-swiftui': {
      title: 'Zip to SwiftUI (Spreading Aroma)',
      intro: 'Native macOS Xcode App Transforming .zip/.xib to SwiftUI',
      client: 'Developer Systems Lab',
      scope: 'Compiler Design, Code Generation, SwiftUI AST',
      year: '2024 – 2025',
      impact: 'Reduces Figma/Asset handoff cycle from days to under 30 seconds',
      linkText: 'github.com/shubhransh-gupta/spreading-aroma ↗',
      linkUrl: 'https://github.com/shubhransh-gupta/spreading-aroma',
      overview: 'Spreading Aroma transforms bundled assets, .zip, and .xib definitions directly into clean, idiomatic SwiftUI views with zero third-party runtime dependencies.',
      architecture: [
        'Deterministic AST code synthesizer generating pure Swift 6 thread-safe views.',
        'Automatically creates responsive ProMotion-aligned layouts with preview providers.',
        'Extracts reusable design tokens (colors, typography, spacing) into modular Swift packages.'
      ]
    },
    'mlx-swift': {
      title: 'Apple mlx-swift (Metal GPU)',
      intro: 'Metal GPU Convolution Bounds Check Fix & On-Device ML Acceleration',
      client: 'Apple Open Source Toolchain',
      scope: 'Kernel Engineering, Metal Shading, Memory Bounds',
      year: '2024',
      impact: 'Upstream PR merged into Apple mlx-swift repository',
      linkText: 'PR #467 Merged ↗',
      linkUrl: 'https://github.com/ml-explore/mlx-swift/pull/467',
      repoText: 'mlx-swift Repo ↗',
      repoUrl: 'https://github.com/ml-explore/mlx-swift',
      overview: 'Fixed critical Metal GPU bounds check regressions during high-throughput convolution and on-device embedding execution on Apple Silicon.',
      architecture: [
        'Isolated Metal GPU memory out-of-bounds access during dynamic batch tensor reshaping.',
        'Authored comprehensive test coverage verifying convolution boundary limits.',
        'Enables rock-solid local LLM/SLM inference pipelines without Metal device panics.'
      ]
    },
    'courier-city': {
      title: 'Courier City — 3D Open World Browser Game',
      intro: 'Open-Source 3D Cel-Shaded Transit Simulator of 8 Indian Cities',
      client: 'Interactive 3D Graphics & Game Engine Lab',
      scope: 'Three.js, Cannon-ES Physics, WebGL 60 FPS, Procedural City',
      year: '2026',
      impact: '3,600+ lines of procedural rendering locked at 60 FPS in browser with 0 external 3D asset downloads',
      linkText: 'Play Live Game ↗',
      linkUrl: 'https://shubhransh-gupta.github.io/courier-city/',
      repoText: 'View on GitHub ↗',
      repoUrl: 'https://github.com/shubhransh-gupta/courier-city',
      overview: 'Courier City is a GTA-inspired 3D open-world browser game powered by Three.js and Cannon-ES physics across 3,600+ lines of procedural rendering without external 3D asset downloads. Drive vehicles, pilot aircraft, and navigate Bangalore\'s Silk Board interchange, Vidhana Soudha, and landmarks in real-time.',
      architecture: [
        'Procedural 3D city generation with zero external asset downloads — buildings, roads, and monuments synthesized dynamically via Three.js geometries.',
        'Rigid-body vehicle physics and aerodynamics computed with Cannon-ES, supporting ground vehicle drifting, collisions, and flight dynamics.',
        'Optimized WebGL rendering pipeline locked at 60 FPS with distance frustum culling, dynamic shadow maps, and minimal draw calls.'
      ]
    },
    'battle-tanks': {
      title: 'Battle Tanks — 3D Arcade Combat Simulator',
      intro: 'High-Performance 3D Arcade Tank Combat Simulator with Middle of the Night & Russian Drift Phonk',
      client: 'Interactive 3D Game Lab',
      scope: 'Three.js, WebGL, 3D Physics Engine, Spatial Audio',
      year: 'Live Game',
      impact: 'Zero-latency browser 3D arcade combat simulator with locked 60 FPS performance',
      linkText: 'Play Live Game ↗',
      linkUrl: 'https://playbattletanks.vercel.app',
      repoText: 'View on GitHub ↗',
      repoUrl: 'https://github.com/shubhransh-gupta/battle-tanks',
      overview: 'Battle Tanks is a high-performance 3D arcade tank combat simulator running directly in the browser. Features aggressive drift physics, projectile ballistic trajectories, spatial sound design, and procedural combat arenas.',
      architecture: [
        'Real-time Three.js WebGL graphics pipeline optimized for locked 60 FPS on desktop and mobile.',
        'Custom vehicle physics model simulating arcade drift dynamics, track friction, and explosive projectile impacts.',
        'High-energy phonk audio engine with dynamic spatial stereo mixing and recoil feedback.'
      ]
    },
    'shubhransh-proxy': {
      title: 'Shubhransh Proxy',
      intro: 'Native macOS HTTP(S) Proxy & SSL Decryption Suite',
      client: 'Developer Systems Lab (Paid Membership)',
      scope: 'Network Extension, Swift 6, TLS Decryption, Traffic Simulation',
      year: '2024 – Present',
      impact: 'Zero-config local traffic interception with Map Local & HAR export',
      linkText: 'Tool Homepage ↗',
      linkUrl: 'https://shubhransh-gupta.github.io/ShubhranshProxy/',
      repoText: 'View on GitHub ↗',
      repoUrl: 'https://github.com/shubhransh-gupta/ShubhranshProxy',
      overview: 'Shubhransh Proxy is a native macOS developer networking platform written in Swift enabling iOS engineers to inspect HTTP/1.1 and HTTP/2 payloads, perform on-the-fly SSL decryption, mock endpoints with Map Local, and export streaming HAR files.',
      architecture: [
        'Engineered with native Swift and Network.framework channels for microsecond-latency packet inspection.',
        'Local CA certificate generator allowing seamless dynamic TLS/SSL MITM decryption.',
        'Mocking rule engine supporting regex request matching, Map Local overrides, and streaming HAR exports.'
      ]
    },
    'bigtech-oss': {
      title: 'Apple & Google Upstream OSS',
      intro: 'Merged Patches Across Apple, Google & Developer Ecosystems',
      client: 'Big Tech Toolchain Infrastructure',
      scope: 'CLI Tools, Protocols, Vulnerability Scanners',
      year: 'Active',
      impact: 'Powering millions of global developers daily',
      linkText: 'View All 58+ PRs ↗',
      linkUrl: 'contributions.html',
      repoText: 'GitHub Profile ↗',
      repoUrl: 'https://github.com/shubhransh-gupta',
      overview: 'Authored and merged upstream pull requests across Apple swift-argument-parser, Apple swift-protobuf, Apple swift-openapi-runtime, Google osv-scanner, Fastlane, and Tuist.',
      architecture: [
        'Apple swift-argument-parser #961: Enhanced CLI subcommand flag resolution.',
        'Apple swift-protobuf #2159: Fixed serialization edge cases in distributed messages.',
        'Google osv-scanner #3049: Hardened supply-chain vulnerability inspection for Swift packages.'
      ]
    }
  };

  class CaseStudyModalController {
    static init() {
      const overlay = document.getElementById('cs-modal-overlay');
      const closeBtn = document.getElementById('cs-close-btn');
      if (!overlay) return;

      const titleEl = document.getElementById('cs-modal-title');
      const introEl = document.getElementById('cs-modal-intro');
      const clientEl = document.getElementById('cs-modal-client');
      const scopeEl = document.getElementById('cs-modal-scope');
      const yearEl = document.getElementById('cs-modal-year');
      const impactEl = document.getElementById('cs-modal-impact');
      const linkEl = document.getElementById('cs-modal-link');
      const repoEl = document.getElementById('cs-modal-repo');
      const overviewEl = document.getElementById('cs-modal-overview');
      const archListEl = document.getElementById('cs-modal-arch-list');

      const openCaseStudy = (key) => {
        const data = CASE_STUDIES[key];
        if (!data) return;

        titleEl.textContent = data.title;
        introEl.textContent = data.intro;
        clientEl.textContent = data.client;
        scopeEl.textContent = data.scope;
        yearEl.textContent = data.year;
        impactEl.textContent = data.impact;
        linkEl.textContent = data.linkText;
        linkEl.href = data.linkUrl;

        if (repoEl) {
          if (data.repoUrl) {
            repoEl.href = data.repoUrl;
            repoEl.textContent = data.repoText || 'View on GitHub ↗';
            repoEl.style.display = 'inline-flex';
          } else {
            repoEl.style.display = 'none';
          }
        }

        overviewEl.textContent = data.overview;

        archListEl.innerHTML = '';
        data.architecture.forEach((item) => {
          const li = document.createElement('li');
          li.textContent = item;
          archListEl.appendChild(li);
        });

        overlay.classList.add('is-active');
        document.body.style.overflow = 'hidden';
      };

      const closeCaseStudy = () => {
        overlay.classList.remove('is-active');
        document.body.style.overflow = '';
      };

      // Bind all tile click triggers
      document.querySelectorAll('[data-work]').forEach((tile) => {
        tile.addEventListener('click', (e) => {
          e.preventDefault();
          const key = tile.getAttribute('data-work');
          openCaseStudy(key);
        });
      });

      if (closeBtn) {
        closeBtn.addEventListener('click', closeCaseStudy);
      }

      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeCaseStudy();
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeCaseStudy();
      });
    }
  }

  /* ==========================================================================
     7. ASK ASSISTANT Q&A CONTROLLER
     ========================================================================== */
  class AskAssistantController {
    static init() {
      const quickPills = document.querySelectorAll('.ask-prompt-pill');
      const responseBox = document.getElementById('ask-response');

      const ANSWERS = {
        'scale': 'Shubhransh has engineered mobile architectures serving over 50M+ daily active users across Coupang, Navi, MakeMyTrip & Nuclei with a sustained 99.98% crash-free reliability rate.',
        'concurrency': 'Specialized in Swift 6 strict concurrency, actor isolation, elimination of data races, and low-level Instruments Time Profiler / Leaks memory leak eradication.',
        'ai': 'Active developer of on-device AI acceleration using Apple Silicon Metal GPU (mlx-swift) and CoreML INT4/AWQ quantization for private, low-latency client pipelines.',
        'oss': 'Upstream contributor to Apple (mlx-swift, swift-argument-parser, swift-protobuf, swift-openapi-runtime), Google (osv-scanner), Fastlane, and Tuist.',
        'contact': 'Direct contact: gupta.subhransh@gmail.com | LinkedIn: linkedin.com/in/shubhransh-gupta | GitHub: github.com/shubhransh-gupta'
      };

      quickPills.forEach((pill) => {
        pill.addEventListener('click', () => {
          const q = pill.getAttribute('data-q');
          const ans = ANSWERS[q] || 'Shubhransh Gupta is a Senior iOS Engineer at Coupang with 5+ years building consumer platforms for 50M+ users.';
          if (responseBox) {
            responseBox.style.opacity = '0';
            setTimeout(() => {
              responseBox.textContent = ans;
              responseBox.style.opacity = '1';
            }, 120);
          }
        });
      });
    }
  }

  /* ==========================================================================
     8. INTERACTIVE 3D PERSPECTIVE TILT & SPECULAR GLARE CONTROLLER
     ========================================================================== */
  class Interactive3DController {
    static init() {
      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const isTouchOnly = window.matchMedia('(hover: none), (pointer: coarse)').matches;
      if (prefersReduced || isTouchOnly) return;

      const tiltTargets = document.querySelectorAll('.lunar-tile, .lunar-exp-card, .lunar-edu-card, .lunar-rec-card, .sv-card, .sv-tool-card, .id-card');

      tiltTargets.forEach((card) => {
        let glare = card.querySelector('.lunar-card-glare');
        if (!glare) {
          glare = document.createElement('div');
          glare.className = 'lunar-card-glare';
          card.appendChild(glare);
        }

        let bounds = null;
        let isHovered = false;
        let rafId = null;
        let targetTiltX = 0;
        let targetTiltY = 0;
        let currentTiltX = 0;
        let currentTiltY = 0;

        const updateTilt = () => {
          if (!isHovered && Math.abs(currentTiltX) < 0.05 && Math.abs(currentTiltY) < 0.05) {
            card.style.transform = '';
            rafId = null;
            return;
          }

          currentTiltX += (targetTiltX - currentTiltX) * 0.14;
          currentTiltY += (targetTiltY - currentTiltY) * 0.14;

          card.style.transform = `perspective(1000px) rotateX(${currentTiltX.toFixed(2)}deg) rotateY(${currentTiltY.toFixed(2)}deg) translateZ(${isHovered ? '10px' : '0px'}) scale3d(${isHovered ? 1.025 : 1}, ${isHovered ? 1.025 : 1}, 1)`;

          rafId = requestAnimationFrame(updateTilt);
        };

        card.addEventListener('pointerenter', () => {
          bounds = card.getBoundingClientRect();
          isHovered = true;
          if (!rafId) rafId = requestAnimationFrame(updateTilt);
        });

        card.addEventListener('pointermove', (e) => {
          if (!bounds) bounds = card.getBoundingClientRect();
          const mouseX = e.clientX - bounds.left;
          const mouseY = e.clientY - bounds.top;

          const percentX = mouseX / bounds.width;
          const percentY = mouseY / bounds.height;

          const normX = (percentX - 0.5) * 2;
          const normY = (percentY - 0.5) * 2;

          targetTiltX = -normY * 10;
          targetTiltY = normX * 10;

          card.style.setProperty('--mouse-x', `${(percentX * 100).toFixed(1)}%`);
          card.style.setProperty('--mouse-y', `${(percentY * 100).toFixed(1)}%`);
        });

        card.addEventListener('pointerleave', () => {
          isHovered = false;
          bounds = null;
          targetTiltX = 0;
          targetTiltY = 0;
        });
      });
    }
  }

  /* ==========================================================================
     9. SCROLL REVEAL CONTROLLER
     ========================================================================== */
  class ScrollRevealController {
    static init() {
      const targets = document.querySelectorAll('.reveal-on-scroll');
      if (!targets.length) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

      targets.forEach((target) => observer.observe(target));
    }
  }

  /* ==========================================================================
     10. PROJECT SHOWCASE EXPANDER CONTROLLER (SMOOTH FOLD & UNFOLD ANIMATION)
     ========================================================================== */
  class ProjectsExpanderController {
    static init() {
      const btn = document.getElementById('lunar-expand-projects-btn');
      const moreGrid = document.getElementById('lunar-mosaic-more');
      if (!btn || !moreGrid) return;

      btn.addEventListener('click', () => {
        const isExp = moreGrid.classList.contains('is-expanded');
        if (isExp) {
          // Smooth fold transition
          moreGrid.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
          moreGrid.style.opacity = '0';
          moreGrid.style.transform = 'translateY(16px)';
          setTimeout(() => {
            moreGrid.classList.remove('is-expanded');
            moreGrid.style.opacity = '';
            moreGrid.style.transform = '';
            moreGrid.style.transition = '';
            btn.classList.remove('is-expanded');
            btn.setAttribute('aria-expanded', 'false');
            const span = btn.querySelector('span');
            if (span) span.textContent = 'Show All Engineering Systems & Open Source Projects (7)';
            const prj = document.getElementById('projects');
            if (prj) prj.scrollIntoView({ behavior: 'smooth' });
          }, 240);
        } else {
          // Smooth unfold
          moreGrid.classList.add('is-expanded');
          btn.classList.add('is-expanded');
          btn.setAttribute('aria-expanded', 'true');
          const span = btn.querySelector('span');
          if (span) span.textContent = 'Show Fewer Engineering Systems ↑';
          // Re-initialize 3D tilt on newly visible cards
          Interactive3DController.init();
        }
      });
    }
  }

  /* ==========================================================================
     11. LUNAR EARTH PRELOADER CONTROLLER (2.4s TELEMETRY CALIBRATION)
     ========================================================================== */
  class LunarPreloaderController {
    static init() {
      const loader = document.getElementById('lunar-loader');
      if (!loader) return;

      const pctEl = document.getElementById('lunar-loader-pct');
      const barEl = document.getElementById('lunar-loader-bar');
      const statusEl = document.getElementById('lunar-loader-status');

      // 2.4 seconds static loading action allowing 3D orbital simulation to spin up
      const totalDuration = 2400;
      const startTime = performance.now();

      const statuses = [
        { t: 0.0, msg: 'INITIALIZING 3D ORBITAL SIMULATION...' },
        { t: 0.35, msg: 'CALIBRATING POINT-CLOUD TELEMETRY...' },
        { t: 0.70, msg: 'RESOLVING GEODETIC ORBITS...' },
        { t: 0.92, msg: 'SYSTEM READY // ACCESS GRANTED' }
      ];

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / totalDuration);
        const easeProgress = Math.min(1, Math.pow(progress, 0.92));
        const pct = Math.floor(easeProgress * 100);

        if (pctEl) pctEl.textContent = (pct < 10 ? '0' : '') + pct + '%';
        if (barEl) barEl.style.width = pct + '%';

        if (statusEl) {
          for (let i = statuses.length - 1; i >= 0; i--) {
            if (progress >= statuses[i].t) {
              statusEl.textContent = statuses[i].msg;
              break;
            }
          }
        }

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          setTimeout(() => {
            window.__lunarLoading = false;
            document.body.classList.remove('is-loading');
            loader.classList.add('is-loaded');
            window.dispatchEvent(new CustomEvent('lunar:earth-ready'));
            setTimeout(() => {
              try { loader.remove(); } catch (e) {}
            }, 850);
          }, 150);
        }
      };

      requestAnimationFrame(step);
    }
  }

  /* ==========================================================================
     12. LANGUAGE LOCALIZATION CONTROLLER (EN, FR, KR)
     ========================================================================== */
  class LunarI18nController {
    static get translations() {
      return {
        en: {
          'hero-name': 'Shubhransh Gupta',
          'hero-role': 'SENIOR IOS ENGINEER &amp; MOBILE ARCHITECT',
          'hero-intro': 'Engineering high-scale mobile platforms at <strong>Coupang</strong> with <strong>5+ years</strong> architecting consumer client systems across Coupang, Navi, MakeMyTrip &amp; Nuclei. <strong>50M+ DAU</strong>, <strong>99.98% crash-free</strong> stability, and upstream open-source contributor to Apple &amp; Google toolchains.',
          'cta-journey': 'Explore Career Journey',
          'cta-contact': 'Get in Touch',
          'scale-title': 'Scale',
          'journey-kicker': '// TRACK RECORD &amp; PRODUCTION SCALE',
          'journey-title': 'Career Experience &amp; Systems Architecture',
          'journey-desc': '5+ years architecting high-concurrency client platforms, payment engines, and enterprise SDKs.',
          'projects-kicker': '// ENGINEERING WORK &amp; REPOSITORIES',
          'projects-title': 'Production Architectures &amp; Autonomous Systems',
          'projects-desc': 'High-concurrency mobile platforms, developer compilers, and upstream Big Tech infrastructure.',
          'projects-expand': 'Show All Engineering Systems &amp; Open Source Projects (7)',
          'projects-collapse': 'Show Fewer Engineering Systems ↑',
          'edu-kicker': '// ACADEMIC FOUNDATIONS',
          'edu-title': 'Education &amp; Core Systems Engineering',
          'edu-desc': 'Deep grounding in distributed client systems, memory layout, and compiler toolchains.',
          'edu-degree': 'Bachelor of Engineering (B.E.) in Computer Science',
          'edu-school': 'B.N.M. Institute of Technology (BNMIT) · Bengaluru, India (Aug 2017 – Jun 2021)',
          'footer-title': "Let's land your next project.",
          'footer-contact': 'Contact Directly',
          'footer-resume': 'View Verified Resume (PDF)',
          'dock-ask': 'Ask',
          'dock-career': 'Career',
          'dock-works': 'Works',
          'dock-about': 'About',
          'dock-services': 'Services',
          'dock-endorsements': 'Endorsements',
          'dock-contact': 'Contact',
          // About page
          'about-kicker': 'TITLE // ARCHITECT',
          'about-lbl-func': 'FUNCTION',
          'about-val-func': 'MOBILE SYSTEMS / SWIFT 6 / HIGH-SCALE',
          'about-lbl-service': 'IN SERVICE',
          'about-val-service': '5+ YEARS IN PRODUCTION',
          'about-lbl-skills': 'SPECIAL SKILLS',
          'about-val-skills': 'SWIFT CONCURRENCY + METAL GPU + PROFILING',
          'about-lbl-loc': 'LAST KNOWN LOCATION',
          'about-val-loc': 'BENGALURU, INDIA',
          'about-lbl-scale': 'PRODUCTION SCALE',
          'about-val-scale': '50M+ DAU · 99.98% CRASH-FREE',
          'about-sec1-pfx': '01 // HOW I GOT HERE',
          'about-sec2-pfx': '02 // PRODUCTION WORK &amp; SCALE',
          'about-sec3-pfx': '03 // ENGINEERING PHILOSOPHY',
          // Services page
          'sv-kicker': '// PUBLISHED DEVELOPER ECOSYSTEM &amp; SYSTEMS',
          'sv-title': 'Services &amp; Tools',
          'sv-desc': 'Production developer tools, systems utilities, 3D simulators, and autonomous AI agents published by Shubhransh Gupta. 100% Free and open-source for the global developer community.',
          'sv-sec1-pfx': '// OPEN SOURCE MANIFESTO',
          'sv-sec2-pfx': '// ARCHITECTURAL RIGOR',
          'sv-sec3-pfx': '// CORE TOOLCHAINS &amp; STACK',
          // Recommendations page
          'rec-title': 'Verified Colleague Endorsements',
          'rec-desc': 'Direct feedback and verified testimonials from engineering leads, managers, and architects who scaled high-concurrency systems alongside me across MakeMyTrip, Navi, Nuclei &amp; Coupang.'
        },
        fr: {
          'hero-name': 'Shubhransh Gupta',
          'hero-role': 'INGÉNIEUR iOS SENIOR &amp; ARCHITECTE MOBILE',
          'hero-intro': 'Ingénierie de plateformes mobiles à grande échelle chez <strong>Coupang</strong> avec plus de <strong>5 ans d\'expérience</strong> dans l\'architecture de systèmes clients chez Coupang, Navi, MakeMyTrip &amp; Nuclei. Plus de <strong>50M DAU</strong>, stabilité <strong>99,98 % sans crash</strong>, et contributeur open-source pour Apple et Google.',
          'cta-journey': 'Parcours Professionnel',
          'cta-contact': 'Me Contacter',
          'scale-title': 'Échelle',
          'journey-kicker': '// BILAN &amp; PRODUCTION À GRANDE ÉCHELLE',
          'journey-title': 'Parcours Professionnel &amp; Architecture Systèmes',
          'journey-desc': 'Plus de 5 ans d\'expérience dans l\'architecture de plateformes hautement concurrentes, de moteurs de paiement et de SDK d\'entreprise.',
          'projects-kicker': '// TRAVAUX D\'INGÉNIERIE &amp; PROJETS OPEN SOURCE',
          'projects-title': 'Architecture de Production &amp; Systèmes Autonomes',
          'projects-desc': 'Plateformes mobiles à haute concurrence, compilateurs pour développeurs et infrastructures Big Tech en amont.',
          'projects-expand': 'Afficher Tous les Systèmes &amp; Projets Open Source (7)',
          'projects-collapse': 'Afficher Moins ↑',
          'edu-kicker': '// DIPLÔMES &amp; FORMATION ACADÉMIQUE',
          'edu-title': 'Formation &amp; Ingénierie des Systèmes Fondamentaux',
          'edu-desc': 'Solides compétences en systèmes distribués, gestion de la mémoire et chaînes de compilation.',
          'edu-degree': 'Baccalauréat en Ingénierie (B.E.) en Informatique',
          'edu-school': 'BNM Institute of Technology (BNMIT) · Bengaluru, Inde (Août 2017 – Juin 2021)',
          'footer-title': 'Concrétisons votre prochain projet.',
          'footer-contact': 'Contacter Directement',
          'footer-resume': 'Consulter le CV Vérifié (PDF)',
          'dock-ask': 'Poser',
          'dock-career': 'Parcours',
          'dock-works': 'Projets',
          'dock-about': 'À Propos',
          'dock-services': 'Services',
          'dock-endorsements': 'Recommandations',
          'dock-contact': 'Contact',
          // About page
          'about-kicker': 'TITRE // ARCHITECTE',
          'about-lbl-func': 'FONCTION',
          'about-val-func': 'SYSTÈMES MOBILES / SWIFT 6 / HAUTE ÉCHELLE',
          'about-lbl-service': 'EN SERVICE',
          'about-val-service': '5+ ANS EN PRODUCTION',
          'about-lbl-skills': 'COMPÉTENCES CLÉS',
          'about-val-skills': 'CONCURRENCE SWIFT + GPU METAL + PROFILAGE',
          'about-lbl-loc': 'DERNIÈRE LOCALISATION',
          'about-val-loc': 'BENGALURU, INDE',
          'about-lbl-scale': 'ÉCHELLE DE PRODUCTION',
          'about-val-scale': '50M+ DAU · 99,98 % SANS CRASH',
          'about-sec1-pfx': '01 // MON PARCOURS',
          'about-sec2-pfx': '02 // PRODUCTION &amp; ÉCHELLE',
          'about-sec3-pfx': '03 // PHILOSOPHIE D\'INGÉNIERIE',
          // Services page
          'sv-kicker': '// ÉCOSYSTÈME DE DÉVELOPPEMENT &amp; SYSTÈMES',
          'sv-title': 'Services &amp; Outils',
          'sv-desc': 'Outils pour développeurs, utilitaires système, simulateurs 3D et agents IA autonomes publiés par Shubhransh Gupta. 100% gratuits et open-source pour la communauté mondiale.',
          'sv-sec1-pfx': '// MANIFESTE OPEN SOURCE',
          'sv-sec2-pfx': '// RIGUEUR ARCHITECTURALE',
          'sv-sec3-pfx': '// OUTILS &amp; STACK TECHNIQUE',
          // Recommendations page
          'rec-title': 'Recommandations de Collègues',
          'rec-desc': 'Retours directs et témoignages vérifiés de responsables d\'ingénierie, de managers et d\'architectes ayant collaboré sur des systèmes à haute concurrence chez MakeMyTrip, Navi, Nuclei et Coupang.'
        },
        kr: {
          'hero-name': '슈브란시 굽타 (Shubhransh Gupta)',
          'hero-role': '시니어 iOS 엔지니어 &amp; 모바일 아키텍트',
          'hero-intro': '<strong>쿠팡(Coupang)</strong>에서 대규모 모바일 플랫폼을 설계하는 <strong>5년 이상 경력</strong>의 시니어 엔지니어입니다. 쿠팡, Navi, MakeMyTrip 및 Nuclei에 걸쳐 <strong>5,000만+ DAU</strong> 및 <strong>99.98% 무충돌 안정성</strong>을 달성했으며, Apple 및 Google 오픈소스 툴체인 기여자입니다.',
          'cta-journey': '커리어 여정 탐색',
          'cta-contact': '문의하기',
          'scale-title': '규모',
          'journey-kicker': '// 검증된 실적 &amp; 대규모 프로덕션',
          'journey-title': '경력 사항 &amp; 시스템 아키텍처',
          'journey-desc': '대규모 동시성 클라이언트 플랫폼, 결제 엔진 및 엔터프라이즈 SDK 설계 5년 이상 경력.',
          'projects-kicker': '// 엔지니어링 프로젝트 &amp; 오픈 소스',
          'projects-title': '프로덕션 아키텍처 및 자율 시스템',
          'projects-desc': '고성능 동시성 모바일 플랫폼, 개발자 컴파일러 및 글로벌 빅테크 인프라 기여.',
          'projects-expand': '모든 엔지니어링 시스템 및 오픈 소스 보기 (7)',
          'projects-collapse': '간략히 보기 ↑',
          'edu-kicker': '// 학력 및 학술 기반',
          'edu-title': '학력 및 핵심 시스템 엔지니어링',
          'edu-desc': '분산 클라이언트 시스템, 메모리 레이아웃 및 컴파일러 툴체인에 대한 깊은 기초 역량.',
          'edu-degree': '컴퓨터 공학 학사 (B.E. Computer Science)',
          'edu-school': 'BNM 공과대학교 (BNMIT) · 인도 벵갈루루 (2017.08 – 2021.06)',
          'footer-title': '다음 프로젝트를 함께 실현해 보세요.',
          'footer-contact': '직접 문의하기',
          'footer-resume': '검증된 이력서 보기 (PDF)',
          'dock-ask': '질문',
          'dock-career': '경력',
          'dock-works': '작품',
          'dock-about': '소개',
          'dock-services': '서비스',
          'dock-endorsements': '추천사',
          'dock-contact': '연락처',
          // About page
          'about-kicker': '직책 // 아키텍트',
          'about-lbl-func': '직무',
          'about-val-func': '모바일 시스템 / SWIFT 6 / 대규모 아키텍처',
          'about-lbl-service': '경력',
          'about-val-service': '5년 이상의 프로덕션 경력',
          'about-lbl-skills': '핵심 역량',
          'about-val-skills': 'SWIFT 동시성 + METAL GPU + 프로파일링',
          'about-lbl-loc': '위치',
          'about-val-loc': '인도 벵갈루루 (HQ)',
          'about-lbl-scale': '프로덕션 규모',
          'about-val-scale': '5,000만+ DAU · 99.98% 무충돌',
          'about-sec1-pfx': '01 // 시작과 성장 과정',
          'about-sec2-pfx': '02 // 프로덕션 경력 및 규모',
          'about-sec3-pfx': '03 // 엔지니어링 철학',
          // Services page
          'sv-kicker': '// 공개 개발자 생태계 &amp; 시스템',
          'sv-title': '서비스 및 개발 도구',
          'sv-desc': '슈브란시 굽타가 공개한 프로덕션 개발자 도구, 시스템 유틸리티, 3D 시뮬레이터 및 자율 AI 에이전트입니다. 전 세계 개발자 커뮤니티를 위해 100% 무료 및 오픈 소스로 제공됩니다.',
          'sv-sec1-pfx': '// 오픈 소스 선언문',
          'sv-sec2-pfx': '// 아키텍처 완성도 및 엄격성',
          'sv-sec3-pfx': '// 핵심 툴체인 및 기술 스택',
          // Recommendations page
          'rec-title': '동료 및 리더 추천사',
          'rec-desc': 'MakeMyTrip, Navi, Nuclei 및 쿠팡(Coupang)에서 대규모 시스템을 함께 구축한 엔지니어링 리드, 매니저 및 아키텍트들의 검증된 추천사입니다.'
        }
      };
    }

    static init() {
      const savedLang = localStorage.getItem('lunar_lang') || 'en';
      this.apply(savedLang);

      document.querySelectorAll('.lunar-lang-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const targetLang = btn.getAttribute('data-lang');
          if (targetLang) {
            this.setLang(targetLang);
          }
        });
      });
    }

    static setLang(lang) {
      if (!this.translations[lang]) return;
      localStorage.setItem('lunar_lang', lang);
      this.apply(lang);
    }

    static apply(lang) {
      const dict = this.translations[lang] || this.translations.en;
      document.documentElement.lang = (lang === 'kr' ? 'ko' : lang);

      document.querySelectorAll('.lunar-lang-btn').forEach((btn) => {
        const blang = btn.getAttribute('data-lang');
        btn.classList.toggle('is-active', blang === lang);
      });

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) {
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = dict[key];
          } else {
            el.innerHTML = dict[key];
          }
        }
      });
    }
  }

  /* ==========================================================================
     GLOBAL INITIALIZATION (RELIABLE BOOTSTRAPPER)
     ========================================================================== */
  const safeRun = (label, fn) => {
    try {
      fn();
    } catch (err) {
      console.warn(`[LunarEngine] ${label} init notice:`, err);
    }
  };

  const boot = () => {
    // 0. Initialize Preloader immediately so loading curtain displays smoothly
    safeRun('Preloader', () => LunarPreloaderController.init());

    // 0.1 Initialize Language Localization
    safeRun('I18n', () => LunarI18nController.init());

    // 1. Initialize Floating Dock & Contact Popover FIRST so contact is ALWAYS reactive!
    safeRun('FloatingDock', () => FloatingDockController.init());

    // 2. Initialize Live Clocks immediately
    safeRun('LiveClock', () => {
      BiometricHUD.updateLiveClock('id-live-clock');
      BiometricHUD.updateLiveClock('[data-live-clock]');
    });

    // 3. Initialize Procedural Moon if container present
    safeRun('ProceduralMoon', () => {
      const moonContainer = document.querySelector('.nh-moon');
      if (moonContainer) {
        new ProceduralMoon(moonContainer);
      }
    });

    // 4. Initialize Biometrics if on About page
    safeRun('Biometrics', () => {
      BiometricPortraitRevealController.init();
      BiometricHUD.initPortrait('id-portrait-canvas');
      BiometricHUD.initRadar('id-radar-canvas');
    });

    // 5. Initialize Isometric Illustrations if on Services page
    safeRun('IsometricArt', () => {
      IsometricServicesArt.initCardArt('sv-art-brand', 'brand');
      IsometricServicesArt.initCardArt('sv-art-web', 'web');
      IsometricServicesArt.initCardArt('sv-art-product', 'product');
    });

    // 6. Initialize Text Clean Display
    safeRun('TextCipher', () => TextCipher.init('[data-cipher]'));

    // 7. Initialize Case Study Modal
    safeRun('CaseStudyModal', () => CaseStudyModalController.init());

    // 8. Initialize Ask Assistant
    safeRun('AskAssistant', () => AskAssistantController.init());

    // 9. Initialize 3D Interactive Card Tilt
    safeRun('Interactive3D', () => Interactive3DController.init());

    // 10. Initialize Scroll Reveal
    safeRun('ScrollReveal', () => ScrollRevealController.init());

    // 11. Initialize Projects Showcase Expander
    safeRun('ProjectsExpander', () => ProjectsExpanderController.init());
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
