import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

interface RateCardInput {
  id: string;
  description: string;
  unit: string;
  rate: number;
}

interface ProjectInfoInput {
  projectName?: string;
  clientName?: string;
  siteLocation?: string;
  contractorName?: string;
  billNumber?: string;
  billDate?: string;
  gstRate?: number;
  retentionPercent?: number;
}

interface ImageInput {
  mimeType: string;
  base64Data: string;
}

interface AnalyzeRequestBody {
  blueprintImage?: ImageInput;
  sitePhotoImage?: ImageInput;
  projectInfo?: ProjectInfoInput;
  rateCard?: RateCardInput[];
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  return trimmed.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
}

function validateImageInput(img: unknown, label: string): { mimeType: string; base64Data: string } {
  if (!img || typeof img !== 'object') {
    throw new Error(`${label} is required. Please upload both the floor plan and site progress photo.`);
  }
  const candidate = img as Partial<ImageInput>;
  if (!candidate.base64Data || typeof candidate.base64Data !== 'string') {
    throw new Error(`${label} image data is missing or invalid.`);
  }
  const allowedMimes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const mimeType = typeof candidate.mimeType === 'string' && allowedMimes.includes(candidate.mimeType)
    ? candidate.mimeType
    : 'image/jpeg';

  // Rough size guard (~15MB base64 ≈ 11MB raw image)
  if (candidate.base64Data.length > 20_000_000) {
    throw new Error(`${label} exceeds the 15 MB image size limit. Please upload a smaller image.`);
  }

  return {
    mimeType,
    base64Data: candidate.base64Data,
  };
}

function isTransientError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  const lower = message.toLowerCase();
  return (
    message.includes('503') ||
    message.includes('500') ||
    message.includes('502') ||
    message.includes('504') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('fetch failed') ||
    lower.includes('econnreset')
  );
}

function extractCleanErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err || 'Unexpected analysis error.');
  const trimmed = raw.trim();
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    try {
      const parsed = JSON.parse(trimmed) as { error?: { message?: string } };
      if (parsed?.error?.message) {
        return parsed.error.message;
      }
    } catch {
      // Keep raw message if not JSON
    }
  }
  return trimmed;
}

async function generateWithRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      if (!isTransientError(err) || attempt === maxRetries) {
        throw err;
      }
      const delayMs = 1000 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
  throw lastError;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured on the server. Please add it in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const measurementResponseSchema = {
  type: Type.OBJECT,
  properties: {
    blueprintSummary: {
      type: Type.OBJECT,
      properties: {
        totalSiteAreaSqFt: {
          type: Type.NUMBER,
          description: 'Total built-up or carpet floor area estimated from Image 1 in sq.ft.',
        },
        totalSiteAreaSqM: {
          type: Type.NUMBER,
          description: 'Total built-up or carpet floor area in sq.m (sq.ft * 0.092903).',
        },
        detectedRooms: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of rooms and labeled dimensions extracted from the floor plan.',
        },
        scaleAndDimensionsNote: {
          type: Type.STRING,
          description: 'Concise engineering note on detected wall lengths, floor height assumptions (e.g. 10 ft slab-to-slab), and drawing scale.',
        },
      },
      required: ['totalSiteAreaSqFt', 'totalSiteAreaSqM', 'detectedRooms', 'scaleAndDimensionsNote'],
    },
    items: {
      type: Type.ARRAY,
      description: 'Measured quantities matching every work item in the provided Rate Card in exact order.',
      items: {
        type: Type.OBJECT,
        properties: {
          itemNo: { type: Type.INTEGER },
          description: { type: Type.STRING },
          unit: { type: Type.STRING },
          plannedQty: {
            type: Type.NUMBER,
            description: 'Total planned BOQ quantity derived from the floor plan dimensions in the requested unit.',
          },
          completedQty: {
            type: Type.NUMBER,
            description: 'Measured completed quantity visible on site in Image 2, in the requested unit.',
          },
          progressPercent: {
            type: Type.NUMBER,
            description: 'Visual completion percentage between 0 and 100.',
          },
          zoneReference: {
            type: Type.STRING,
            description: 'Specific rooms/walls/zones referenced (e.g. Living Room & Passage Walls).',
          },
          verificationNote: {
            type: Type.STRING,
            description: 'Short factual civil engineering basis for the measured completion.',
          },
        },
        required: [
          'itemNo',
          'description',
          'unit',
          'plannedQty',
          'completedQty',
          'progressPercent',
          'zoneReference',
          'verificationNote',
        ],
      },
    },
    inspectionNotes: {
      type: Type.OBJECT,
      properties: {
        completedZones: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Bullet points describing work zones clearly observed as completed in Image 2.',
        },
        pendingZones: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Bullet points describing incomplete, unstarted, or pending work zones.',
        },
        siteObservations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'Practical civil engineering observations (material staging, curing, scaffolding, quality checks, measurement caveats).',
        },
      },
      required: ['completedZones', 'pendingZones', 'siteObservations'],
    },
  },
  required: ['blueprintSummary', 'items', 'inspectionNotes'],
};

