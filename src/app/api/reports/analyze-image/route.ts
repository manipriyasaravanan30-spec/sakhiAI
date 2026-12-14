import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyzeReportImage } from '@/lib/image-ai';

const AnalyzeImageSchema = z.object({
  title: z.string().default(''),
  description: z.string().default(''),
  category: z.string().min(1),
  imageUrls: z.array(z.string().min(1)).min(1, 'At least one uploaded image is required'),
  visualMetrics: z
    .object({
      width: z.number(),
      height: z.number(),
      aspectRatio: z.number(),
      avgLuminance: z.number(),
      luminanceStdDev: z.number(),
      darkPixelRatio: z.number(),
      brightPixelRatio: z.number(),
      whiteDominantRatio: z.number(),
      saturationAvg: z.number(),
      edgeDensity: z.number(),
      skinToneRatio: z.number(),
      greenRatio: z.number(),
      asphaltGrayRatio: z.number(),
      waterOrMudRatio: z.number(),
      fileName: z.string().optional(),
      fileSize: z.number().optional(),
    })
    .nullable()
    .optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = AnalyzeImageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: 'Invalid analysis payload', details: parsed.error.format() },
        { status: 400 }
      );
    }

    const result = await analyzeReportImage(parsed.data);
    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Image AI analyze error:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to analyze image' },
      { status: 500 }
    );
  }
}
