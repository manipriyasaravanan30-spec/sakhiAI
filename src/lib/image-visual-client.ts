"use client";

export interface ClientVisualMetrics {
  width: number;
  height: number;
  aspectRatio: number;
  avgLuminance: number;
  luminanceStdDev: number;
  darkPixelRatio: number;
  brightPixelRatio: number;
  whiteDominantRatio: number;
  saturationAvg: number;
  edgeDensity: number;
  skinToneRatio: number;
  greenRatio: number;
  asphaltGrayRatio: number;
  waterOrMudRatio: number;
  fileName?: string;
  fileSize?: number;
}

/**
 * Extracts lightweight visual characteristics from an uploaded image URL in the browser
 * so AI verification can inspect real brightness, texture, color ratios, and document traits.
 */
export async function extractVisualMetrics(
  imageUrl: string,
  fileMeta?: { name?: string; size?: number }
): Promise<ClientVisualMetrics | null> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return null;
  }

  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";

    img.onload = () => {
      try {
        const naturalWidth = img.naturalWidth || img.width;
        const naturalHeight = img.naturalHeight || img.height;
        const sampleW = 128;
        const sampleH = 128;

        const canvas = document.createElement("canvas");
        canvas.width = sampleW;
        canvas.height = sampleH;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }

        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const { data } = ctx.getImageData(0, 0, sampleW, sampleH);
        const total = sampleW * sampleH;

        let sumLum = 0;
        let sumLumSq = 0;
        let darkCount = 0;
        let brightCount = 0;
        let whiteCount = 0;
        let sumSat = 0;
        let skinCount = 0;
        let greenCount = 0;
        let asphaltCount = 0;
        let waterMudCount = 0;
        let edgeCount = 0;

        const lumGrid = new Float32Array(total);

        for (let i = 0; i < total; i++) {
          const idx = i * 4;
          const r = data[idx];
          const g = data[idx + 1];
          const b = data[idx + 2];

          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          lumGrid[i] = lum;
          sumLum += lum;
          sumLumSq += lum * lum;

          if (lum < 55) darkCount++;
          if (lum > 225) brightCount++;
          if (r > 234 && g > 234 && b > 234) whiteCount++;

          const maxC = Math.max(r, g, b);
          const minC = Math.min(r, g, b);
          const sat = maxC === 0 ? 0 : (maxC - minC) / maxC;
          sumSat += sat;

          // Approximate skin tone in RGB (useful for detecting indoor selfies vs street scenes)
          if (r > 95 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 15 && (maxC - minC) > 15) {
            skinCount++;
          }

          // Foliage / tree canopy green dominance
          if (g > r + 14 && g > b + 12 && g > 45) {
            greenCount++;
          }

          // Road asphalt / concrete / sidewalk neutral tones
          if (sat < 0.24 && lum >= 45 && lum <= 185) {
            asphaltCount++;
          }

          // Water puddle / muddy drainage colors
          if ((b > r + 10 && lum > 50 && lum < 210) || (r > 70 && g > 50 && b < 80 && Math.abs(r - g) < 35 && lum < 145)) {
            waterMudCount++;
          }
        }

        for (let y = 0; y < sampleH - 1; y++) {
          for (let x = 0; x < sampleW - 1; x++) {
            const p = y * sampleW + x;
            const dx = Math.abs(lumGrid[p] - lumGrid[p + 1]);
            const dy = Math.abs(lumGrid[p] - lumGrid[p + sampleW]);
            if (dx + dy > 26) edgeCount++;
          }
        }

        const avgLuminance = sumLum / total;
        const variance = Math.max(0, sumLumSq / total - avgLuminance * avgLuminance);
        const luminanceStdDev = Math.sqrt(variance);

        resolve({
          width: naturalWidth,
          height: naturalHeight,
          aspectRatio: Number((naturalWidth / Math.max(1, naturalHeight)).toFixed(2)),
          avgLuminance: Number(avgLuminance.toFixed(1)),
          luminanceStdDev: Number(luminanceStdDev.toFixed(1)),
          darkPixelRatio: Number((darkCount / total).toFixed(3)),
          brightPixelRatio: Number((brightCount / total).toFixed(3)),
          whiteDominantRatio: Number((whiteCount / total).toFixed(3)),
          saturationAvg: Number((sumSat / total).toFixed(3)),
          edgeDensity: Number((edgeCount / total).toFixed(3)),
          skinToneRatio: Number((skinCount / total).toFixed(3)),
          greenRatio: Number((greenCount / total).toFixed(3)),
          asphaltGrayRatio: Number((asphaltCount / total).toFixed(3)),
          waterOrMudRatio: Number((waterMudCount / total).toFixed(3)),
          fileName: fileMeta?.name,
          fileSize: fileMeta?.size,
        });
      } catch {
        resolve(null);
      }
    };

    img.onerror = () => resolve(null);
    img.src = imageUrl;
  });
}
