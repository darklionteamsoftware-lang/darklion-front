import React, {
  Suspense,
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
  useState,
  useMemo,
} from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, useGLTF, Center, Environment } from "@react-three/drei";
import * as THREE from "three";

// Helper para dibujar hexágonos
function drawHex(ctx, x, y, size) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.lineTo(
      x + size * Math.cos((i * Math.PI) / 3),
      y + size * Math.sin((i * Math.PI) / 3),
    );
  }
  ctx.closePath();
  ctx.fill();
}

const TEXT_CONFIG = {
  x: 761,
  nameY: 309,
  numberY: 500,
};

const UV_REGIONS = {
  frente: { x: 0.0, y: 0.1172, w: 0.5, h: 0.6527 },
  espalda: { x: 0.5, y: 0.1172, w: 0.45, h: 0.7227 },
  manga_izquierda: { x: 0.5, y: 0.8008, w: 0.4, h: 0.1592 },
  manga_derecha: { x: 0.0, y: 0.8008, w: 0.55, h: 0.15 },
};

const NECK_REGIONS = {
  neck_front: { x: 0.1, y: 0.0586, w: 0.5044, h: 0.0195 },
  neck_back: { x: 0.625, y: 0.0586, w: 0.2344, h: 0.0195 },
};

// Mapeo de fuentes
const FONT_MAP = {
  ARBORIA: "Arboria",
  CHAKRA: "Chakra",
  MONTSERRAT: "Montserrat1",
};

// Función para generar textura de nombre y número con diseño de base
function generatePlayerNameTexture(
  playerName,
  playerNumber,
  baseColor = "#FFFFFF",
  nameColor = "rgb(0, 0, 0)",
  nameFont = "ARBORIA",
  numberColor = "rgb(0, 0, 0)",
  numberFont = "ARBORIA",
) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");

  // Fondo con el color de la espalda para que el nombre y número destaquen sobre él
  ctx.fillStyle = baseColor || "rgb(255, 255, 255)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Función auxiliar para determinar si un color es claro u oscuro
  const isLightColor = (color) => {
    if (color.includes("rgb")) {
      const matches = color.match(/\d+/g);
      if (matches && matches.length >= 3) {
        const r = parseInt(matches[0]);
        const g = parseInt(matches[1]);
        const b = parseInt(matches[2]);
        const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return luminance > 0.5;
      }
    }
    return false;
  };

  // Nombre - Centrado en la parte superior
  const nameFamily = FONT_MAP[nameFont] || FONT_MAP.ARBORIA;
  ctx.font = `bold 60px "${nameFamily}", sans-serif`;
  ctx.fillStyle = nameColor;
  ctx.lineWidth = 6;
  // Si el texto es claro, el stroke es oscuro; si es oscuro, el stroke es claro
  ctx.strokeStyle = isLightColor(nameColor)
    ? "rgb(0, 0, 0)"
    : "rgb(255, 255, 255)";
  ctx.strokeText(playerName.toUpperCase(), TEXT_CONFIG.x, TEXT_CONFIG.nameY);
  ctx.fillStyle = nameColor;
  ctx.fillText(playerName.toUpperCase(), TEXT_CONFIG.x, TEXT_CONFIG.nameY);

  // Número - Centrado en la parte inferior
  const numberFamily = FONT_MAP[numberFont] || FONT_MAP.ARBORIA;
  ctx.font = `bold 150px "${numberFamily}", sans-serif`;
  ctx.fillStyle = numberColor;
  ctx.lineWidth = 15;
  // Si el texto es claro, el stroke es oscuro; si es oscuro, el stroke es claro
  ctx.strokeStyle = isLightColor(numberColor)
    ? "rgb(0, 0, 0)"
    : "rgb(255, 255, 255)";
  ctx.strokeText(playerNumber.toString(), TEXT_CONFIG.x, TEXT_CONFIG.numberY);
  ctx.fillStyle = numberColor;
  ctx.fillText(playerNumber.toString(), TEXT_CONFIG.x, TEXT_CONFIG.numberY);

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  console.log(`✅ Textura de jugador generada: ${playerName} #${playerNumber}`);

  return texture;
}

