import * as THREE from 'three';
import type { PortfolioData } from '../../types/portfolio';

function configureTexture(tex: THREE.CanvasTexture, repeatX = 1, repeatY = 1, srgb = true) {
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Rich European Oak Plank Floor (Diffuse + Roughness + Bump)
 */
export function createOakFloorTextures() {
  const w = 1024;
  const h = 1024;

  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = w;
  diffCanvas.height = h;
  const ctx = diffCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d')!;

  ctx.fillStyle = '#5a3e28';
  ctx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#999999';
  rCtx.fillRect(0, 0, w, h);

  const plankRows = 8;
  const plankCols = 3;
  const rowH = h / plankRows;
  const colW = w / plankCols;

  const tones = ['#6e4c32', '#64442c', '#765237', '#5d3f28', '#704e34', '#68482f'];

  for (let r = 0; r < plankRows; r++) {
    const offset = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= plankCols; c++) {
      const px = c * colW + offset;
      const py = r * rowH;
      const base = tones[Math.abs(r * 5 + c * 3) % tones.length];

      ctx.fillStyle = base;
      ctx.fillRect(px + 2, py + 2, colW - 3, rowH - 3);

      // Subtle wood grain streaks
      for (let g = 0; g < 36; g++) {
        const gy = py + 3 + ((g / 36) * (rowH - 6));
        const alpha = 0.04 + ((g * 17) % 10) * 0.008;
        ctx.strokeStyle = g % 2 === 0 ? `rgba(34, 18, 8, ${alpha})` : `rgba(215, 170, 125, ${alpha * 0.7})`;
        ctx.lineWidth = 1 + (g % 3);
        ctx.beginPath();
        ctx.moveTo(px + 2, gy);
        ctx.bezierCurveTo(
          px + colW * 0.33,
          gy + Math.sin(g + r) * 3,
          px + colW * 0.66,
          gy - Math.cos(g + c) * 3,
          px + colW - 2,
          gy
        );
        ctx.stroke();
      }

      // Roughness variation per plank
      const rVal = 115 + ((r * 19 + c * 31) % 45);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(px + 2, py + 2, colW - 3, rowH - 3);

      // Dark plank bevel seam
      ctx.strokeStyle = 'rgba(22, 13, 7, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 1, py + 1, colW - 2, rowH - 2);

      rCtx.strokeStyle = 'rgb(235,235,235)';
      rCtx.lineWidth = 3;
      rCtx.strokeRect(px + 1, py + 1, colW - 2, rowH - 2);
    }
  }

  return {
    map: configureTexture(new THREE.CanvasTexture(diffCanvas), 4.5, 4.5, true),
    roughnessMap: configureTexture(new THREE.CanvasTexture(roughCanvas), 4.5, 4.5, false),
    bumpMap: configureTexture(new THREE.CanvasTexture(roughCanvas), 4.5, 4.5, false),
  };
}

/**
 * Rich American Walnut Wood Texture for Desk, Shelves & Coffee Table
 */
export function createWalnutWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#3d2618');
  grad.addColorStop(0.5, '#4a2f1e');
  grad.addColorStop(1, '#362114');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 140; i++) {
    const y = (i / 140) * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(20, 10, 5, 0.18)' : 'rgba(130, 88, 56, 0.09)';
    ctx.lineWidth = 1 + (i % 4);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i * 0.4) * 7, 340, y - Math.cos(i * 0.3) * 7, 512, y);
    ctx.stroke();
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 2, 1, true);
}

/**
 * Woven Studio Area Rug Texture
 */
export function createStudioRugTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#1e2430';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural woven grid & modern border
  for (let y = 0; y < 512; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(0, y, 512, 2);
  }
  for (let x = 0; x < 512; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(148,163,184,0.035)' : 'rgba(0,0,0,0.05)';
    ctx.fillRect(x, 0, 2, 512);
  }

  // Minimal geometric border lines
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.22)';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, 460, 460);

  ctx.strokeStyle = 'rgba(226, 232, 240, 0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, 428, 428);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Fine Cotton Oxford Shirt Weave Texture (for Niyas's ice-blue collared shirt)
 */
