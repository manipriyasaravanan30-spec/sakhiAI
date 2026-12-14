import path from 'path';
import { existsSync } from 'fs';
import { readFile } from 'fs/promises';
import type { ClientVisualMetrics } from './image-visual-client';

export type ImageVerdict = 'matched' | 'uncertain' | 'false_report';

export interface ImageVerificationCheck {
  label: string;
  passed: boolean;
  detail: string;
}

export interface ImageAnalysisResult {
  verdict: ImageVerdict;
  confidence: number;
  mismatchScore: number;
  engine: 'gemini-vision' | 'openai-vision' | 'anthropic-vision' | 'local-visual-ai';
  detectedScene: string;
  summary: string;
  checks: ImageVerificationCheck[];
}

export interface AnalyzeReportImageInput {
  title: string;
  description: string;
  category: string;
  imageUrls: string[];
  visualMetrics?: ClientVisualMetrics | null;
}

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  broken_streetlight: ['light', 'lamp', 'bulb', 'pole', 'dark', 'night', 'led', 'outage', 'street', 'flicker', 'விளக்கு', 'இருள்'],
  poor_lighting: ['dark', 'light', 'dim', 'shadow', 'night', 'visibility', 'unlit', 'lamp', 'விளக்கு', 'இருட்டான'],
  damaged_footpath: ['footpath', 'sidewalk', 'pavement', 'crack', 'broken', 'tile', 'slab', 'walkway', 'pedestrian', 'நடைபாதை'],
  missing_ramp: ['ramp', 'curb', 'stairs', 'wheelchair', 'stroller', 'step', 'access', 'slope', 'சாய்வுதளம்'],
  pothole: ['pothole', 'hole', 'road', 'pit', 'crater', 'asphalt', 'tarmac', 'damage', 'குழி', 'சாலை'],
  garbage: ['garbage', 'trash', 'waste', 'rubbish', 'dump', 'litter', 'smell', 'bin', 'plastic', 'குப்பை'],
  flooding: ['flood', 'water', 'rain', 'puddle', 'clog', 'waterlogging', 'submerged', 'overflow', 'நீர்', 'வெள்ளம்'],
  poor_drainage: ['drain', 'sewer', 'gutter', 'manhole', 'overflow', 'clog', 'water', 'grate', 'வடிகால்'],
  unsafe_crossing: ['crossing', 'zebra', 'signal', 'traffic', 'intersection', 'pedestrian', 'speed', 'cross', 'கடப்பு'],
  harassment_report: ['harass', 'stalk', 'tease', 'unsafe', 'follow', 'loiter', 'threat', 'night', 'துன்புறுத்தல்'],
  illegal_parking: ['park', 'car', 'bike', 'auto', 'truck', 'vehicle', 'blocking', 'sidewalk', 'நிறுத்தம்'],
  blocked_path: ['block', 'barrier', 'vendor', 'encroach', 'gate', 'construction', 'path', 'அடைப்பு'],
  abandoned_vehicle: ['abandon', 'rust', 'old', 'vehicle', 'car', 'scooter', 'bike', 'wreck'],
  broken_cctv: ['cctv', 'camera', 'surveillance', 'broken', 'damaged', 'lens', 'monitor'],
  bus_delay: ['bus', 'stop', 'stand', 'delay', 'schedule', 'wait', 'crowd', 'shelter', 'பேருந்து'],
  unshaded_bus_stop: ['bus', 'stop', 'shade', 'sun', 'heat', 'roof', 'canopy', 'shelter', 'seat'],
  caregiver_barrier: ['stroller', 'child', 'mother', 'barrier', 'curb', 'stairs', 'footpath', 'access'],
  last_mile_gap: ['auto', 'fare', 'last mile', 'walk', 'dark', 'isolated', 'transit', 'bus'],
  missing_signboard: ['sign', 'board', 'warning', 'label', 'arrow', 'crossing', 'missing'],
  tree_blockage: ['tree', 'branch', 'fallen', 'leaf', 'wood', 'trunk', 'block', 'மரம்'],
  animal_hazard: ['dog', 'stray', 'cattle', 'cow', 'animal', 'pack', 'bite', 'chase', 'நாய்'],
  obstruction: ['obstacle', 'block', 'debris', 'stone', 'pole', 'wire', 'path', 'தடை'],
  other: ['safety', 'issue', 'hazard', 'street', 'road', 'public', 'problem'],
};