// Función maestra para generar la textura COMPLETA por UVs
async function generateComposedTexture(
  colors = {},
  visiblePlayer = null,
  nameColor = "rgb(255, 255, 255)",
  nameFont = "ARBORIA",
  numberColor = "rgb(255, 255, 255)",
  numberFont = "ARBORIA",
  material = "lisa",
  designConfig = {
    type: "none",
    active: false,
    primaryColor: "#FFFFFF",
    secondaryColor: "#000000",
  },
  textureZones = {
    frente: true,
    espalda: true,
    cuello: true,
    manga_izquierda: true,
    manga_derecha: true,
  },
) {
  const canvas = document.createElement("canvas");
  canvas.width = 2048; // Alta resolución para UVs complejos
  canvas.height = 2048;
  const ctx = canvas.getContext("2d");

  // 1. Fondo base neutro (gris oscuro por si algo falla)
  ctx.fillStyle = "#333333";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Función para pintar una región UV con color, diseño y textura de material
  const processRegion = async (id, region, color) => {
    const rx = region.x * canvas.width;
    const ry = region.y * canvas.height;
    const rw = region.w * canvas.width;
    const rh = region.h * canvas.height;

    // 1. Pintar color base del área
    ctx.fillStyle = color || "#FFFFFF";
    ctx.fillRect(rx, ry, rw, rh);

    // Helper to check if zone is active for DESIGNS
    const isZoneActive = (regionId) => {
      if (regionId.startsWith("neck")) return textureZones.cuello;
      return textureZones[regionId] ?? true;
    };

    // 2. Pintar Diseño (Stripes, Gradients, etc.) si está activo
    if (
      designConfig &&
      designConfig.active &&
      designConfig.type !== "none" &&
      isZoneActive(id)
    ) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();

      const { type, primaryColor, secondaryColor } = designConfig;

      switch (type) {
        case "rayas-verticales": {
          const stripeWidth = 40;
          for (let x = rx; x < rx + rw; x += stripeWidth * 2) {
            ctx.fillStyle = primaryColor;
            ctx.fillRect(x, ry, stripeWidth, rh);
            ctx.fillStyle = secondaryColor;
            ctx.fillRect(x + stripeWidth, ry, stripeWidth, rh);
          }
          break;
        }
        case "rayas-horizontales": {
          const stripeHeight = 40;
          for (let y = ry; y < ry + rh; y += stripeHeight * 2) {
            ctx.fillStyle = primaryColor;
            ctx.fillRect(rx, y, rw, stripeHeight);
            ctx.fillStyle = secondaryColor;
            ctx.fillRect(rx, y + stripeHeight, rw, stripeHeight);
          }
          break;
        }
        case "degradado": {
          const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
          grad.addColorStop(0, primaryColor);
          grad.addColorStop(1, secondaryColor);
          ctx.fillStyle = grad;
          ctx.fillRect(rx, ry, rw, rh);
          break;
        }
        case "zigzag": {
          // 1. Fondo → color secundario
          ctx.fillStyle = secondaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          // 2. Zigzag → color primario
          const zigzagHeight = 60;
          const zigzagWidth = 100;

          ctx.strokeStyle = primaryColor;
          ctx.lineWidth = 20;

          for (
            let y = ry - zigzagHeight;
            y < ry + rh + zigzagHeight;
            y += zigzagHeight
          ) {
            ctx.beginPath();
            ctx.moveTo(rx, y);

            for (let x = rx; x < rx + rw + zigzagWidth; x += zigzagWidth) {
              ctx.lineTo(x + zigzagWidth / 2, y + zigzagHeight / 2);
              ctx.lineTo(x + zigzagWidth, y);
            }

            ctx.stroke();
          }

          break;
        }
        case "hexagonal": {
  const size = 30;
  const gap = 5;

  for (let row = 0, y = ry; y < ry + rh + size; row++, y += size * 1.5) {
    for (
      let col = 0, x = rx;
      x < rx + rw + size;
      col++, x += size * 1.732
    ) {
      const offset = (row % 2) * ((size * 1.732) / 2);

      // Alternar colores
      ctx.fillStyle =
        (row + col) % 2 === 0 ? primaryColor : secondaryColor;

      drawHex(ctx, x + offset, y, size - gap);
    }
  }
  break;
}

        case "juventus": {
          const stripeWidth = 20;

          for (let x = rx; x < rx + rw; x += stripeWidth * 2) {
            ctx.fillStyle = primaryColor;
            ctx.fillRect(x, ry, stripeWidth, rh);

            ctx.fillStyle = secondaryColor;
            ctx.fillRect(x + stripeWidth, ry, stripeWidth, rh);
          }
          break;
        }

        case "split": {
          // Mitad izquierda → color primario
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw / 2, rh);

          // Mitad derecha → color secundario
          ctx.fillStyle = secondaryColor;
          ctx.fillRect(rx + rw / 2, ry, rw / 2, rh);

          break;
        }

        case "nike-diagonal": {
          // 1. Fondo completo → color primario
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          // 2. Triángulo diagonal → color secundario
          ctx.fillStyle = secondaryColor;

          ctx.beginPath();
          ctx.moveTo(rx, ry + rh); // esquina inferior izquierda
          ctx.lineTo(rx + rw, ry); // esquina superior derecha
          ctx.lineTo(rx + rw, ry + rh); // esquina inferior derecha
          ctx.closePath();
          ctx.fill();

          break;
        }

        case "adidas-gradient": {
          const grad = ctx.createLinearGradient(rx, ry, rx + rw, ry + rh);
          grad.addColorStop(0, primaryColor);
          grad.addColorStop(1, secondaryColor);

          ctx.fillStyle = grad;
          ctx.fillRect(rx, ry, rw, rh);
          break;
        }

        case "psg": {
          // 1. Fondo (color principal)
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          const stripeWidth = rw * 0.22;
          const borderWidth = rw * 0.03;

          const centerX = rx + rw / 2 - stripeWidth / 2;

          // 2. Franja central
          ctx.fillStyle = secondaryColor;
          ctx.fillRect(centerX, ry, stripeWidth, rh);

          // 3. Bordes (líneas finas)
          ctx.fillStyle = primaryColor;

          // izquierda
          ctx.fillRect(centerX - borderWidth, ry, borderWidth, rh);

          // derecha
          ctx.fillRect(centerX + stripeWidth, ry, borderWidth, rh);

          break;
        }

        case "ajax": {
          // Fondo → color secundario
          ctx.fillStyle = secondaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          // Franja central → color primario
          const stripeWidth = rw * 0.40;
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx + rw / 2 - stripeWidth / 2, ry, stripeWidth, rh);

          break;
        }
        case "nike-strike": {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          ctx.strokeStyle = secondaryColor;
          ctx.lineWidth = 8;

          for (let i = -rh; i < rw; i += 25) {
            ctx.beginPath();
            ctx.moveTo(rx + i, ry);
            ctx.lineTo(rx + i + rh, ry + rh);
            ctx.stroke();
          }
          break;
        }
        case "adidas-training": {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          ctx.fillStyle = secondaryColor;
          for (let y = ry; y < ry + rh; y += 10) {
            ctx.fillRect(rx, y, rw, 3);
          }
          break;
        }
        case "triangles": {
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          ctx.fillStyle = secondaryColor;
          const size = 40;

          for (let y = ry; y < ry + rh; y += size) {
            for (let x = rx; x < rx + rw; x += size) {
              ctx.beginPath();
              ctx.moveTo(x, y);
              ctx.lineTo(x + size, y);
              ctx.lineTo(x + size / 2, y + size);
              ctx.closePath();
              ctx.fill();
            }
          }
          break;
        }
        // case "rayas-medium": {
        //   // Fondo base
        //   ctx.fillStyle = primaryColor;
        //   ctx.fillRect(rx, ry, rw, rh);

        //   const centerX = rx + rw / 2;

        //   // Configuración de franjas (offset desde el centro + ancho)
        //   const stripes = [
        //     { offset: -60, width: 20, alpha: 0.25 },
        //     { offset: -30, width: 10, alpha: 0.15 },
        //     { offset: 0, width: 18, alpha: 0.3 },
        //     { offset: 30, width: 10, alpha: 0.15 },
        //     { offset: 60, width: 20, alpha: 0.25 },
        //   ];

        //   stripes.forEach((s) => {
        //     ctx.globalAlpha = s.alpha;
        //     ctx.fillStyle = secondaryColor;

        //     ctx.fillRect(centerX + s.offset - s.width / 2, ry, s.width, rh);
        //   });

        //   // Reset alpha
        //   ctx.globalAlpha = 1;

        //   break;
        // }
        case "rayas-verticales-desplazadas": {
          // Fondo base
          ctx.fillStyle = primaryColor;
          ctx.fillRect(rx, ry, rw, rh);

          // Centro real de la camiseta
          const centerX = rx + rw * 0.497; // un poco a la izquierda del centro visual

          const stripes = [
            { offset: -70, width: 18, alpha: 0.18 },
            { offset: -40, width: 10, alpha: 0.12 },
            { offset: -15, width: 14, alpha: 0.22 },
            { offset: 10, width: 20, alpha: 0.3 }, // más marcada (casi centro)
            { offset: 40, width: 12, alpha: 0.15 },
            { offset: 65, width: 18, alpha: 0.2 },
          ];

          stripes.forEach((s) => {
            ctx.globalAlpha = s.alpha;
            ctx.fillStyle = secondaryColor;

            ctx.fillRect(centerX + s.offset, ry, s.width, rh);
          });

          ctx.globalAlpha = 1;

          break;
        }
        case "gradient-striped-kit": {
          // Gradiente base
          const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
          grad.addColorStop(0, primaryColor);
          grad.addColorStop(1, secondaryColor);

          ctx.fillStyle = grad;
          ctx.fillRect(rx, ry, rw, rh);

          const stripeCount = 12;

          // 🔥 NUEVO: empezar desde el centro
          const startY = ry + rh * 0.5;
          for (let i = 0; i < stripeCount; i++) {
            const y = startY + (rh / stripeCount) * i;

            const alpha = (i / stripeCount) * 0.5;

            ctx.fillStyle = `rgba(0, 0, 0, ${alpha})`;
            ctx.fillRect(rx, y, rw, rh / (stripeCount * 2));
          }

          break;
        }
        case "geometric-fade-kit": {
          // Gradiente base
          const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
          grad.addColorStop(0, primaryColor);
          grad.addColorStop(1, secondaryColor);

          ctx.fillStyle = grad;
          ctx.fillRect(rx, ry, rw, rh);

          // Crear patrón geométrico (tipo laberinto)
          const patternCanvas = document.createElement("canvas");
          patternCanvas.width = 80;
          patternCanvas.height = 80;
          const pctx = patternCanvas.getContext("2d");

          pctx.strokeStyle = "rgba(0,0,0,0.15)";
          pctx.lineWidth = 3;

          // Dibujo geométrico simple repetible
          pctx.beginPath();
          pctx.moveTo(0, 40);
          pctx.lineTo(40, 40);
          pctx.lineTo(40, 0);
          pctx.moveTo(40, 80);
          pctx.lineTo(80, 80);
          pctx.lineTo(80, 40);
          pctx.stroke();

          const pattern = ctx.createPattern(patternCanvas, "repeat");

          // Aplicar patrón solo en la parte inferior con fade
          const fadeHeight = rh * 0.5;

          const fadeGrad = ctx.createLinearGradient(
            rx,
            ry + rh - fadeHeight,
            rx,
            ry + rh,
          );
          fadeGrad.addColorStop(0, "rgba(0,0,0,0)");
          fadeGrad.addColorStop(1, "rgba(0,0,0,0.4)");

          ctx.save();
          ctx.fillStyle = pattern;
          ctx.globalAlpha = 0.6;

          ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

          // Aplicar degradado encima para difuminar
          ctx.fillStyle = fadeGrad;
          ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

          ctx.restore();

          break;
        }
        
case "pinstripe-double-fabric": {
  ctx.fillStyle = primaryColor;
  ctx.fillRect(rx, ry, rw, rh);

  const spacing = 18;

  for (let x = rx; x < rx + rw; x += spacing) {
    const jitter = (Math.random() - 0.5) * 0.6;

    // halos suaves
    ctx.strokeStyle = secondaryColor;
    ctx.globalAlpha = 0.12;
    ctx.lineWidth = 2.5;

    ctx.beginPath();
    ctx.moveTo(x - 1.5 + jitter, ry);
    ctx.lineTo(x - 1.5 + jitter, ry + rh);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(x + 1.5 + jitter, ry);
    ctx.lineTo(x + 1.5 + jitter, ry + rh);
    ctx.stroke();

    // núcleo
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(x + jitter, ry);
    ctx.lineTo(x + jitter, ry + rh);
    ctx.stroke();
  }

  ctx.globalAlpha = 1;

  // micro textura tela
  for (let i = 0; i < 500; i++) {
    const x = rx + Math.random() * rw;
    const y = ry + Math.random() * rh;

    ctx.fillStyle = "rgba(0,0,0,0.025)";
    ctx.fillRect(x, y, 1, 1);
  }

  break;
}

case "energy-smoke-fade": {
  // Gradiente base (negro a secundario)
  const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  grad.addColorStop(0, primaryColor);
  grad.addColorStop(1, secondaryColor);

  ctx.fillStyle = grad;
  ctx.fillRect(rx, ry, rw, rh);

  // Crear patrón orgánico
  const patternCanvas = document.createElement("canvas");
  patternCanvas.width = 120;
  patternCanvas.height = 120;
  const pctx = patternCanvas.getContext("2d");

  // curvas tipo humo
  for (let i = 0; i < 25; i++) {
    pctx.beginPath();

    const startX = Math.random() * 120;
    const startY = Math.random() * 120;

    pctx.moveTo(startX, startY);

    for (let j = 0; j < 3; j++) {
      pctx.bezierCurveTo(
        Math.random() * 120,
        Math.random() * 120,
        Math.random() * 120,
        Math.random() * 120,
        Math.random() * 120,
        Math.random() * 120
      );
    }

    pctx.strokeStyle = secondaryColor;
    pctx.globalAlpha = 0.15;
    pctx.lineWidth = 1.2;
    pctx.stroke();
  }

  const pattern = ctx.createPattern(patternCanvas, "repeat");

  // Aplicar textura más fuerte abajo
  const fadeHeight = rh * 0.7;

  ctx.save();
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = pattern;
  ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

  // Fade para que desaparezca hacia arriba
  const fadeGrad = ctx.createLinearGradient(
    rx,
    ry + rh - fadeHeight,
    rx,
    ry + rh
  );

  fadeGrad.addColorStop(0, "rgba(0,0,0,0)");
  fadeGrad.addColorStop(1, "rgba(0,0,0,0.4)");

  ctx.fillStyle = fadeGrad;
  ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

  ctx.restore();

  break;
}
case "energy-flow-lines": {
  // Gradiente base
  const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
  grad.addColorStop(0, primaryColor);
  grad.addColorStop(1, secondaryColor);

  ctx.fillStyle = grad;
  ctx.fillRect(rx, ry, rw, rh);

  // Canvas patrón
  const patternCanvas = document.createElement("canvas");
  patternCanvas.width = 140;
  patternCanvas.height = 140;
  const pctx = patternCanvas.getContext("2d");

  // líneas tipo "olas / marble"
  for (let i = 0; i < 35; i++) {
    let x = Math.random() * 140;
    let y = Math.random() * 140;

    pctx.beginPath();
    pctx.moveTo(x, y);

    for (let j = 0; j < 6; j++) {
      x += (Math.random() - 0.5) * 30;
      y += (Math.random() - 0.5) * 20;

      pctx.quadraticCurveTo(
        x + (Math.random() - 0.5) * 20,
        y + (Math.random() - 0.5) * 20,
        x,
        y
      );
    }

    pctx.strokeStyle = secondaryColor;
    pctx.globalAlpha = 0.12;
    pctx.lineWidth = 1.2;
    pctx.stroke();
  }

  const pattern = ctx.createPattern(patternCanvas, "repeat");

  // Aplicar más fuerte abajo
  const fadeHeight = rh * 0.75;

  ctx.save();
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = pattern;
  ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

  // Fade superior
  const fadeGrad = ctx.createLinearGradient(
    rx,
    ry + rh - fadeHeight,
    rx,
    ry + rh
  );

  fadeGrad.addColorStop(0, "rgba(0,0,0,0)");
  fadeGrad.addColorStop(1, "rgba(0,0,0,0.45)");

  ctx.fillStyle = fadeGrad;
  ctx.fillRect(rx, ry + rh - fadeHeight, rw, fadeHeight);

  ctx.restore();

  break;
}






        default:
          break;
      }
      ctx.restore();
    }

    // 3. Pintar Textura de Material (Sport, Mesh, Microperforada)
    // Se aplica globalmente (no afectado por textureZones según requerimiento del usuario)
    if (material && material !== "lisa") {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();

      ctx.globalAlpha = 0.15; // Muy sutil
      ctx.globalCompositeOperation = "multiply";

      switch (material) {
        case "deportiva": {
          // Líneas diagonales sutiles
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1;
          for (let i = rx - rh; i < rx + rw; i += 10) {
            ctx.beginPath();
            ctx.moveTo(i, ry);
            ctx.lineTo(i + rh, ry + rh);
            ctx.stroke();
          }
          break;
        }
        case "mesh": {
          // Cuadrícula pequeña
          ctx.fillStyle = "#000000";
          const size = 6;
          for (let x = rx; x < rx + rw; x += size * 2) {
            for (let y = ry; y < ry + rh; y += size * 2) {
              ctx.fillRect(x, y, size, size);
            }
          }
          break;
        }
        case "microperforada": {
          // Puntos pequeños en rejilla
          ctx.fillStyle = "#000000";
          const radius = 2;
          const gap = 12;
          for (let x = rx; x < rx + rw + gap; x += gap) {
            for (let y = ry; y < ry + rh + gap; y += gap) {
              ctx.beginPath();
              ctx.arc(x, y, radius, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }
        case "carbono": {
          ctx.fillStyle = "#000000";
          const size = 8;
          for (let x = rx; x < rx + rw; x += size) {
            for (let y = ry; y < ry + rh; y += size) {
              ctx.fillRect(x, y, size / 2, size / 2);
            }
          }
          break;
        }
        case "lineas-pro": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 2;

          for (let i = rx; i < rx + rw; i += 15) {
            ctx.beginPath();
            ctx.moveTo(i, ry);
            ctx.lineTo(i, ry + rh);
            ctx.stroke();
          }
          break;
        }
        case "ondas": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 2;

          for (let y = ry; y < ry + rh; y += 20) {
            ctx.beginPath();
            for (let x = rx; x < rx + rw; x++) {
              const wave = Math.sin(x * 0.02) * 5;
              ctx.lineTo(x, y + wave);
            }
            ctx.stroke();
          }
          break;
        }
        case "grid-pro": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1;

          const gap = 20;
          for (let x = rx; x < rx + rw; x += gap) {
            ctx.beginPath();
            ctx.moveTo(x, ry);
            ctx.lineTo(x, ry + rh);
            ctx.stroke();
          }

          for (let y = ry; y < ry + rh; y += gap) {
            ctx.beginPath();
            ctx.moveTo(rx, y);
            ctx.lineTo(rx + rw, y);
            ctx.stroke();
          }
          break;
        }

        case "diamond-pro": {
          ctx.fillStyle = "#000000";
          const size = 20;

          for (let x = rx; x < rx + rw; x += size) {
            for (let y = ry; y < ry + rh; y += size) {
              ctx.beginPath();
              ctx.moveTo(x, y + size / 2);
              ctx.lineTo(x + size / 2, y);
              ctx.lineTo(x + size, y + size / 2);
              ctx.lineTo(x + size / 2, y + size);
              ctx.closePath();
              ctx.fill();
            }
          }
          break;
        }

        case "wave-flow": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 2;

          for (let y = ry; y < ry + rh; y += 20) {
            ctx.beginPath();
            for (let x = rx; x < rx + rw; x += 10) {
              ctx.lineTo(x, y + Math.sin(x * 0.02) * 5);
            }
            ctx.stroke();
          }
          break;
        }
        case "hex-pro": {
          const size = 18;
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1;

          for (let y = ry; y < ry + rh; y += size * 1.5) {
            for (let x = rx; x < rx + rw; x += size * 1.7) {
              ctx.beginPath();
              for (let i = 0; i < 6; i++) {
                ctx.lineTo(
                  x + size * Math.cos((i * Math.PI) / 3),
                  y + size * Math.sin((i * Math.PI) / 3),
                );
              }
              ctx.closePath();
              ctx.stroke();
            }
          }
          break;
        }
        case "carbon-pro": {
          const size = 8;

          for (let y = ry; y < ry + rh; y += size) {
            for (let x = rx; x < rx + rw; x += size) {
              ctx.fillStyle =
                (x + y) % (size * 2) === 0 ? "#000000" : "#222222";
              ctx.fillRect(x, y, size, size);
            }
          }
          break;
        }
        case "dot-matrix": {
          ctx.fillStyle = "#000000";

          for (let x = rx; x < rx + rw; x += 10) {
            for (let y = ry; y < ry + rh; y += 10) {
              ctx.beginPath();
              ctx.arc(x, y, 1.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          break;
        }

        case "speed-lines": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 1;

          for (let i = rx - rh; i < rx + rw; i += 6) {
            ctx.beginPath();
            ctx.moveTo(i, ry);
            ctx.lineTo(i + rh, ry + rh);
            ctx.stroke();
          }
          break;
        }
        case "grid-elite": {
          ctx.strokeStyle = "#000000";
          ctx.lineWidth = 0.5;

          for (let x = rx; x < rx + rw; x += 12) {
            ctx.beginPath();
            ctx.moveTo(x, ry);
            ctx.lineTo(x, ry + rh);
            ctx.stroke();
          }

          for (let y = ry; y < ry + rh; y += 12) {
            ctx.beginPath();
            ctx.moveTo(rx, y);
            ctx.lineTo(rx + rw, y);
            ctx.stroke();
          }
          break;
        }

        default:
          break;
      }
      ctx.restore();
    }
  };

  // Dibujar todas las regiones principales
  const REGION_KEYS = {
    frente: "torso",
    espalda: "back",
    manga_izquierda: "manga_izquierda",
    manga_derecha: "manga_derecha",
  };

  for (const [uvKey, configKey] of Object.entries(REGION_KEYS)) {
    await processRegion(
      uvKey,
      UV_REGIONS[uvKey],
      colors[configKey],
    );
  }

  // Dibujar regiones del cuello (usando el color 'collar')
  const neckParts = Object.keys(NECK_REGIONS);
  for (const neckPart of neckParts) {
    await processRegion(neckPart, NECK_REGIONS[neckPart], colors.collar);
  }

  // 2. Jugador (Nombre y Número en la espalda)
  if (visiblePlayer && visiblePlayer.name) {
    const backRegion = UV_REGIONS.espalda;
    const bx = backRegion.x * canvas.width;
    const by = backRegion.y * canvas.height;
    const bw = backRegion.w * canvas.width;
    const bh = backRegion.h * canvas.height;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const isLightColor = (color) => {
      if (!color || !color.includes("rgb")) return false;
      const matches = color.match(/\d+/g);
      if (matches && matches.length >= 3) {
        const r = parseInt(matches[0]);
        const g = parseInt(matches[1]);
        const b = parseInt(matches[2]);
        const l = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
        return l > 0.5;
      }
      return false;
    };

    // Nombre
    const nameFamily = FONT_MAP[nameFont] || FONT_MAP.ARBORIA;
    ctx.font = `bold ${Math.floor(bh * 0.07)}px "${nameFamily}", sans-serif`;
    ctx.fillStyle = nameColor;
    ctx.lineWidth = Math.floor(bh * 0.008);
    ctx.strokeStyle = isLightColor(nameColor) ? "black" : "white";

    const cx = bx + bw / 2;
    const nameY = by + bh * 0.22;
    const numberY = by + bh * 0.35;

    ctx.strokeText(visiblePlayer.name.toUpperCase(), cx, nameY);
    ctx.fillStyle = nameColor;
    ctx.fillText(visiblePlayer.name.toUpperCase(), cx, nameY);

    // Número
    const numberFamily = FONT_MAP[numberFont] || FONT_MAP.ARBORIA;
    ctx.font = `bold ${Math.floor(bh * 0.18)}px "${numberFamily}", sans-serif`;
    ctx.lineWidth = Math.floor(bh * 0.015);
    ctx.strokeStyle = isLightColor(numberColor) ? "black" : "white";
    ctx.strokeText(visiblePlayer.number.toString(), cx, numberY);
    ctx.fillStyle = numberColor;
    ctx.fillText(visiblePlayer.number.toString(), cx, numberY);

    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  console.log("🎨 Textura COMPUESTA basada en UVs generada exitosamente");
  return texture;
}

