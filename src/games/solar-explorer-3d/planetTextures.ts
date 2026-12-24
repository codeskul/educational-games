"use client";

import * as THREE from "three";

// Deterministic pseudo-random generator for reproducible planet surfaces
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w = 512, h = 256): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  return [canvas, ctx];
}

function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPlanetTexture(planetId: string): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);
  const rand = mulberry32(planetId.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 7));

  switch (planetId) {
    case "sun": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#f97316");
      grad.addColorStop(0.5, "#fef08a");
      grad.addColorStop(1, "#ea580c");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Fiery solar granulation cells
      for (let i = 0; i < 650; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 4 + rand() * 20;
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const pick = rand();
        if (pick > 0.65) {
          g.addColorStop(0, "rgba(255,255,220,0.65)");
          g.addColorStop(1, "rgba(251,146,60,0)");
        } else if (pick > 0.25) {
          g.addColorStop(0, "rgba(249,115,22,0.55)");
          g.addColorStop(1, "rgba(234,88,12,0)");
        } else {
          g.addColorStop(0, "rgba(185,28,28,0.45)");
          g.addColorStop(1, "rgba(249,115,22,0)");
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "mercury": {
      ctx.fillStyle = "#8d8a86";
      ctx.fillRect(0, 0, w, h);
      // Maria dark patches
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = `rgba(75,72,68,${0.15 + rand() * 0.22})`;
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 10 + rand() * 28, 6 + rand() * 18, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // Impact craters
      for (let i = 0; i < 160; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 2 + rand() * 11;
        ctx.fillStyle = "rgba(55,52,48,0.45)";
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(210,206,200,0.45)";
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      break;
    }

    case "venus": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#c89b54");
      grad.addColorStop(0.3, "#e9c983");
      grad.addColorStop(0.55, "#d8a85c");
      grad.addColorStop(0.8, "#edd29a");
      grad.addColorStop(1, "#b88642");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Swirling sulfuric acid cloud streaks
      for (let y = 0; y < h; y += 6) {
        ctx.fillStyle =
          rand() > 0.5 ? "rgba(255,245,214,0.22)" : "rgba(161,98,7,0.16)";
        ctx.beginPath();
        ctx.ellipse(rand() * w, y, 70 + rand() * 120, 4 + rand() * 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "earth": {
      // Deep realistic oceans
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#1d4ed8");
      grad.addColorStop(0.5, "#0369a1");
      grad.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Stylized realistic continents
      const drawLand = (cx: number, cy: number, rx: number, ry: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx, ry, rand() * 0.6 - 0.3, 0, Math.PI * 2);
        ctx.fill();
      };
      // Americas
      drawLand(115, 86, 48, 34, "#228b22");
      drawLand(140, 118, 22, 18, "#3cb371");
      drawLand(165, 160, 28, 42, "#15803d");
      drawLand(172, 162, 14, 22, "#c2b280");
      // Europe / Africa / Asia
      drawLand(295, 76, 38, 22, "#2e8b57");
      drawLand(298, 134, 42, 48, "#228b22");
      drawLand(292, 112, 34, 20, "#d4a373"); // Sahara
      drawLand(390, 88, 72, 40, "#2e8b57");
      drawLand(375, 108, 36, 18, "#c2b280");
      // Australia
      drawLand(430, 178, 28, 18, "#c27d38");

      // Polar ice caps
      ctx.fillStyle = "rgba(241,245,249,0.92)";
      ctx.fillRect(0, 0, w, 20);
      ctx.fillRect(0, h - 22, w, 22);

      // Wispy white cloud bands
      for (let i = 0; i < 110; i++) {
        ctx.fillStyle = `rgba(255,255,255,${0.18 + rand() * 0.25})`;
        ctx.beginPath();
        ctx.ellipse(rand() * w, 22 + rand() * (h - 44), 16 + rand() * 44, 3 + rand() * 8, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case "mars": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#b45309");
      grad.addColorStop(0.5, "#c2410c");
      grad.addColorStop(1, "#9a3412");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Dark basalt regions & dusty ochre plains
      for (let i = 0; i < 120; i++) {
        ctx.fillStyle =
          rand() > 0.5 ? "rgba(124,45,18,0.32)" : "rgba(251,146,60,0.25)";
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 14 + rand() * 42, 8 + rand() * 24, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // Small craters
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = "rgba(67,20,7,0.32)";
        ctx.beginPath();
        ctx.arc(rand() * w, rand() * h, 2 + rand() * 7, 0, Math.PI * 2);
        ctx.fill();
      }
      // Polar ice cap
      ctx.fillStyle = "rgba(248,250,252,0.75)";
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(0, h - 10, w, 10);
      break;
    }

    case "jupiter": {
      const bands = [
        "#8f6b47", "#d8c3a5", "#b8734b", "#e8d8c3", "#a6623e",
        "#dfd1bc", "#c48458", "#9c5e3c", "#e5d3b3", "#b6774d",
        "#d9c4a6", "#7a583b",
      ];
      const bandH = h / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bandH, w, bandH + 2);
      });
      // Turbulent cloud swirls
      for (let i = 0; i < 200; i++) {
        ctx.fillStyle =
          rand() > 0.5 ? "rgba(255,248,235,0.22)" : "rgba(120,63,4,0.18)";
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 35 + rand() * 90, 2 + rand() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Iconic Great Red Spot
      const grsGrad = ctx.createRadialGradient(310, 158, 4, 310, 158, 34);
      grsGrad.addColorStop(0, "#b91c1c");
      grsGrad.addColorStop(0.6, "#dc2626");
      grsGrad.addColorStop(1, "rgba(217,119,6,0)");
      ctx.fillStyle = grsGrad;
      ctx.beginPath();
      ctx.ellipse(310, 158, 34, 19, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case "saturn": {
      const bands = [
        "#a89368", "#e8d5a8", "#d8be85", "#f3e6c2", "#cbb17a",
        "#e6d2a2", "#bfa36a", "#f0e1b8", "#c8b07d", "#9f8a60",
      ];
      const bandH = h / bands.length;
      bands.forEach((col, i) => {
        ctx.fillStyle = col;
        ctx.fillRect(0, i * bandH, w, bandH + 2);
      });
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = "rgba(255,250,230,0.18)";
        ctx.fillRect(0, rand() * h, w, 2 + rand() * 4);
      }
      break;
    }

    case "uranus": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#67e8f9");
      grad.addColorStop(0.5, "#a5f3fc");
      grad.addColorStop(1, "#22d3ee");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 50; i++) {
        ctx.fillStyle = "rgba(255,255,255,0.15)";
        ctx.fillRect(0, rand() * h, w, 3 + rand() * 6);
      }
      break;
    }

    case "neptune": {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "#1e3a8a");
      grad.addColorStop(0.4, "#2563eb");
      grad.addColorStop(0.7, "#1d4ed8");
      grad.addColorStop(1, "#172554");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      // Fast wispy white methane streaks
      for (let i = 0; i < 80; i++) {
        ctx.fillStyle =
          rand() > 0.4 ? "rgba(191,219,254,0.22)" : "rgba(15,23,42,0.25)";
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 40 + rand() * 90, 2 + rand() * 5, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Great Dark Spot
      ctx.fillStyle = "rgba(15,23,42,0.48)";
      ctx.beginPath();
      ctx.ellipse(220, 148, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    default: {
      ctx.fillStyle = "#94a3b8";
      ctx.fillRect(0, 0, w, h);
    }
  }

  return toTexture(canvas);
}

export function createSaturnRingTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 32);
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0.0, "rgba(180,160,120,0)");
  grad.addColorStop(0.12, "rgba(210,190,145,0.55)");
  grad.addColorStop(0.28, "rgba(245,228,185,0.92)");
  grad.addColorStop(0.48, "rgba(225,205,160,0.82)");
  // Cassini Division dark gap
  grad.addColorStop(0.56, "rgba(20,20,30,0.08)");
  grad.addColorStop(0.62, "rgba(232,212,172,0.85)");
  grad.addColorStop(0.84, "rgba(196,178,136,0.6)");
  grad.addColorStop(1.0, "rgba(180,160,120,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 32);
  return toTexture(canvas);
}