export function createShirtWeaveTexture(hexColor: string) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = hexColor;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp Oxford pinpoint weave
  for (let y = 0; y < 256; y += 2) {
    for (let x = 0; x < 256; x += 2) {
      if ((x + y) % 4 === 0) {
        ctx.fillStyle = 'rgba(255,255,255,0.09)';
        ctx.fillRect(x, y, 1, 1);
      } else {
        ctx.fillStyle = 'rgba(15,35,55,0.05)';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  return configureTexture(new THREE.CanvasTexture(canvas), 6, 6, true);
}

/**
 * Calibrated Facial Identity Skin Texture for Mohamed Niyas
 * Cylindrical UV mapping where u = 0.5 is center front of face (+Z),
 * v = 0.0 is chin/neck base, v = 1.0 is crown of head.
 */
export function createNiyasHeadTexture(skinHex: string, mustacheIntensity = 0.92) {
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  const baseColor = new THREE.Color(skinHex);
  const r = Math.round(baseColor.r * 255);
  const g = Math.round(baseColor.g * 255);
  const b = Math.round(baseColor.b * 255);

  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, w, h);

  // Warm subsurface scattering variation across cheeks, nose, and forehead
  const cheekGrad = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, 280);
  cheekGrad.addColorStop(0, `rgba(${Math.min(255, r + 24)}, ${Math.min(255, g + 10)}, ${Math.max(0, b - 4)}, 0.36)`);
  cheekGrad.addColorStop(0.65, `rgba(${r}, ${g}, ${b}, 0.08)`);
  cheekGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = cheekGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle realistic skin pores / micro-variation
  for (let i = 0; i < 7500; i++) {
    const px = (i * 197) % w;
    const py = (i * 353) % h;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 225, 195, 0.035)' : 'rgba(45, 22, 10, 0.04)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Subtle under-eye natural warmth/contour (u around 0.435 & 0.565, v around 0.53 -> y = h*(1-v) = 0.47)
  const drawSoftEllipse = (cx: number, cy: number, rx: number, ry: number, color: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const grd = ctx.createRadialGradient(0, 0, 0.1, 0, 0, 1);
    grd.addColorStop(0, color);
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawSoftEllipse(w * 0.442, h * 0.465, 34, 18, 'rgba(42, 20, 12, 0.24)');
  drawSoftEllipse(w * 0.558, h * 0.465, 34, 18, 'rgba(42, 20, 12, 0.24)');

  // Nose bridge highlight & nostril shadow
  drawSoftEllipse(w * 0.5, h * 0.50, 12, 42, 'rgba(255, 230, 205, 0.18)');
  drawSoftEllipse(w * 0.486, h * 0.575, 9, 6, 'rgba(28, 12, 6, 0.48)');
  drawSoftEllipse(w * 0.514, h * 0.575, 9, 6, 'rgba(28, 12, 6, 0.48)');

  // Thick, expressive dark eyebrows (matching Mohamed Niyas's photo)
  ctx.strokeStyle = 'rgba(16, 13, 12, 0.92)';
  ctx.lineCap = 'round';
  ctx.lineWidth = 13;
  // Left brow
  ctx.beginPath();
  ctx.moveTo(w * 0.402, h * 0.415);
  ctx.quadraticCurveTo(w * 0.442, h * 0.392, w * 0.476, h * 0.408);
  ctx.stroke();
  // Right brow
  ctx.beginPath();
  ctx.moveTo(w * 0.598, h * 0.415);
  ctx.quadraticCurveTo(w * 0.558, h * 0.392, w * 0.524, h * 0.408);
  ctx.stroke();

  // Natural warm-toned lips (around y = 0.655 * h)
  drawSoftEllipse(w * 0.5, h * 0.652, 36, 10, 'rgba(112, 58, 52, 0.65)');
  drawSoftEllipse(w * 0.5, h * 0.666, 33, 12, 'rgba(138, 76, 68, 0.62)');
  ctx.strokeStyle = 'rgba(54, 24, 20, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w * 0.465, h * 0.658);
  ctx.quadraticCurveTo(w * 0.5, h * 0.663, w * 0.535, h * 0.658);
  ctx.stroke();

  // Signature neat black mustache (key recognizable feature from reference photo!)
  if (mustacheIntensity > 0.05) {
    const mAlpha = Math.min(0.96, mustacheIntensity);
    ctx.strokeStyle = `rgba(15, 13, 13, ${mAlpha})`;
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(w * 0.448, h * 0.642);
    ctx.quadraticCurveTo(w * 0.475, h * 0.618, w * 0.498, h * 0.626);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(w * 0.552, h * 0.642);
    ctx.quadraticCurveTo(w * 0.525, h * 0.618, w * 0.502, h * 0.626);
    ctx.stroke();

    // Fine mustache hair strokes for realism
    ctx.lineWidth = 1.6;
    for (let s = -26; s <= 26; s++) {
      const sx = w * 0.5 + s * 2.1;
      const curveY = h * 0.624 + Math.pow(Math.abs(s) / 26, 1.7) * 18;
      ctx.strokeStyle = `rgba(12, 10, 10, ${mAlpha * 0.72})`;
      ctx.beginPath();
      ctx.moveTo(sx, curveY - 6);
      ctx.lineTo(sx + s * 0.18, curveY + 6);
      ctx.stroke();
    }

    // Soul patch + trimmed chin goatee & light jawline stubble (exact match to photo!)
    drawSoftEllipse(w * 0.5, h * 0.692, 12, 10, `rgba(18, 15, 14, ${mAlpha * 0.75})`);
    drawSoftEllipse(w * 0.5, h * 0.765, 44, 24, `rgba(18, 15, 14, ${mAlpha * 0.78})`);

    // Fine jawline stubble dots along lower jaw
    for (let j = 0; j < 950; j++) {
      const t = (j / 950) * 2 - 1; // -1 to 1 across jaw
      const jx = w * (0.5 + t * 0.155) + ((j * 13) % 9) - 4;
      const jy = h * (0.768 - Math.pow(Math.abs(t), 1.45) * 0.13) + ((j * 29) % 19) - 9;
      ctx.fillStyle = `rgba(18, 14, 13, ${mAlpha * 0.34})`;
      ctx.fillRect(jx, jy, 1.7, 2.2);
    }
  }

  // Tapered sideburn & temple fade into back of head
  const backGradLeft = ctx.createLinearGradient(0, 0, w * 0.36, 0);
  backGradLeft.addColorStop(0, 'rgba(16, 15, 17, 0.92)');
  backGradLeft.addColorStop(0.75, 'rgba(16, 15, 17, 0.55)');
  backGradLeft.addColorStop(1, 'rgba(16, 15, 17, 0)');
  ctx.fillStyle = backGradLeft;
  ctx.fillRect(0, 0, w * 0.36, h * 0.58);

  const backGradRight = ctx.createLinearGradient(w, 0, w * 0.64, 0);
  backGradRight.addColorStop(0, 'rgba(16, 15, 17, 0.92)');
  backGradRight.addColorStop(0.75, 'rgba(16, 15, 17, 0.55)');
  backGradRight.addColorStop(1, 'rgba(16, 15, 17, 0)');
  ctx.fillStyle = backGradRight;
  ctx.fillRect(w * 0.64, 0, w * 0.36, h * 0.58);

  // Top hairline blend
  const topHair = ctx.createLinearGradient(0, 0, 0, h * 0.30);
  topHair.addColorStop(0, 'rgba(15, 14, 16, 0.98)');
  topHair.addColorStop(0.78, 'rgba(15, 14, 16, 0.65)');
  topHair.addColorStop(1, 'rgba(15, 14, 16, 0)');
  ctx.fillStyle = topHair;
  ctx.fillRect(0, 0, w, h * 0.30);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Dynamic Live Screen Texture Manager for Laptop & Dual Studio Monitors
 */
export class LiveScreenUpdater {
  public laptopTexture: THREE.CanvasTexture;
  public leftMonitorTexture: THREE.CanvasTexture;
  public rightMonitorTexture: THREE.CanvasTexture;

  private laptopCanvas: HTMLCanvasElement;
  private leftCanvas: HTMLCanvasElement;
  private rightCanvas: HTMLCanvasElement;
  private lastDrawTime = -10;

  private readonly codeLines = [
    "import 'package:flutter/material.dart';",
    "import 'package:get/get.dart';",
    "import '../services/api_client.dart';",
    '',
    'class HrmsDashboardController extends GetxController {',
    '  final RxBool isSyncing = false.obs;',
    '  final RxList<AttendanceRecord> logs = <AttendanceRecord>[].obs;',
    '',
    '  @override',
    '  void onInit() {',
    '    super.onInit();',
    '    fetchEmployeeModules(); // Impal & TSSF Suite',
    '  }',
    '',
    '  Future<void> fetchEmployeeModules() async {',
    '    isSyncing.value = true;',
    "    final res = await ApiClient.get('/v2/hrms/attendance');",
    '    if (res.isOk) logs.assignAll(res.data);',
    '    isSyncing.value = false;',
    '  }',
    '}',
  ];

  constructor() {
    this.laptopCanvas = document.createElement('canvas');
    this.laptopCanvas.width = 640;
    this.laptopCanvas.height = 400;

    this.leftCanvas = document.createElement('canvas');
    this.leftCanvas.width = 768;
    this.leftCanvas.height = 432;

    this.rightCanvas = document.createElement('canvas');
    this.rightCanvas.width = 768;
    this.rightCanvas.height = 432;

    this.laptopTexture = new THREE.CanvasTexture(this.laptopCanvas);
    this.laptopTexture.colorSpace = THREE.SRGBColorSpace;

    this.leftMonitorTexture = new THREE.CanvasTexture(this.leftCanvas);
    this.leftMonitorTexture.colorSpace = THREE.SRGBColorSpace;

    this.rightMonitorTexture = new THREE.CanvasTexture(this.rightCanvas);
    this.rightMonitorTexture.colorSpace = THREE.SRGBColorSpace;

    this.update(0, true);
  }

  public update(elapsed: number, isTyping: boolean) {
    // Throttle canvas redraws to ~6 FPS for crisp animation with near-zero GPU overhead
    if (elapsed - this.lastDrawTime < 0.16) return;
    this.lastDrawTime = elapsed;

    this.drawLaptopIDE(elapsed, isTyping);
    this.drawLeftMonitor(elapsed);
    this.drawRightMonitor(elapsed);
  }

  private drawLaptopIDE(elapsed: number, isTyping: boolean) {
    const ctx = this.laptopCanvas.getContext('2d')!;
    const w = this.laptopCanvas.width;
    const h = this.laptopCanvas.height;

    ctx.fillStyle = '#0d131f';
    ctx.fillRect(0, 0, w, h);

    // Top VS Code titlebar
    ctx.fillStyle = '#141c2e';
    ctx.fillRect(0, 0, w, 28);
    ctx.fillStyle = '#f87171';
    ctx.beginPath(); ctx.arc(16, 14, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(30, 14, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#34d399';
    ctx.beginPath(); ctx.arc(44, 14, 4.5, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 11px monospace';
    ctx.fillText('hrms_dashboard_controller.dart — Mohamed Niyas Studio', 140, 18);

    // Sidebar
    ctx.fillStyle = '#101827';
    ctx.fillRect(0, 28, 128, h - 48);
    const files = ['lib/', '  controllers/', '  models/', '  views/', '  services/', '  netsuite_sync.dart', '  supabase_chat.dart'];
    ctx.font = '11px monospace';
    files.forEach((f, idx) => {
      ctx.fillStyle = idx === 1 ? '#38bdf8' : '#64748b';
      ctx.fillText(f, 10, 52 + idx * 20);
    });

    // Code area with live typing progression
    const totalChars = 420;
    const typedCount = isTyping ? Math.floor((elapsed * 32) % totalChars) + 120 : totalChars;
    let remaining = typedCount;

    ctx.font = '12px monospace';
    for (let i = 0; i < this.codeLines.length; i++) {
      const y = 52 + i * 16;
      if (y > h - 28) break;

      ctx.fillStyle = '#334155';
      ctx.fillText(String(i + 1).padStart(2, '0'), 138, y);

      const line = this.codeLines[i];
      const slice = line.slice(0, Math.max(0, remaining));
      remaining -= line.length;

      if (line.startsWith('import')) ctx.fillStyle = '#c084fc';
      else if (line.includes('class ') || line.includes('Future')) ctx.fillStyle = '#38bdf8';
      else if (line.includes('//')) ctx.fillStyle = '#34d399';
      else ctx.fillStyle = '#e2e8f0';

      ctx.fillText(slice, 164, y);

      if (remaining <= 0 && remaining > -line.length && Math.floor(elapsed * 2.5) % 2 === 0) {
        const cursorX = 164 + ctx.measureText(slice).width + 2;
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(cursorX, y - 11, 7, 14);
      }
    }

    // Bottom Flutter status bar
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, h - 20, w, 20);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 10px monospace';
    ctx.fillText('Flutter 3.29 • Dart 3.7 • GetX Connected • Windows & Android Target Ready', 12, h - 6);

    this.laptopTexture.needsUpdate = true;
  }

  private drawLeftMonitor(elapsed: number) {
    const ctx = this.leftCanvas.getContext('2d')!;
    const w = this.leftCanvas.width;
    const h = this.leftCanvas.height;

    ctx.fillStyle = '#0b111d';
    ctx.fillRect(0, 0, w, h);

    // Header
    ctx.fillStyle = '#131d31';
    ctx.fillRect(0, 0, w, 34);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('FLUTTER ARCHITECTURE & NETSUITE SETTLEMENT ENGINE', 18, 22);

    // Architecture cards
    const nodes = [
      { x: 28, y: 58, title: 'Presentation Layer', sub: 'Responsive UI • Material 3', col: '#38bdf8' },
      { x: 278, y: 58, title: 'GetX State & DI', sub: 'Reactive Controllers • Routes', col: '#818cf8' },
      { x: 528, y: 58, title: 'REST & Supabase', sub: 'JSON Sync • NetSuite ERP', col: '#34d399' },
    ];

    nodes.forEach((n) => {
      ctx.fillStyle = '#141f35';
      ctx.strokeStyle = n.col;
      ctx.lineWidth = 2;
      ctx.fillRect(n.x, n.y, 212, 92);
      ctx.strokeRect(n.x, n.y, 212, 92);

      ctx.fillStyle = '#f1f5f9';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(n.title, n.x + 14, n.y + 34);
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px sans-serif';
      ctx.fillText(n.sub, n.x + 14, n.y + 60);
    });

    // Animated telemetry waveform
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(28, 174, w - 56, 226);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
    ctx.strokeRect(28, 174, w - 56, 226);

    ctx.fillStyle = '#34d399';
    ctx.font = '12px monospace';
    ctx.fillText('> [200 OK] POST /api/settlement/sundaram-motors/verify  (42ms)', 44, 206);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('> [SYNC]   HRMS Modules: Attendance | Leave | Payslip | Travel', 44, 230);
    ctx.fillStyle = '#a78bfa';
    ctx.fillText('> [WS]     Supabase Realtime Private Channel Connected', 44, 254);

    // Smooth throughput wave
    ctx.beginPath();
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    for (let x = 44; x < w - 44; x += 8) {
      const y = 336 + Math.sin(x * 0.025 + elapsed * 2.4) * 24 + Math.cos(x * 0.05 - elapsed) * 10;
      if (x === 44) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    this.leftMonitorTexture.needsUpdate = true;
  }

  private drawRightMonitor(elapsed: number) {
    const ctx = this.rightCanvas.getContext('2d')!;
    const w = this.rightCanvas.width;
    const h = this.rightCanvas.height;

    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, w, h);

    // Simulated Android Emulator Frame on Left Half
    ctx.fillStyle = '#17223b';
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3;
    ctx.fillRect(36, 24, 210, 384);
    ctx.strokeRect(36, 24, 210, 384);

    ctx.fillStyle = '#0284c7';
    ctx.fillRect(46, 38, 190, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('HRMS Mobile Suite', 60, 62);
    ctx.font = '11px sans-serif';
    ctx.fillStyle = '#bae6fd';
    ctx.fillText('Impal & TSSF • Live Build', 60, 80);

    const pills = ['Attendance: Checked In', 'Leave Balance: 14 Days', 'Payslip: Ready', 'Travel Approval: Active'];
    pills.forEach((p, idx) => {
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(52, 110 + idx * 62, 178, 48);
      ctx.fillStyle = idx === 0 ? '#34d399' : '#38bdf8';
      ctx.fillRect(52, 110 + idx * 62, 4, 48);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px sans-serif';
      ctx.fillText(p, 66, 138 + idx * 62);
    });

    // Right Half: Performance & Build Status
    ctx.fillStyle = '#111a2e';
    ctx.fillRect(278, 24, 456, 384);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('STUDIO TELEMETRY • MOHAMED NIYAS', 302, 58);

    const metrics = [
      { label: 'UI Frame Render Time', val: '6.2 ms (60 FPS)', pct: 0.88, col: '#34d399' },
      { label: 'REST API Sync Health', val: '99.8% Uptime', pct: 0.95, col: '#38bdf8' },
      { label: 'Desktop EXE Memory', val: '118 MB Optimal', pct: 0.76, col: '#818cf8' },
      { label: 'Play Store AAB Release', val: 'Signed & Verified', pct: 0.92, col: '#fbbf24' },
    ];

    metrics.forEach((m, i) => {
      const my = 96 + i * 72;
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '12px sans-serif';
      ctx.fillText(m.label, 302, my);
      ctx.fillStyle = m.col;
      ctx.fillText(m.val, 585, my);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(302, my + 12, 404, 10);
      const pulse = Math.sin(elapsed * 2 + i) * 0.03;
      ctx.fillStyle = m.col;
      ctx.fillRect(302, my + 12, 404 * Math.min(1, m.pct + pulse), 10);
    });

    this.rightMonitorTexture.needsUpdate = true;
  }

  public dispose() {
    this.laptopTexture.dispose();
    this.leftMonitorTexture.dispose();
    this.rightMonitorTexture.dispose();
  }
}

/**
 * High-res Wall Display Texture for Experience Timeline & Education Plaques
 */
export function createTimelineBoardTexture(data: PortfolioData) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 576;
  const ctx = canvas.getContext('2d')!;

  const bg = ctx.createLinearGradient(0, 0, 1024, 576);
  bg.addColorStop(0, '#0c1220');
  bg.addColorStop(1, '#111b2e');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 576);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, 992, 544);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 16px monospace';
  ctx.fillText('CAREER JOURNEY & EXPERIENCE', 48, 62);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(data.profile.fullName + ' — ' + data.profile.roleSubtitle, 48, 104);

  // Timeline line
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(64, 155);
  ctx.lineTo(64, 510);
  ctx.stroke();

  data.experience.slice(0, 2).forEach((exp, idx) => {
    const y = 165 + idx * 185;
    ctx.fillStyle = idx === 0 ? '#38bdf8' : '#34d399';
    ctx.beginPath();
    ctx.arc(64, y, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(`${exp.role} • ${exp.company}`, 96, y + 6);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 15px monospace';
    ctx.fillText(`${exp.period}  |  ${exp.location}`, 96, y + 32);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '15px sans-serif';
    exp.responsibilities.slice(0, 3).forEach((line, li) => {
      const trimmed = line.length > 92 ? line.slice(0, 92) + '…' : line;
      ctx.fillText(`• ${trimmed}`, 96, y + 62 + li * 24);
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Education & Certifications Wall Plaque Texture
 */
export function createAboutPlaqueTexture(data: PortfolioData) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e1626';
  ctx.fillRect(0, 0, 768, 512);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 732, 476);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 15px monospace';
  ctx.fillText('ACADEMIC EXCELLENCE & CERTIFICATIONS', 42, 58);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('B.E. Computer Science & Engineering', 42, 98);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '17px sans-serif';
  ctx.fillText(data.education.institution, 42, 128);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(`${data.education.period}  •  CGPA: ${data.education.cgpa}`, 42, 158);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(42, 184);
  ctx.lineTo(726, 184);
  ctx.stroke();

  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('VERIFIED CERTIFICATIONS (2025)', 42, 216);

  data.certifications.forEach((cert, idx) => {
    const cy = 254 + idx * 54;
    ctx.fillStyle = '#17233a';
    ctx.fillRect(42, cy - 24, 684, 42);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(42, cy - 24, 5, 42);
    ctx.fillStyle = '#f1f5f9';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${cert.title} — ${cert.issuer}`, 60, cy + 2);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