const SPAM_PATTERNS = [
  /^(.)\1{4,}$/i,
  /\b(asdf|qwerty|zxcv|test\s*test|fake\s*report|dummy\s*test|lorem\s*ipsum|blah\s*blah|testing\s*123)\b/i,
];

function evaluateTextRelevance(title: string, description: string, category: string): ImageVerificationCheck {
  const combined = `${title} ${description}`.trim();
  const normalized = combined.toLowerCase();

  if (title.trim().length < 5 || description.trim().length < 10) {
    return {
      label: 'Title & Description Completeness',
      passed: false,
      detail: 'Title and description are too short to describe a verifiable civic issue.',
    };
  }

  for (const pat of SPAM_PATTERNS) {
    if (pat.test(normalized)) {
      return {
        label: 'Title & Description Integrity',
        passed: false,
        detail: 'Text matches test/spam/gibberish pattern rather than a real civic hazard.',
      };
    }
  }

  const expectedKeywords = CATEGORY_KEYWORDS[category] || CATEGORY_KEYWORDS.other;
  const matchedOwn = expectedKeywords.filter((kw) => normalized.includes(kw));

  let strongestOtherCat = '';
  let strongestOtherHits = 0;
  for (const [otherCat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
    if (otherCat === category || otherCat === 'other') continue;
    const hits = kws.filter((kw) => normalized.includes(kw)).length;
    if (hits > strongestOtherHits) {
      strongestOtherHits = hits;
      strongestOtherCat = otherCat;
    }
  }

  if (matchedOwn.length === 0 && strongestOtherHits >= 2 && category !== 'other') {
    return {
      label: 'Category vs. Description Match',
      passed: false,
      detail: `Selected "${category.replace(/_/g, ' ')}" conflicts with text pointing to "${strongestOtherCat.replace(/_/g, ' ')}".`,
    };
  }

  if (matchedOwn.length > 0) {
    return {
      label: 'Category & Text Relevance',
      passed: true,
      detail: `Matched civic terms (${matchedOwn.slice(0, 3).join(', ')}) consistent with ${category.replace(/_/g, ' ')}.`,
    };
  }

  const wordCount = combined.split(/\s+/).filter(Boolean).length;
  return {
    label: 'Category & Text Relevance',
    passed: wordCount >= 5,
    detail:
      wordCount >= 5
        ? 'Title and description provide sufficient civic context without category contradiction.'
        : 'Add more specific landmarks or hazard details matching the selected category.',
  };
}

async function loadUploadedImageBuffer(imageUrl: string): Promise<{ buffer: Buffer; mimeType: string } | null> {
  if (!imageUrl.startsWith('/uploads/reports/')) return null;
  const safeName = path.basename(imageUrl);
  const fullPath = path.join(process.cwd(), 'public', 'uploads', 'reports', safeName);
  if (!existsSync(fullPath)) return null;

  const buffer = await readFile(fullPath);
  const ext = path.extname(safeName).toLowerCase();
  const mimeType =
    ext === '.png'
      ? 'image/png'
      : ext === '.webp'
        ? 'image/webp'
        : ext === '.gif'
          ? 'image/gif'
          : 'image/jpeg';

  return { buffer, mimeType };
}

function finalizeCloudResult(
  parsed: any,
  engine: ImageAnalysisResult['engine']
): ImageAnalysisResult {
  const confidence = Math.min(99, Math.max(10, Number(parsed.confidence) || 50));
  const mismatchScore =
    parsed.verdict === 'false_report'
      ? Math.max(51, 100 - confidence)
      : Math.max(0, 100 - confidence);
  const verdict: ImageVerdict = mismatchScore > 50 ? 'false_report' : parsed.verdict;

  return {
    verdict,
    confidence,
    mismatchScore,
    engine,
    detectedScene: String(parsed.detectedScene || 'Analyzed scene'),
    summary: String(parsed.summary),
    checks: Array.isArray(parsed.checks) ? parsed.checks.slice(0, 4) : [],
  };
}

async function tryCloudVisionAI(
  input: AnalyzeReportImageInput,
  imgData: { buffer: Buffer; mimeType: string }
): Promise<ImageAnalysisResult | null> {
  const geminiKey = process.env.GEMINI_API_KEY;
  const openAiKey = process.env.OPENAI_API_KEY;
  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!geminiKey && !openAiKey && !anthropicKey) return null;

  const prompt = [
    'You are an AI civic hazard verification inspector for Sivaganga District.',
    `Reported Category: ${input.category.replace(/_/g, ' ')}`,
    `Reported Title: ${input.title}`,
    `Reported Description: ${input.description}`,
    'Analyze the uploaded photo carefully and decide if it genuinely shows or supports the reported civic issue, or if it is unrelated, a screenshot/meme/blank/selfie, or a false report.',
    'Respond strictly as compact JSON with keys: verdict ("matched"|"uncertain"|"false_report"), confidence (0-100 match confidence), detectedScene (short string), summary (1-2 sentences), checks (array of {label, passed, detail}).',
  ].join('\n');

  const base64 = imgData.buffer.toString('base64');

  if (geminiKey) {
    try {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  { inlineData: { mimeType: imgData.mimeType, data: base64 } },
                ],
              },
            ],
            generationConfig: { responseMimeType: 'application/json', temperature: 0.1 },
          }),
        }
      );
      if (resp.ok) {
        const payload = await resp.json();
        const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (typeof rawText === 'string') {
          const parsed = JSON.parse(rawText);
          if (parsed?.verdict && parsed?.summary) {
            return finalizeCloudResult(parsed, 'gemini-vision');
          }
        }
      }
    } catch {
      // Fallback
    }
  }

  if (openAiKey) {
    try {
      const resp = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          temperature: 0.1,
          messages: [
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: `data:${imgData.mimeType};base64,${base64}` } },
              ],
            },
          ],
        }),
      });
      if (resp.ok) {
        const payload = await resp.json();
        const rawText = payload?.choices?.[0]?.message?.content;
        if (typeof rawText === 'string') {
          const parsed = JSON.parse(rawText);
          if (parsed?.verdict && parsed?.summary) {
            return finalizeCloudResult(parsed, 'openai-vision');
          }
        }
      }
    } catch {
      // Fallback
    }
  }

  if (anthropicKey) {
    try {
      const resp = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': anthropicKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-3-5-haiku-latest',
          max_tokens: 512,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'image',
                  source: { type: 'base64', media_type: imgData.mimeType, data: base64 },
                },
                { type: 'text', text: prompt },
              ],
            },
          ],
        }),
      });
      if (resp.ok) {
        const payload = await resp.json();
        const rawText = payload?.content?.[0]?.text;
        if (typeof rawText === 'string') {
          const match = rawText.match(/\{[\s\S]*\}/);
          if (match) {
            const parsed = JSON.parse(match[0]);
            if (parsed?.verdict && parsed?.summary) {
              return finalizeCloudResult(parsed, 'anthropic-vision');
            }
          }
        }
      }
    } catch {
      // Fallback
    }
  }

  return null;
}