function ShirtModel({
  shirtType = "cuello-redondo",
  colors = {},
  visiblePlayer = null,
  rotationY = 0,
  nameColor = "rgb(255, 255, 255)",
  nameFont = "ARBORIA",
  numberColor = "rgb(255, 255, 255)",
  numberFont = "ARBORIA",
  material = "lisa",
  texture = {},
  textureZones = {},
}) {
  const { modelPath, modelScale } = useMemo(() => {
    const map = {
      "cuello-redondo": { path: "/camisa3D/CamisaCuelloRedondo.glb", scale: 2 },
      "cuello-v": { path: "/camisa3D/camiseta.glb", scale: 5 },
      "cuello-camisola": { path: "/camisa3D/camiseta1.glb", scale: 20 },
      "cuello-tank-top": {
        path: "/camisa3D/CamisaCuelloRedondo.glb",
        scale: 2,
      },
    };
    const selected = map[shirtType] || map["cuello-redondo"];
    return { modelPath: selected.path, modelScale: selected.scale };
  }, [shirtType]);
  const { scene } = useGLTF(modelPath);
  const groupRef = useRef(null);

  useEffect(() => {
    if (!scene) return;

    generateComposedTexture(
      colors,
      visiblePlayer,
      nameColor,
      nameFont,
      numberColor,
      numberFont,
      material,
      texture,
      textureZones,
    )
      .then((composedTexture) => {
        scene.traverse((node) => {
          if (node.isMesh && node.material) {
            if (node.name.toLowerCase().includes("interior")) {
              const innerMat = node.material.clone();
              innerMat.color.setHex(0xffffff);
              innerMat.map = null;
              node.material = innerMat;
              return;
            }

            const mat = node.material.clone();
            mat.map = composedTexture;
            mat.color.set("#FFFFFF");
            mat.roughness = 0.95;
            mat.metalness = 0;
            mat.needsUpdate = true;
            node.material = mat;
          }
        });
      })
      .catch((err) => {
        console.error("❌ Error generando la textura compuesta:", err);
      });
  }, [
    colors,
    visiblePlayer,
    scene,
    nameColor,
    nameFont,
    numberColor,
    numberFont,
    material,
    texture,
    textureZones,
  ]);

  useEffect(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y = rotationY;
    }
  }, [rotationY]);

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <Center>
        <primitive object={scene} scale={modelScale} />
      </Center>
    </group>
  );
}

