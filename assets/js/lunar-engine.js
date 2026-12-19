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
     7. ASK ASSISTANT LIVE CHAT & FAQ CONTROLLER (LOCAL KB — ZERO EXTERNAL APIS)
     ========================================================================== */
  class AskAssistantController {
    static init() {
      const modal = document.getElementById('ask-modal');
      const dialog = modal && modal.querySelector('.ask-dialog');
      if (!modal || !dialog) return;

      const kb = window.LUNAR_ASK_KB;
      if (!kb) return;

      const getCurrentLang = () => {
        try {
          return localStorage.getItem('lunar_lang') || document.documentElement.lang || 'en';
        } catch (e) {
          return 'en';
        }
      };

      const initialUI = typeof kb.getUI === 'function' ? kb.getUI(getCurrentLang()) : {
        title: 'Ask Shubhransh AI',
        subtitle: 'Interactive portfolio assistant',
        placeholder: 'Ask about Shubhransh...',
        greeting: "Hi! I'm Shubhransh's assistant. Ask me anything about his experience at Coupang, Navi, MakeMyTrip, or Nuclei, his open-source tools, skills, education, or how to get in touch.",
        faqs: kb.faqs
      };

      // Upgrade modal markup cleanly on all pages (single source of truth)
      dialog.classList.add('ask-dialog-chat');
      dialog.innerHTML = `
        <div class="ask-header">
          <div class="ask-title-group">
            <div class="ask-title">
              <span class="ask-live-dot" aria-hidden="true"></span>
              <span id="ask-modal-title">${initialUI.title}</span>
            </div>
            <div class="ask-subtitle" id="ask-modal-subtitle">${initialUI.subtitle}</div>
          </div>
          <button type="button" class="cs-close-btn ask-close-btn" id="ask-close-btn" aria-label="Close chat">✕</button>
        </div>

        <div class="ask-faq-strip" id="ask-faq-strip" role="group" aria-label="Frequently asked questions">
          ${initialUI.faqs.map((item) =>
            `<button type="button" class="ask-faq-chip" data-faq="${item.q.replace(/"/g, '&quot;')}">${item.label}</button>`
          ).join('')}
        </div>

        <div class="ask-chat-thread" id="ask-chat-thread" role="log" aria-live="polite" aria-label="Conversation"></div>

        <form class="ask-input-row" id="ask-chat-form" autocomplete="off">
          <input
            type="text"
            class="ask-input"
            id="ask-chat-input"
            placeholder="${initialUI.placeholder.replace(/"/g, '&quot;')}"
            aria-label="Ask a question about Shubhransh Gupta"
            maxlength="320"
          />
          <button type="submit" class="ask-send-btn" id="ask-send-btn" aria-label="Send message">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="12" y1="19" x2="12" y2="5"></line>
              <polyline points="5 12 12 5 19 12"></polyline>
            </svg>
          </button>
        </form>
      `;

      const closeBtn = dialog.querySelector('#ask-close-btn');
      const thread = dialog.querySelector('#ask-chat-thread');
      const form = dialog.querySelector('#ask-chat-form');
      const input = dialog.querySelector('#ask-chat-input');
      const sendBtn = dialog.querySelector('#ask-send-btn');

      if (closeBtn) {
        closeBtn.addEventListener('click', () => {
          modal.classList.remove('is-active');
          document.body.style.overflow = '';
        });
      }

      const escapeHtml = (str) =>
        str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

      const formatAssistantHtml = (text) => {
        let html = escapeHtml(text);
        // Linkify known portfolio domains & emails safely
        html = html.replace(
          /([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g,
          '<a href="mailto:$1" class="ask-inline-link">$1</a>'
        );
        html = html.replace(
          /\b((?:github|linkedin|medium)\.com\/[^\s,•)]+|shubhransh\.is-a\.dev\/[^\s,•)]+|shubhransh-proxy\.vercel\.app|playbattletanks\.vercel\.app)/g,
          '<a href="https://$1" target="_blank" rel="noopener" class="ask-inline-link">$1</a>'
        );
        html = html.replace(/\n/g, '<br>');
        return html;
      };

      const scrollToBottom = () => {
        thread.scrollTop = thread.scrollHeight;
      };

      const BOT_AVATAR_SVG = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <line x1="12" y1="3" x2="12" y2="6"></line>
          <circle cx="12" cy="2.5" r="1" fill="currentColor" stroke="none"></circle>
          <rect x="4" y="6" width="16" height="13" rx="4"></rect>
          <circle cx="9.2" cy="12" r="1.4" fill="currentColor" stroke="none"></circle>
          <circle cx="14.8" cy="12" r="1.4" fill="currentColor" stroke="none"></circle>
          <path d="M9.5 15.5c1.4 1 3.6 1 5 0"></path>
        </svg>
      `;

      const USER_AVATAR_SVG = `
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="8.5" r="3.8"></circle>
          <path d="M5 20a7 7 0 0 1 14 0"></path>
        </svg>
      `;

      const appendMessage = (role, text, useHtml = false) => {
        const row = document.createElement('div');
        row.className = `ask-msg ask-msg-${role}`;

        if (role === 'bot') {
          const avatar = document.createElement('span');
          avatar.className = 'ask-bot-avatar';
          avatar.setAttribute('aria-hidden', 'true');
          avatar.innerHTML = BOT_AVATAR_SVG;
          row.appendChild(avatar);
        }

        const bubble = document.createElement('div');
        bubble.className = 'ask-bubble';
        if (useHtml) bubble.innerHTML = formatAssistantHtml(text);
        else bubble.textContent = text;
        row.appendChild(bubble);

        if (role === 'user') {
          const avatar = document.createElement('span');
          avatar.className = 'ask-user-avatar';
          avatar.setAttribute('aria-hidden', 'true');
          avatar.innerHTML = USER_AVATAR_SVG;
          row.appendChild(avatar);
        }

        thread.appendChild(row);
        scrollToBottom();
        return bubble;
      };

      const appendTyping = () => {
        const row = document.createElement('div');
        row.className = 'ask-msg ask-msg-bot ask-typing-row';
        row.innerHTML = `
          <span class="ask-bot-avatar" aria-hidden="true">${BOT_AVATAR_SVG}</span>
          <div class="ask-bubble ask-typing-bubble" aria-label="Thinking">
            <span></span><span></span><span></span>
          </div>
        `;
        thread.appendChild(row);
        scrollToBottom();
        return row;
      };

      let isResponding = false;
      let streamTimer = null;

      const streamReply = (fullText) => {
        const typingRow = appendTyping();
        const thinkMs = Math.min(720, Math.max(380, Math.floor(fullText.length * 1.6)));

        setTimeout(() => {
          typingRow.remove();
          const bubble = appendMessage('bot', '', false);
          let idx = 0;
          const stepSize = fullText.length > 260 ? 5 : 3;

          if (streamTimer) clearInterval(streamTimer);
          streamTimer = setInterval(() => {
            idx = Math.min(fullText.length, idx + stepSize);
            bubble.textContent = fullText.slice(0, idx);
            scrollToBottom();
            if (idx >= fullText.length) {
              clearInterval(streamTimer);
              streamTimer = null;
              // Replace plain text with safe linkified HTML once finished
              bubble.innerHTML = formatAssistantHtml(fullText);
              isResponding = false;
              if (sendBtn) sendBtn.disabled = false;
              scrollToBottom();
            }
          }, 16);
        }, thinkMs);
      };

      const handleQuestion = (questionText, displayText) => {
        const cleaned = (questionText || '').trim();
        if (!cleaned || isResponding) return;
        isResponding = true;
        if (sendBtn) sendBtn.disabled = true;

        appendMessage('user', (displayText || cleaned).trim(), false);
        const answer = kb.match(cleaned, getCurrentLang());
        streamReply(answer);
      };

      // Initial welcoming AI greeting (language-driven)
      const greetingBubble = appendMessage('bot', initialUI.greeting, false);

      const bindFaqChips = () => {
        dialog.querySelectorAll('.ask-faq-chip').forEach((chip) => {
          chip.addEventListener('click', () => {
            const q = chip.getAttribute('data-faq');
            const labelText = (chip.textContent || '').replace(/^[^\p{L}\p{N}]+/u, '').trim();
            if (q) handleQuestion(q, getCurrentLang() === 'en' ? q : (labelText || q));
          });
        });
      };
      bindFaqChips();

      // Live-update Ask AI UI & greeting when the user switches language
      const syncAskLang = (lang) => {
        if (typeof kb.getUI !== 'function') return;
        const ui = kb.getUI(lang);
        const titleEl = dialog.querySelector('#ask-modal-title');
        const subEl = dialog.querySelector('#ask-modal-subtitle');
        const stripEl = dialog.querySelector('#ask-faq-strip');
        if (titleEl) titleEl.textContent = ui.title;
        if (subEl) subEl.textContent = ui.subtitle;
        if (input) input.placeholder = ui.placeholder;
        if (greetingBubble) greetingBubble.textContent = ui.greeting;
        if (stripEl) {
          stripEl.innerHTML = ui.faqs.map((item) =>
            `<button type="button" class="ask-faq-chip" data-faq="${item.q.replace(/"/g, '&quot;')}">${item.label}</button>`
          ).join('');
          bindFaqChips();
        }
      };

      window.addEventListener('lunar:lang-change', (e) => {
        const newLang = (e.detail && e.detail.lang) || getCurrentLang();
        syncAskLang(newLang);
      });

      // Chat form submission
      if (form && input) {
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const q = input.value.trim();
          if (!q || isResponding) return;
          input.value = '';
          handleQuestion(q);
        });
      }

      // Focus input nicely when modal opens
      const observer = new MutationObserver(() => {
        if (modal.classList.contains('is-active') && input) {
          setTimeout(() => {
            try { input.focus(); } catch (e) {}
          }, 120);
        }
      });
      observer.observe(modal, { attributes: true, attributeFilter: ['class'] });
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
     11. CRT INTRO VIDEO PRELOADER CONTROLLER
     ========================================================================== */
  class LunarPreloaderController {
    static init() {
      const loader = document.getElementById('lunar-loader');
      if (!loader) return;

      const video = document.getElementById('lunar-intro-video');
      const warpCanvas = document.getElementById('lunar-warp-canvas');
      const barEl = document.getElementById('lunar-loader-bar');
      const skipBtn = document.getElementById('lunar-intro-skip');
      const soundBtn = document.getElementById('lunar-intro-sound');
      const soundLabel = document.getElementById('lunar-intro-sound-label');

      let finished = false;
      let warping = false;
      let fallbackTimer = null;
      let rafId = null;

      const finish = () => {
        if (finished) return;
        finished = true;
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (rafId) cancelAnimationFrame(rafId);
        if (barEl) barEl.style.width = '100%';
        window.__lunarLoading = false;
        document.body.classList.remove('is-loading');
        loader.classList.add('is-loaded');
        window.dispatchEvent(new CustomEvent('lunar:earth-ready'));
        if (video) {
          try { video.pause(); } catch (e) {}
        }
        setTimeout(() => {
          try { loader.remove(); } catch (e) {}
        }, 780);
      };

      const startStarWarsWarp = (durationMs = 3400) => {
        if (finished || warping) return;
        const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!warpCanvas || reduced) {
          finish();
          return;
        }
        warping = true;
        if (fallbackTimer) clearTimeout(fallbackTimer);
        if (barEl) barEl.style.width = '100%';
        if (video) {
          try { video.pause(); } catch (e) {}
        }
        loader.classList.add('is-warping');

        const ctx = warpCanvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let vw = window.innerWidth;
        let vh = window.innerHeight;
        const resize = () => {
          vw = window.innerWidth;
          vh = window.innerHeight;
          warpCanvas.width = Math.max(1, Math.floor(vw * dpr));
          warpCanvas.height = Math.max(1, Math.floor(vh * dpr));
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        resize();

        const starCount = vw < 768 ? 240 : 380;
        const spread = Math.max(vw, vh) * 1.45;
        const stars = Array.from({ length: starCount }, () => {
          const angle = Math.random() * Math.PI * 2;
          const radius = (0.05 + Math.random() * 0.95) * spread;
          return {
            x: Math.cos(angle) * radius,
            y: Math.sin(angle) * radius,
            z: 0.12 + Math.random() * 1.9,
            pz: 2.0,
            size: 0.7 + Math.random() * 1.9,
            hue: Math.random() > 0.35 ? '218, 236, 255' : '160, 206, 255'
          };
        });

        // 3D depth rings forming the swirling wormhole tunnel
        const ringCount = 18;
        const rings = Array.from({ length: ringCount }, (_, i) => ({
          z: 0.1 + (i / ringCount) * 2.1,
          twist: i * 0.35
        }));

        const smoothstep = (a, b, x) => {
          const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
          return t * t * (3 - 2 * t);
        };

        const startTime = performance.now();
        let revealed = false;

        const tick = (now) => {
          if (finished) return;
          const elapsed = now - startTime;
          const p = Math.min(1, elapsed / durationMs);

          // 3-stage velocity profile: accelerate into wormhole -> cruise -> smooth deceleration
          const rampUp = smoothstep(0.0, 0.28, p);
          const rampDown = 1 - smoothstep(0.64, 1.0, p);
          const intensity = rampUp * rampDown;
          const speed = 0.012 + intensity * 0.115;

          // Tunnel swirl shifts center slightly like banking through a wormhole
          const swirlAngle = p * Math.PI * 2.2;
          const bankAmp = Math.min(vw, vh) * 0.035 * intensity;
          const cx = vw * 0.5 + Math.cos(swirlAngle) * bankAmp;
          const cy = vh * 0.5 + Math.sin(swirlAngle * 1.3) * bankAmp * 0.7;

          // During emergence (p > 0.68), clear to reveal the live Moon smoothly underneath
          const emergence = smoothstep(0.66, 1.0, p);
          if (emergence > 0.02) {
            ctx.clearRect(0, 0, vw, vh);
            ctx.fillStyle = `rgba(6, 8, 12, ${(1 - emergence) * 0.92})`;
            ctx.fillRect(0, 0, vw, vh);
          } else {
            ctx.fillStyle = 'rgba(6, 8, 12, 0.26)';
            ctx.fillRect(0, 0, vw, vh);
          }

          const tunnelAlpha = (1 - emergence * 0.95);
          const fov = Math.min(vw, vh) * (0.62 + intensity * 0.22);

          // Swirling 3D wormhole rings streaming past the camera
          ctx.save();
          for (let i = 0; i < rings.length; i++) {
            const rg = rings[i];
            rg.z -= speed * 0.72;
            if (rg.z <= 0.08) rg.z += 2.1;
            const ringR = (fov * 0.68) / rg.z;
            if (ringR > Math.max(vw, vh) * 1.3) continue;
            const depthFade = Math.max(0, Math.min(1, (1 - rg.z / 2.2) * (0.28 + intensity * 0.45))) * tunnelAlpha;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rg.twist + elapsed * 0.0014 * (0.3 + intensity));
            ctx.strokeStyle = `rgba(176, 218, 255, ${(depthFade * 0.34).toFixed(3)})`;
            ctx.lineWidth = Math.max(0.8, (2.2 / rg.z) * (0.6 + intensity * 0.6));
            ctx.setLineDash([Math.max(12, 34 / rg.z), Math.max(10, 22 / rg.z)]);
            ctx.beginPath();
            ctx.ellipse(0, 0, ringR, ringR * 0.92, 0, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();

          // 3D Starfield projection streaks (curving slightly with wormhole twist)
          for (let i = 0; i < stars.length; i++) {
            const s = stars[i];
            s.pz = s.z;
            s.z -= speed;
            if (s.z <= 0.03) {
              const angle = Math.random() * Math.PI * 2;
              const radius = (0.05 + Math.random() * 0.95) * spread;
              s.x = Math.cos(angle) * radius;
              s.y = Math.sin(angle) * radius;
              s.z = 1.9 + Math.random() * 0.4;
              s.pz = s.z;
              continue;
            }
            const sx = cx + (s.x / s.z) * (fov / spread);
            const sy = cy + (s.y / s.z) * (fov / spread);
            const px = cx + (s.x / s.pz) * (fov / spread);
            const py = cy + (s.y / s.pz) * (fov / spread);

            const depthAlpha = Math.min(1, (1 - s.z / 2.25) * (0.45 + intensity * 0.7)) * tunnelAlpha;
            const lw = Math.min(3.8, s.size * (1.2 - s.z * 0.38) * (0.85 + intensity * 1.35));

            ctx.strokeStyle = `rgba(${s.hue}, ${depthAlpha.toFixed(3)})`;
            ctx.lineWidth = Math.max(0.7, lw);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();
          }

          // Subtle wormhole portal aura at center (never an opaque harsh white flash)
          const portalR = Math.min(vw, vh) * (0.22 + intensity * 0.25 + emergence * 0.35);
          const portalGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, portalR);
          portalGrad.addColorStop(0, `rgba(215, 238, 255, ${((0.12 + intensity * 0.32) * (1 - emergence * 0.9)).toFixed(3)})`);
          portalGrad.addColorStop(0.45, `rgba(110, 178, 255, ${((0.08 + intensity * 0.18) * (1 - emergence)).toFixed(3)})`);
          portalGrad.addColorStop(1, 'rgba(6, 8, 12, 0)');
          ctx.fillStyle = portalGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, portalR, 0, Math.PI * 2);
          ctx.fill();

          // Reveal the live 3D Moon underneath right as deceleration begins so we emerge onto it smoothly
          if (!revealed && p >= 0.66) {
            revealed = true;
            window.__lunarLoading = false;
            document.body.classList.remove('is-loading');
            window.dispatchEvent(new CustomEvent('lunar:earth-ready'));
          }

          if (p >= 1) {
            finish();
            return;
          }
          rafId = requestAnimationFrame(tick);
        };

        ctx.fillStyle = '#040404';
        ctx.fillRect(0, 0, vw, vh);
        rafId = requestAnimationFrame(tick);
      };

      // Skip button triggers a crisp wormhole jump (~950ms)
      if (skipBtn) {
        skipBtn.addEventListener('click', () => startStarWarsWarp(950));
      }

      const syncSoundBtn = (isUnmuted, promptTap = false) => {
        if (!soundBtn) return;
        soundBtn.setAttribute('aria-pressed', isUnmuted ? 'true' : 'false');
        soundBtn.setAttribute('aria-label', isUnmuted ? 'Mute intro audio' : 'Unmute intro audio');
        if (soundLabel) {
          soundLabel.textContent = isUnmuted ? 'Sound On' : (promptTap ? 'Tap for Sound' : 'Sound Off');
        }
      };

      let autoUnmuteAttached = false;
      const onFirstInteract = (e) => {
        if (finished || warping || !video) return;
        // Don't fight explicit Sound or Skip buttons
        if (e.target && (e.target.closest('#lunar-intro-sound') || e.target.closest('#lunar-intro-skip'))) return;
        video.muted = false;
        syncSoundBtn(true);
        if (video.paused) video.play().catch(() => {});
        detachAutoUnmute();
      };
      const detachAutoUnmute = () => {
        if (!autoUnmuteAttached) return;
        autoUnmuteAttached = false;
        loader.removeEventListener('pointerdown', onFirstInteract);
        document.removeEventListener('keydown', onFirstInteract);
      };
      const attachAutoUnmute = () => {
        if (autoUnmuteAttached) return;
        autoUnmuteAttached = true;
        loader.addEventListener('pointerdown', onFirstInteract, { passive: true });
        document.addEventListener('keydown', onFirstInteract);
      };

      // Mute / Unmute toggle for spoken audio intro
      if (soundBtn && video) {
        soundBtn.addEventListener('click', () => {
          detachAutoUnmute();
          video.muted = !video.muted;
          const isUnmuted = !video.muted;
          syncSoundBtn(isUnmuted);
          if (video.paused && !warping) {
            video.play().catch(() => {});
          }
        });
      }

      // Escape key skips intro immediately
      const onKey = (e) => {
        if (e.key === 'Escape' && !finished) {
          detachAutoUnmute();
          finish();
          document.removeEventListener('keydown', onKey);
        }
      };
      document.addEventListener('keydown', onKey);

      if (!video) {
        startStarWarsWarp(900);
        return;
      }

      video.addEventListener('timeupdate', () => {
        if (video.duration && barEl && !warping) {
          const pct = Math.min(100, (video.currentTime / video.duration) * 100);
          barEl.style.width = pct.toFixed(1) + '%';
        }
      });

      video.addEventListener('ended', () => {
        detachAutoUnmute();
        startStarWarsWarp(3400);
      });
      video.addEventListener('error', finish);

      // Default sound ON; gracefully fall back to muted autoplay if browser blocks unmuted audio
      video.muted = false;
      video.playsInline = true;
      syncSoundBtn(true);
      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Browser autoplay policy blocked initial unmuted audio — play muted and auto-unmute on first tap
          video.muted = true;
          syncSoundBtn(false, true);
          attachAutoUnmute();
          const mutedPlay = video.play();
          if (mutedPlay && typeof mutedPlay.catch === 'function') {
            mutedPlay.catch(() => {
              setTimeout(() => startStarWarsWarp(1400), 900);
            });
          }
        });
      }

      // Safety fallback in case video stalls or network is slow (16.5s max)
      fallbackTimer = setTimeout(() => startStarWarsWarp(1500), 16500);
    }
  }

  /* ==========================================================================
     12. LANGUAGE LOCALIZATION CONTROLLER (EN / KR + MORE DROPDOWN — 28 LANGUAGES)
     ========================================================================== */
  class LunarI18nController {
    static get meta() {
      return window.LUNAR_I18N_META || [
        { code: 'en', htmlLang: 'en', short: 'EN', nativeName: 'English', englishName: 'English', group: 'primary', primary: true },
        { code: 'kr', htmlLang: 'ko', short: 'KR', nativeName: '한국어', englishName: 'Korean', group: 'primary', primary: true }
      ];
    }

    static get translations() {
      return window.LUNAR_I18N_TRANSLATIONS || {};
    }

    static detectDefaultLang() {
      // Detect visitor region via device timezone (zero network call, privacy-safe).
      // English is the default for India, Singapore, English-speaking regions, and any unknown timezone.
      try {
        const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '').trim();
        const tzMap = {
          // India & Singapore -> English default (Hindi/Tamil/Malayalam/Kannada/Telugu/Malay/Mandarin available in picker)
          'Asia/Kolkata': 'en',
          'Asia/Calcutta': 'en',
          'Asia/Singapore': 'en',
          'Europe/London': 'en',
          'Europe/Dublin': 'en',
          // East & Southeast Asia
          'Asia/Seoul': 'kr',
          'Asia/Tokyo': 'ja',
          'Asia/Shanghai': 'zh',
          'Asia/Chongqing': 'zh',
          'Asia/Beijing': 'zh',
          'Asia/Harbin': 'zh',
          'Asia/Urumqi': 'zh',
          'Asia/Hong_Kong': 'zh',
          'Asia/Taipei': 'zh',
          'Asia/Macau': 'zh',
          'Asia/Kuala_Lumpur': 'ms',
          'Asia/Kuching': 'ms',
          'Asia/Brunei': 'ms',
          // Europe
          'Europe/Paris': 'fr',
          'Europe/Brussels': 'fr',
          'Europe/Luxembourg': 'fr',
          'Europe/Monaco': 'fr',
          'Europe/Madrid': 'es',
          'Europe/Berlin': 'de',
          'Europe/Vienna': 'de',
          'Europe/Zurich': 'de',
          'Europe/Rome': 'it',
          'Europe/Vatican': 'it',
          'Europe/San_Marino': 'it',
          'Europe/Lisbon': 'pt',
          'Atlantic/Azores': 'pt',
          'America/Sao_Paulo': 'pt',
          'Europe/Amsterdam': 'nl',
          'Europe/Warsaw': 'pl',
          'Europe/Stockholm': 'sv',
          'Europe/Copenhagen': 'da',
          'Europe/Oslo': 'no',
          'Europe/Helsinki': 'fi',
          'Europe/Mariehamn': 'fi',
          'Europe/Prague': 'cs',
          'Europe/Athens': 'el',
          'Europe/Bucharest': 'ro',
          'Europe/Budapest': 'hu',
          'Europe/Kyiv': 'uk',
          'Europe/Kiev': 'uk',
          'Europe/Moscow': 'ru',
          'Europe/Kaliningrad': 'ru',
          'Europe/Samara': 'ru',
          'Europe/Yekaterinburg': 'ru',
          'Europe/Novosibirsk': 'ru',
          'Europe/Istanbul': 'tr',
          'Asia/Istanbul': 'tr',
          // Latin America Spanish
          'America/Mexico_City': 'es',
          'America/Bogota': 'es',
          'America/Lima': 'es',
          'America/Santiago': 'es',
          'America/Argentina/Buenos_Aires': 'es'
        };

        if (tz && tzMap[tz] && this.translations[tzMap[tz]]) {
          return tzMap[tz];
        }
      } catch (e) {
        // Ignore Intl errors and fall back to English
      }
      return 'en';
    }

    static init() {
      this.renderDropdown();

      const savedLang = localStorage.getItem('lunar_lang');
      const initialLang = (savedLang && this.translations[savedLang])
        ? savedLang
        : this.detectDefaultLang();
      this.apply(initialLang);

      // Primary language buttons (EN / KR)
      document.querySelectorAll('.lunar-lang-btn[data-lang]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          const targetLang = btn.getAttribute('data-lang');
          if (targetLang) {
            this.setLang(targetLang);
            this.closeMenu();
          }
        });
      });

      // Dropdown toggle ("More")
      const moreBtn = document.getElementById('lunar-lang-more-btn');
      const menu = document.getElementById('lunar-lang-menu');
      if (moreBtn && menu) {
        moreBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const isOpen = menu.classList.contains('is-open');
          this.toggleMenu(!isOpen);
        });

        menu.addEventListener('click', (e) => {
          const opt = e.target.closest('.lunar-lang-option[data-lang]');
          if (!opt) return;
          e.preventDefault();
          e.stopPropagation();
          const targetLang = opt.getAttribute('data-lang');
          if (targetLang) {
            this.setLang(targetLang);
            this.closeMenu();
          }
        });

        document.addEventListener('click', (e) => {
          if (!e.target.closest('.lunar-lang-more-wrap')) {
            this.closeMenu();
          }
        });

        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && menu.classList.contains('is-open')) {
            this.closeMenu();
            moreBtn.focus();
          }
        });
      }
    }

    static renderDropdown() {
      const menu = document.getElementById('lunar-lang-menu');
      if (!menu) return;

      const secondary = this.meta.filter((m) => !m.primary);
      const groups = [];
      const groupMap = new Map();

      secondary.forEach((item) => {
        if (!groupMap.has(item.group)) {
          const arr = [];
          groupMap.set(item.group, arr);
          groups.push({ label: item.group, items: arr });
        }
        groupMap.get(item.group).push(item);
      });

      menu.innerHTML = groups.map((group) => {
        const itemsHtml = group.items.map((item) => (
          `<button type="button" class="lunar-lang-option" role="option" data-lang="${item.code}" aria-selected="false">` +
            `<span class="lunar-lang-option-text">` +
              `<span class="lunar-lang-option-native">${item.nativeName}</span>` +
              `<span class="lunar-lang-option-en">${item.englishName}</span>` +
            `</span>` +
            `<span class="lunar-lang-option-badge">` +
              `<span class="lunar-lang-code">${item.short}</span>` +
              `<span class="lunar-lang-check" aria-hidden="true">✓</span>` +
            `</span>` +
          `</button>`
        )).join('');

        return (
          `<div class="lunar-lang-group" role="group" aria-label="${group.label}">` +
            `<div class="lunar-lang-group-label">${group.label}</div>` +
            `<div class="lunar-lang-grid">${itemsHtml}</div>` +
          `</div>`
        );
      }).join('');
    }

    static toggleMenu(open) {
      const moreBtn = document.getElementById('lunar-lang-more-btn');
      const menu = document.getElementById('lunar-lang-menu');
      if (!moreBtn || !menu) return;
      menu.classList.toggle('is-open', open);
      moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    static closeMenu() {
      this.toggleMenu(false);
    }

    static setLang(lang) {
      if (!this.translations[lang]) return;
      localStorage.setItem('lunar_lang', lang);
      this.apply(lang);
    }

    static apply(lang) {
      const translations = this.translations;
      const dict = translations[lang] || translations.en || {};
      const enDict = translations.en || {};
      const metaEntry = this.meta.find((m) => m.code === lang) || this.meta[0];

      document.documentElement.lang = (metaEntry && metaEntry.htmlLang) ? metaEntry.htmlLang : (lang === 'kr' ? 'ko' : lang);

      // Update primary buttons
      document.querySelectorAll('.lunar-lang-btn[data-lang]').forEach((btn) => {
        const blang = btn.getAttribute('data-lang');
        const active = blang === lang;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', active ? 'true' : 'false');
      });

      // Update "More" dropdown trigger label & active highlight
      const moreBtn = document.getElementById('lunar-lang-more-btn');
      const moreLabel = document.getElementById('lunar-lang-more-label');
      const isSecondary = metaEntry && !metaEntry.primary;
      if (moreBtn && moreLabel) {
        moreBtn.classList.toggle('is-active', !!isSecondary);
        moreLabel.textContent = isSecondary ? metaEntry.short : 'More';
        moreBtn.setAttribute(
          'aria-label',
          isSecondary
            ? `More languages (selected: ${metaEntry.englishName})`
            : 'More languages'
        );
      }

      // Update dropdown option active states
      document.querySelectorAll('.lunar-lang-option[data-lang]').forEach((opt) => {
        const olang = opt.getAttribute('data-lang');
        const active = olang === lang;
        opt.classList.toggle('is-active', active);
        opt.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      // Apply localized copy
      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.getAttribute('data-i18n');
        const value = dict[key] || enDict[key];
        if (value) {
          if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
            el.placeholder = value;
          } else {
            el.innerHTML = value;
          }
        }
      });

      // Re-center active dock pill on mobile/scrollable dock after label width changes
      const sdBar = document.querySelector('.sd-bar');
      const activeDock = sdBar && sdBar.querySelector('.sd-item.is-active');
      if (sdBar && activeDock && sdBar.scrollWidth > sdBar.clientWidth) {
        const targetLeft = activeDock.offsetLeft - (sdBar.clientWidth - activeDock.offsetWidth) / 2;
        sdBar.scrollLeft = Math.max(0, targetLeft);
      }

      window.dispatchEvent(new CustomEvent('lunar:lang-change', { detail: { lang, dict, enDict } }));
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

    // 12. Initialize Footer Orbital Satellite Sweep
    safeRun('SatelliteOrbit', () => {
      const scenes = document.querySelectorAll('.lunar-sat-scene');
      if (!scenes.length) return;
      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      scenes.forEach((svg) => {
        const orbitPath = svg.querySelector('.lunar-sat-orbit-path');
        const craft = svg.querySelector('.lunar-sat-craft');
        const beam = svg.querySelector('.lunar-sat-beam');
        const pings = svg.querySelectorAll('.lunar-sat-ping');
        if (!orbitPath || !craft || typeof orbitPath.getTotalLength !== 'function') return;

        const totalLen = orbitPath.getTotalLength();
        const pivotX = 460;
        const pivotY = 49;

        const placeAt = (u) => {
          const clamped = Math.max(0.08, Math.min(0.92, u));
          const dist = clamped * totalLen;
          const pt = orbitPath.getPointAtLength(dist);
          const pPrev = orbitPath.getPointAtLength(Math.max(0, dist - 3));
          const pNext = orbitPath.getPointAtLength(Math.min(totalLen, dist + 3));
          const rad = Math.atan2(pNext.y - pPrev.y, pNext.x - pPrev.x);
          const deg = (rad * 180) / Math.PI;
          const tf = `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${deg.toFixed(2)}) translate(${-pivotX} ${-pivotY})`;

          craft.setAttribute('transform', tf);
          if (beam) beam.setAttribute('transform', tf);

          if (pings.length) {
            // Normal pointing straight down from the satellite's dish toward the Earth limb
            const nx = -Math.sin(rad);
            const ny = Math.cos(rad);
            const groundDist = 92;
            const gx = pt.x + nx * groundDist;
            const gy = pt.y + ny * groundDist;
            pings.forEach((ring) => {
              ring.setAttribute('cx', gx.toFixed(1));
              ring.setAttribute('cy', gy.toFixed(1));
            });
          }
        };

        // Start cleanly centered on the dashed arc
        placeAt(0.5);
        if (reduced) return;

        // Smooth back-and-forth orbital sweep (full round-trip ~14s)
        const periodMs = 14000;
        const minU = 0.14;
        const maxU = 0.86;
        const midU = (minU + maxU) * 0.5;
        const ampU = (maxU - minU) * 0.5;
        const start = performance.now();

        const step = (now) => {
          const phase = ((now - start) / periodMs) * Math.PI * 2;
          const u = midU + ampU * Math.sin(phase);
          placeAt(u);
          requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    });

    // 13. Initialize Global Deep-Space Twinkling Starfield (scroll & hover parallax)
    safeRun('SpaceStarfield', () => {
      if (document.querySelector('.lunar-starfield-canvas')) return;
      const canvas = document.createElement('canvas');
      canvas.className = 'lunar-starfield-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      document.body.insertBefore(canvas, document.body.firstChild);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let vw = 0;
      let vh = 0;
      let stars = [];

      const palette = [
        '255, 255, 255',
        '226, 238, 255',
        '194, 222, 255',
        '245, 240, 228'
      ];

      const buildStars = () => {
        const count = vw < 768 ? 120 : 210;
        stars = Array.from({ length: count }, (_, i) => {
          // 3 depth layers for subtle parallax while scrolling through content
          const layer = i % 10 === 0 ? 2 : (i % 3 === 0 ? 1 : 0);
          return {
            x: Math.random() * vw,
            y: Math.random() * vh,
            r: layer === 2 ? 1.25 + Math.random() * 0.95 : (layer === 1 ? 0.8 + Math.random() * 0.65 : 0.45 + Math.random() * 0.45),
            baseAlpha: layer === 2 ? 0.38 + Math.random() * 0.30 : (layer === 1 ? 0.28 + Math.random() * 0.28 : 0.16 + Math.random() * 0.22),
            twinkleAmp: 0.25 + Math.random() * 0.55,
            twinkleSpeed: 0.7 + Math.random() * 2.1,
            phase: Math.random() * Math.PI * 2,
            parallax: layer === 2 ? 0.19 : (layer === 1 ? 0.10 : 0.045),
            mouseDepth: layer === 2 ? 10 : (layer === 1 ? 5 : 2),
            sparkle: layer === 2 && Math.random() > 0.45,
            color: palette[Math.floor(Math.random() * palette.length)]
          };
        });
      };

      const resize = () => {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        vw = window.innerWidth;
        vh = window.innerHeight;
        canvas.width = Math.max(1, Math.floor(vw * dpr));
        canvas.height = Math.max(1, Math.floor(vh * dpr));
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        buildStars();
      };

      resize();
      let resizeTimer = null;
      window.addEventListener('resize', () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 160);
      }, { passive: true });

      let targetMx = 0;
      let targetMy = 0;
      let curMx = 0;
      let curMy = 0;
      window.addEventListener('pointermove', (e) => {
        if (vw < 768) return;
        targetMx = (e.clientX / vw - 0.5) * 2;
        targetMy = (e.clientY / vh - 0.5) * 2;
      }, { passive: true });

      const draw = (timeSec) => {
        ctx.clearRect(0, 0, vw, vh);
        const scrollY = window.scrollY || window.pageYOffset || 0;
        curMx += (targetMx - curMx) * 0.045;
        curMy += (targetMy - curMy) * 0.045;

        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          const twinkle = reduced
            ? 1
            : (1 - s.twinkleAmp * 0.55) + Math.sin(timeSec * s.twinkleSpeed + s.phase) * s.twinkleAmp * 0.55;
          const alpha = Math.max(0.05, Math.min(1, s.baseAlpha * twinkle));

          let y = (s.y - scrollY * s.parallax + curMy * s.mouseDepth) % vh;
          if (y < 0) y += vh;
          let x = (s.x + curMx * s.mouseDepth) % vw;
          if (x < 0) x += vw;

          ctx.fillStyle = `rgba(${s.color}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(x, y, s.r, 0, Math.PI * 2);
          ctx.fill();

          // Soft pinpoint cross-glint sparkle on hero stars
          if (s.sparkle && alpha > 0.38) {
            const len = s.r * 3.4 * alpha;
            ctx.strokeStyle = `rgba(${s.color}, ${(alpha * 0.42).toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath();
            ctx.moveTo(x - len, y);
            ctx.lineTo(x + len, y);
            ctx.moveTo(x, y - len);
            ctx.lineTo(x, y + len);
            ctx.stroke();
          }
        }
      };

      draw(0);
      if (reduced) return;

      const tick = (now) => {
        draw(now * 0.001);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });

    // 14. Ask AI tooltip: hidden on landing & click; shows strictly on hover/focus over Ask
    safeRun('AskTooltip', () => {
      const askBtn = document.getElementById('sd-ask-btn');
      if (!askBtn) return;

      const tip = document.createElement('div');
      tip.className = 'sd-ask-tooltip';
      tip.setAttribute('role', 'tooltip');

      const updateTipText = (langOverride) => {
        const translations = window.LUNAR_I18N_TRANSLATIONS || {};
        const lang = langOverride || localStorage.getItem('lunar_lang') || 'en';
        const dict = translations[lang] || {};
        tip.textContent = dict['ask-tooltip'] || 'TL;DR, just ask AI.';
      };
      updateTipText();
      window.addEventListener('lunar:lang-change', (e) => {
        updateTipText(e.detail && e.detail.lang);
      });

      document.body.appendChild(tip);

      const positionTip = () => {
        const rect = askBtn.getBoundingClientRect();
        const left = Math.max(8, Math.min(window.innerWidth - tip.offsetWidth - 8, rect.left));
        tip.style.left = `${left}px`;
        tip.style.bottom = `${Math.round(window.innerHeight - rect.top + 12)}px`;
      };

      const showTip = () => {
        positionTip();
        tip.classList.add('is-visible');
      };

      const hideTip = () => {
        tip.classList.remove('is-visible');
      };

      askBtn.addEventListener('pointerenter', showTip);
      askBtn.addEventListener('pointerleave', hideTip);
      askBtn.addEventListener('focus', showTip);
      askBtn.addEventListener('blur', hideTip);
      askBtn.addEventListener('click', hideTip);
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

})();