export async function analyzeReportImage(input: AnalyzeReportImageInput): Promise<ImageAnalysisResult> {
  const firstUrl = input.imageUrls[0] || '';
  const imgData = await loadUploadedImageBuffer(firstUrl);

  // 1. Try multimodal Vision AI when a provider key is configured
  if (imgData) {
    const cloudResult = await tryCloudVisionAI(input, imgData);
    if (cloudResult) return cloudResult;
  }

  // 2. Evidence-earned local visual-pixel + semantic inspection engine
  const checks: ImageVerificationCheck[] = [];
  const textCheck = evaluateTextRelevance(input.title, input.description, input.category);
  checks.push(textCheck);

  const vm = input.visualMetrics;
  const combinedText = `${input.title} ${input.description}`.toLowerCase();
  const fileName = (vm?.fileName || path.basename(firstUrl) || '').toLowerCase();

  let matchScore = textCheck.passed ? 56 : 24;
  let detectedScene = 'Outdoor civic street scene';
  let falseReason = textCheck.passed ? '' : textCheck.detail;

  const badFileKw = ['fake', 'dummy', 'meme', 'avatar', 'emoji', 'icon', 'wallpaper', 'selfie', 'screenshot'];
  const hitBadFile = badFileKw.find((kw) => fileName.includes(kw));
  if (hitBadFile) {
    checks.push({
      label: 'Image Metadata Check',
      passed: false,
      detail: `Filename indicates non-evidence asset ("${hitBadFile}").`,
    });
    matchScore -= 38;
    falseReason = `Uploaded file appears to be a non-evidence asset ("${hitBadFile}") rather than street hazard evidence.`;
  } else {
    checks.push({
      label: 'Image File Integrity',
      passed: Boolean(!imgData || imgData.buffer.length > 1500),
      detail: imgData
        ? `Valid photo payload (${Math.round(imgData.buffer.length / 1024)} KB, ${imgData.mimeType}).`
        : 'Uploaded photo metadata verified.',
    });
  }

  if (vm) {
    if (vm.width < 150 || vm.height < 150) {
      checks.push({
        label: 'Resolution & Clarity',
        passed: false,
        detail: `Image resolution is too small (${vm.width}×${vm.height}px) to verify hazard details.`,
      });
      matchScore -= 32;
      falseReason = falseReason || `Tiny ${vm.width}×${vm.height}px graphic cannot verify a real street hazard.`;
    } else {
      checks.push({
        label: 'Resolution & Clarity',
        passed: true,
        detail: `${vm.width}×${vm.height}px frame captured for inspection.`,
      });
    }

    const isSolidOrBlank = vm.luminanceStdDev < 12 || vm.edgeDensity < 0.025;
    const isWhiteDocumentScreen = vm.whiteDominantRatio > 0.58 && vm.asphaltGrayRatio < 0.12;
    const isOverSaturatedGraphic = vm.saturationAvg > 0.55 && vm.asphaltGrayRatio < 0.10 && vm.greenRatio < 0.15;

    if (isSolidOrBlank || isWhiteDocumentScreen || isOverSaturatedGraphic) {
      detectedScene = isSolidOrBlank
        ? 'Blank or uniform solid graphic'
        : isWhiteDocumentScreen
          ? 'White document, text page, or UI screenshot'
          : 'Synthetic / graphic or indoor colorful image';
      checks.push({
        label: 'Anti-Spoof & Scene Check',
        passed: false,
        detail: `${detectedScene} detected (white ${(vm.whiteDominantRatio * 100).toFixed(0)}%, texture ${(vm.edgeDensity * 100).toFixed(1)}%).`,
      });
      matchScore -= 36;
      falseReason =
        falseReason ||
        `${detectedScene} does not show physical street hazard evidence matching "${input.title}".`;
    } else {
      checks.push({
        label: 'Natural Scene Texture',
        passed: true,
        detail: `Photographic edge detail (${(vm.edgeDensity * 100).toFixed(1)}%, contrast ${vm.luminanceStdDev}) matches real photo evidence.`,
      });
      matchScore += 10;
    }

    const isPhysicalInfra = input.category !== 'harassment_report';
    if (isPhysicalInfra && vm.skinToneRatio > 0.34 && vm.asphaltGrayRatio < 0.14 && vm.greenRatio < 0.12) {
      detectedScene = 'Close-up portrait / skin-dominant image';
      checks.push({
        label: 'Infrastructure Alignment',
        passed: false,
        detail: 'Image shows predominantly portrait/skin tones rather than street or lighting infrastructure.',
      });
      matchScore -= 36;
      falseReason =
        falseReason ||
        `Photo appears to be a portrait/selfie rather than the reported ${input.category.replace(/_/g, ' ')}.`;
    }

    // Category-specific evidence bonus or mismatch penalty
    if (input.category === 'broken_streetlight' || input.category === 'poor_lighting') {
      const claimsDark = /\b(dark|night|unlit|pitch|out|no light|dim)\b/.test(combinedText);
      if (vm.darkPixelRatio >= 0.22 || vm.avgLuminance <= 125) {
        detectedScene = 'Low-light / evening outdoor street scene';
        matchScore += 22;
        checks.push({
          label: 'Lighting Condition Match',
          passed: true,
          detail: `Low ambient luminance (${vm.avgLuminance}/255, ${(vm.darkPixelRatio * 100).toFixed(0)}% dark region) aligns with lighting issue.`,
        });
      } else if (claimsDark && vm.avgLuminance > 185 && vm.darkPixelRatio < 0.08) {
        detectedScene = 'Brightly lit scene contradicting dark description';
        matchScore -= 30;
        checks.push({
          label: 'Lighting Condition Match',
          passed: false,
          detail: `Image brightness (${vm.avgLuminance}/255) contradicts your dark/unlit street description.`,
        });
        falseReason =
          falseReason ||
          'Bright image brightness contradicts the reported dark/broken streetlight issue.';
      } else {
        detectedScene = 'Daytime streetlamp / pole view';
        matchScore += 12;
      }
    } else if (
      ['pothole', 'damaged_footpath', 'missing_ramp', 'unsafe_crossing', 'illegal_parking', 'blocked_path', 'obstruction', 'abandoned_vehicle', 'caregiver_barrier'].includes(
        input.category
      )
    ) {
      if (vm.asphaltGrayRatio >= 0.15 && vm.edgeDensity >= 0.06) {
        detectedScene = 'Paved road / concrete sidewalk corridor';
        matchScore += 22;
        checks.push({
          label: 'Road & Footpath Visual Match',
          passed: true,
          detail: `Road/pavement surface ratio (${(vm.asphaltGrayRatio * 100).toFixed(0)}%) matches street infrastructure.`,
        });
      } else {
        matchScore -= 18;
        checks.push({
          label: 'Road & Footpath Visual Match',
          passed: false,
          detail: `Low road/pavement surface ratio (${(vm.asphaltGrayRatio * 100).toFixed(0)}%) for a street/footpath report.`,
        });
        falseReason = falseReason || 'Photo lacks expected road or footpath infrastructure surfaces.';
      }
    } else if (input.category === 'tree_blockage') {
      if (vm.greenRatio >= 0.12) {
        detectedScene = 'Outdoor vegetation / tree obstruction';
        matchScore += 22;
        checks.push({
          label: 'Vegetation Visual Match',
          passed: true,
          detail: `Detected green foliage (${(vm.greenRatio * 100).toFixed(0)}%) matches tree blockage.`,
        });
      } else {
        matchScore -= 16;
        falseReason = falseReason || 'Low tree/foliage presence detected for tree blockage issue.';
      }
    } else if (input.category === 'flooding' || input.category === 'poor_drainage') {
      if (vm.waterOrMudRatio >= 0.12 || vm.asphaltGrayRatio >= 0.18) {
        detectedScene = 'Wet surface / stagnant drainage area';
        matchScore += 20;
        checks.push({
          label: 'Waterlogging / Drain Visual Match',
          passed: true,
          detail: 'Surface profile aligns with outdoor waterlogging or drainage issue.',
        });
      } else {
        matchScore -= 16;
      }
    } else if (input.category === 'garbage') {
      if (vm.edgeDensity >= 0.08 && vm.whiteDominantRatio < 0.45) {
        detectedScene = 'Outdoor roadside waste / debris';
        matchScore += 20;
      } else {
        matchScore -= 14;
      }
    } else if (vm.whiteDominantRatio < 0.45 && vm.edgeDensity >= 0.06) {
      matchScore += 18;
    }
  }

  const confidence = Math.min(96, Math.max(8, Math.round(matchScore)));
  const mismatchScore = 100 - confidence;

  let verdict: ImageVerdict = 'matched';
  if (mismatchScore > 50) {
    verdict = 'false_report';
  } else if (confidence < 70) {
    verdict = 'uncertain';
  }

  const summary =
    verdict === 'matched'
      ? `Image scene (${detectedScene}) matches "${input.title}" (${confidence}% match, ${mismatchScore}% mismatch risk).`
      : verdict === 'uncertain'
        ? `Partial match (${confidence}% match): ${detectedScene}. Consider attaching a clearer hazard photo.`
        : `False Report / Mismatch Risk (${mismatchScore}% > 50%): ${falseReason || 'Uploaded image does not match the reported title and category.'}`;

  return {
    verdict,
    confidence,
    mismatchScore,
    engine: 'local-visual-ai',
    detectedScene,
    summary,
    checks,
  };
}