const ShirtViewer3D = forwardRef(
  (
    {
      colors = {},
      shirtType,
      visiblePlayer = null,
      nameColor = "rgb(0, 0, 0)",
      nameFont = "ARBORIA",
      numberColor = "rgb(0, 0, 0)",
      numberFont = "ARBORIA",
      material = "lisa",
      texture = {},
      textureZones = {},
    },
    ref,
  ) => {
    const canvasContainerRef = useRef(null);
    const [rotationY, setRotationY] = useState(0);
    const [isCapturing, setIsCapturing] = useState(false);
    const [tempHidePlayerText, setTempHidePlayerText] = useState(false);
    const orbitControlsRef = useRef(null);

    useImperativeHandle(ref, () => ({
      captureImage: async (hidePlayerText = false) => {
        if (hidePlayerText) {
          setTempHidePlayerText(true);
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        const canvas = canvasContainerRef.current?.querySelector("canvas");
        if (!canvas) {
          console.warn("Canvas no encontrado");
          if (hidePlayerText) setTempHidePlayerText(false);
          return null;
        }
        try {
          const result = canvas.toDataURL("image/png", 1.0);
          if (hidePlayerText) {
            await new Promise((resolve) => setTimeout(resolve, 50));
            setTempHidePlayerText(false);
          }
          return result;
        } catch (err) {
          console.error("Error capturando imagen:", err);
          if (hidePlayerText) setTempHidePlayerText(false);
          return null;
        }
      },
      captureImageBothSides: async (hidePlayerText = false) => {
        return new Promise((resolve) => {
          if (hidePlayerText) {
            setTempHidePlayerText(true);
          }

          setIsCapturing(true);

          if (orbitControlsRef.current) {
            orbitControlsRef.current.enabled = false;
            orbitControlsRef.current.reset();
          }

          setRotationY(0);

          const images = {};
          let capturedCount = 0;

          const captureAtRotation = (angle, side) => {
            setRotationY(angle);
            setTimeout(() => {
              const canvas =
                canvasContainerRef.current?.querySelector("canvas");
              if (canvas) {
                try {
                  images[side] = canvas.toDataURL("image/png", 1.0);
                  capturedCount++;

                  if (capturedCount === 4) {
                    setRotationY(0);
                    if (orbitControlsRef.current) {
                      orbitControlsRef.current.enabled = true;
                    }
                    setIsCapturing(false);

                    if (hidePlayerText) {
                      setTempHidePlayerText(false);
                    }

                    resolve({
                      frente: images.frente,
                      atras: images.atras,
                      mangaIzquierda: images.mangaIzquierda,
                      mangaDerecha: images.mangaDerecha,
                    });
                  }
                } catch (err) {
                  console.error(`Error capturando ${side}:`, err);
                  setIsCapturing(false);
                  if (orbitControlsRef.current) {
                    orbitControlsRef.current.enabled = true;
                  }
                  if (hidePlayerText) {
                    setTempHidePlayerText(false);
                  }
                }
              }
            }, 180);
          };

          const initialDelay = hidePlayerText ? 150 : 100;
          setTimeout(() => {
            captureAtRotation(0, "frente");

            setTimeout(() => {
              captureAtRotation(-Math.PI / 2, "mangaIzquierda");
            }, 400);

            setTimeout(() => {
              captureAtRotation(Math.PI, "atras");
            }, 800);

            setTimeout(() => {
              captureAtRotation(Math.PI / 2, "mangaDerecha");
            }, 1200);
          }, initialDelay);
        });
      },
    }));

    return (
      <div className="w-full h-full relative" ref={canvasContainerRef}>
        <Canvas
          camera={{ position: [0, 0, 20], fov: 11 }}
          gl={{ preserveDrawingBuffer: true }}
          style={{ background: "#f5f5f5" }}
        >
          <ambientLight intensity={0.9} />
          <hemisphereLight
            skyColor={"#ffffff"}
            groundColor={"#e0e0e0"}
            intensity={0.6}
          />
          <directionalLight position={[5, 5, 5]} intensity={0.4} />
          <directionalLight position={[15, 5, 5]} intensity={0.3} />

          <Environment preset="warehouse" intensity={0.5} />

          <Suspense fallback={null}>
            <ShirtModel
              shirtType={shirtType}
              colors={colors}
              visiblePlayer={tempHidePlayerText ? null : visiblePlayer}
              rotationY={rotationY}
              nameColor={nameColor}
              nameFont={nameFont}
              numberColor={numberColor}
              numberFont={numberFont}
              material={material}
              texture={texture}
              textureZones={textureZones}
            />
          </Suspense>

          <OrbitControls
            ref={orbitControlsRef}
            enableZoom
            enablePan={false}
            minDistance={3}
            maxDistance={8}
          />
        </Canvas>
      </div>
    );
  },
);

ShirtViewer3D.displayName = "ShirtViewer3D";

export default ShirtViewer3D;