async function startServer() {
  const app = express();

  app.use(express.json({ limit: '35mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const body = req.body as AnalyzeRequestBody;

      const blueprint = validateImageInput(body.blueprintImage, 'Image 1 (Approved Floor Plan)');
      const sitePhoto = validateImageInput(body.sitePhotoImage, 'Image 2 (On-Site Progress Photo)');

      const rateCard = Array.isArray(body.rateCard)
        ? body.rateCard
            .filter(
              (item) =>
                item &&
                typeof item.description === 'string' &&
                item.description.trim().length > 0 &&
                Number.isFinite(Number(item.rate))
            )
            .map((item, index) => ({
              itemNo: index + 1,
              description: item.description.trim(),
              unit: String(item.unit || 'sq.ft').trim(),
              rate: Math.max(0, Number(item.rate) || 0),
            }))
        : [];

      if (rateCard.length === 0) {
        res.status(400).json({
          error: 'Rate Card must include at least one valid work item with description and rate.',
        });
        return;
      }

      const projectInfo: Required<ProjectInfoInput> = {
        projectName: String(body.projectInfo?.projectName || 'Untitled Civil Project').trim(),
        clientName: String(body.projectInfo?.clientName || 'Client').trim(),
        siteLocation: String(body.projectInfo?.siteLocation || 'India').trim(),
        contractorName: String(body.projectInfo?.contractorName || 'Site Contractor').trim(),
        billNumber: String(body.projectInfo?.billNumber || 'RA-BILL/01').trim(),
        billDate: String(body.projectInfo?.billDate || new Date().toISOString().slice(0, 10)).trim(),
        gstRate: Math.max(0, Math.min(28, Number(body.projectInfo?.gstRate ?? 18))),
        retentionPercent: Math.max(0, Math.min(25, Number(body.projectInfo?.retentionPercent ?? 5))),
      };

      const ai = getAiClient();

      const systemInstruction = `You are a Senior Chartered Civil Quantity Surveyor (QS) and Indian Construction Billing Specialist (IS 1200 measurement standards).
Your task is to inspect TWO uploaded images:
- IMAGE 1: Approved Floor Plan / Blueprint / CAD Drawing showing room layouts, dimensions, and wall lengths.
- IMAGE 2: Actual On-Site Construction Progress Photo or Marked Plan showing completed and ongoing work.

Follow these strict civil engineering measurement rules:
1. Read all visible room labels, wall lengths, and dimensions from Image 1. Compute realistic planned quantities for each Rate Card work item using standard residential/commercial floor height (10 ft / 3.05 m) and standard door/window deductions (approx. 15%) when wall height is not explicitly stated.
2. Carefully compare Image 2 against Image 1 to identify which structural/finishing trades are completed, partially in progress, or not yet started (e.g., if vitrified tile boxes are stacked on bare concrete, flooring completion is 0% or very low; if RCC ceiling slab & columns are cast and deshuttered, RCC completion is high; if raw brickwork is up and plaster is partially applied, reflect realistic percentages).
3. You MUST return one item in "items" for EVERY work item in the provided Rate Card, preserving exact itemNo, description, and unit.
4. Ensure completedQty <= plannedQty and progressPercent accurately matches (completedQty / plannedQty) * 100.
5. Keep inspectionNotes concise, practical, and directly grounded in visual evidence from both images.
6. Return ONLY valid JSON adhering strictly to the response schema.`;

      const rateCardText = rateCard
        .map((r) => `${r.itemNo}. ${r.description} | Unit: ${r.unit} | Rate: INR ${r.rate}/${r.unit}`)
        .join('\n');

      const promptText = `Project: ${projectInfo.projectName}
Client: ${projectInfo.clientName}
Location: ${projectInfo.siteLocation}

Analyze Image 1 (Floor Plan / Blueprint) and Image 2 (On-Site Progress Photo) and prepare the Quantity Measurement Sheet for the following BOQ Rate Card items:

${rateCardText}

Provide exact numeric planned quantities, visually verified completed quantities, progress percentages, room/zone references, and structured site inspection notes.`;

      const multimodalContents = {
        parts: [
          { text: 'IMAGE 1 — APPROVED FLOOR PLAN / BLUEPRINT:' },
          {
            inlineData: {
              mimeType: blueprint.mimeType,
              data: blueprint.base64Data,
            },
          },
          { text: 'IMAGE 2 — ACTUAL ON-SITE WORK PROGRESS PHOTO / MARKED PLAN:' },
          {
            inlineData: {
              mimeType: sitePhoto.mimeType,
              data: sitePhoto.base64Data,
            },
          },
          { text: promptText },
        ],
      };

      const callModel = (model: string, useLowThinking: boolean) =>
        ai.models.generateContent({
          model,
          contents: multimodalContents,
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: measurementResponseSchema,
            ...(useLowThinking ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } } : {}),
          },
        });

      let response;
      try {
        response = await generateWithRetry(() => callModel('gemini-4-hydrogen', true), 1);
      } catch (primaryErr: unknown) {
        if (!isTransientError(primaryErr)) {
          throw primaryErr;
        }
        console.warn(
          '[SiteMeasure] gemini-4-hydrogen temporarily unavailable, falling back to gemini-3.1-flash-lite'
        );
        response = await generateWithRetry(() => callModel('gemini-3.1-flash-lite', false), 2);
      }

      const rawText = response.text;
      if (!rawText) {
        throw new Error('Gemini returned an empty response. Please try again with clearer images.');
      }

      const cleanedJson = stripMarkdownFences(rawText);
      let parsed: {
        blueprintSummary?: {
          totalSiteAreaSqFt?: number;
          totalSiteAreaSqM?: number;
          detectedRooms?: string[];
          scaleAndDimensionsNote?: string;
        };
        items?: Array<{
          itemNo?: number;
          description?: string;
          unit?: string;
          plannedQty?: number;
          completedQty?: number;
          progressPercent?: number;
          zoneReference?: string;
          verificationNote?: string;
        }>;
        inspectionNotes?: {
          completedZones?: string[];
          pendingZones?: string[];
          siteObservations?: string[];
        };
      };

      try {
        parsed = JSON.parse(cleanedJson);
      } catch {
        throw new Error(
          'Unable to parse structured measurement JSON from AI output. Please retry the analysis.'
        );
      }

      const aiItems = Array.isArray(parsed.items) ? parsed.items : [];

      // Reconcile strictly against user's Rate Card & compute exact INR math server-side
      const measuredItems = rateCard.map((rc, idx) => {
        const match =
          aiItems.find((aiItem) => aiItem.itemNo === rc.itemNo) || aiItems[idx] || {};

        const plannedQty = Math.max(0, Number(match.plannedQty) || 0);
        let completedQty = Math.max(0, Number(match.completedQty) || 0);
        if (plannedQty > 0 && completedQty > plannedQty) {
          completedQty = plannedQty;
        }
        const remainingQty = Math.max(0, Number((plannedQty - completedQty).toFixed(2)));
        const progressPercent =
          plannedQty > 0
            ? Number(Math.min(100, (completedQty / plannedQty) * 100).toFixed(1))
            : Math.max(0, Math.min(100, Number(match.progressPercent) || 0));

        const totalAmount = Number((completedQty * rc.rate).toFixed(2));
        const plannedAmount = Number((plannedQty * rc.rate).toFixed(2));
        const pendingAmount = Math.max(0, Number((plannedAmount - totalAmount).toFixed(2)));

        return {
          itemNo: rc.itemNo,
          description: rc.description,
          unit: rc.unit,
          plannedQty: Number(plannedQty.toFixed(2)),
          completedQty: Number(completedQty.toFixed(2)),
          remainingQty,
          rate: Number(rc.rate.toFixed(2)),
          progressPercent,
          totalAmount,
          pendingAmount,
          zoneReference: String(match.zoneReference || 'Full Floor Layout'),
          verificationNote: String(
            match.verificationNote || 'Estimated from blueprint dimensions and site progress imagery.'
          ),
        };
      });

      const totalPlannedBudget = Number(
        measuredItems.reduce((sum, i) => sum + i.plannedQty * i.rate, 0).toFixed(2)
      );
      const totalBillAmount = Number(
        measuredItems.reduce((sum, i) => sum + i.totalAmount, 0).toFixed(2)
      );
      const pendingWorkAmount = Math.max(
        0,
        Number((totalPlannedBudget - totalBillAmount).toFixed(2))
      );
      const overallProgressPercent =
        totalPlannedBudget > 0
          ? Number(Math.min(100, (totalBillAmount / totalPlannedBudget) * 100).toFixed(1))
          : 0;

      const retentionAmount = Number(
        ((totalBillAmount * projectInfo.retentionPercent) / 100).toFixed(2)
      );
      const taxableAmount = Number(Math.max(0, totalBillAmount - retentionAmount).toFixed(2));
      const totalGstAmount = Number(((taxableAmount * projectInfo.gstRate) / 100).toFixed(2));
      const cgstAmount = Number((totalGstAmount / 2).toFixed(2));
      const sgstAmount = Number((totalGstAmount / 2).toFixed(2));
      const netPayableAmount = Number((taxableAmount + totalGstAmount).toFixed(2));

      const rawSqFt = Math.max(0, Number(parsed.blueprintSummary?.totalSiteAreaSqFt) || 0);
      const rawSqM =
        Number(parsed.blueprintSummary?.totalSiteAreaSqM) > 0
          ? Number(parsed.blueprintSummary?.totalSiteAreaSqM)
          : Number((rawSqFt * 0.092903).toFixed(2));

      const report = {
        id: `bill-${Date.now()}`,
        generatedAt: new Date().toISOString(),
        projectInfo,
        blueprintSummary: {
          totalSiteAreaSqFt: Number(rawSqFt.toFixed(2)),
          totalSiteAreaSqM: Number(rawSqM.toFixed(2)),
          detectedRooms: Array.isArray(parsed.blueprintSummary?.detectedRooms)
            ? parsed.blueprintSummary.detectedRooms.map(String)
            : [],
          scaleAndDimensionsNote: String(
            parsed.blueprintSummary?.scaleAndDimensionsNote ||
              'Quantities derived from architectural drawing dimensions.'
          ),
        },
        overallProgressPercent,
        totalPlannedBudget,
        totalBillAmount,
        pendingWorkAmount,
        retentionAmount,
        taxableAmount,
        cgstAmount,
        sgstAmount,
        totalGstAmount,
        netPayableAmount,
        items: measuredItems,
        inspectionNotes: {
          completedZones: Array.isArray(parsed.inspectionNotes?.completedZones)
            ? parsed.inspectionNotes.completedZones.map(String)
            : [],
          pendingZones: Array.isArray(parsed.inspectionNotes?.pendingZones)
            ? parsed.inspectionNotes.pendingZones.map(String)
            : [],
          siteObservations: Array.isArray(parsed.inspectionNotes?.siteObservations)
            ? parsed.inspectionNotes.siteObservations.map(String)
            : [],
        },
      };

      res.json({ report });
    } catch (err: unknown) {
      console.error('[SiteMeasure] /api/analyze error:', err);
      const rawMessage = err instanceof Error ? err.message : 'Unexpected analysis error.';
      const cleanMessage = extractCleanErrorMessage(err);
      let status = 500;
      let friendlyMessage = cleanMessage;

      if (rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('PERMISSION_DENIED')) {
        status = 403;
        friendlyMessage =
          'Gemini API key permission error. Please verify your API key in Settings > Secrets.';
      } else if (rawMessage.includes('RESOURCE_EXHAUSTED') || rawMessage.includes('429')) {
        status = 429;
        friendlyMessage =
          'Gemini API rate limit reached. Please wait a moment and try again, or verify your billing quota in Settings > Secrets.';
      } else if (isTransientError(err)) {
        status = 503;
        friendlyMessage =
          'AI measurement service is experiencing temporary high demand. Please click Retry in a few seconds.';
      } else if (rawMessage.includes('exceeds') || rawMessage.includes('required')) {
        status = 400;
      }

      res.status(status).json({ error: friendlyMessage });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SiteMeasure server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SiteMeasure server:', err);
  process.exit(1);
});
