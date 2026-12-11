import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ALLOWED_STORES = [
  'Continente',
  'Pingo Doce',
  'Lidl',
  'Aldi',
  'Auchan',
] as const;

type StoreName = (typeof ALLOWED_STORES)[number];

interface ScannedPriceTagResponse {
  productName: string;
  brand: string;
  packageSize: string;
  priceEur: number;
  unitPrice: string;
  storeName: StoreName;
  isPromotion: boolean;
}

function normalizeStoreName(raw: unknown): StoreName {
  const value = typeof raw === 'string' ? raw.toLowerCase() : '';
  if (value.includes('pingo')) return 'Pingo Doce';
  if (value.includes('lidl')) return 'Lidl';
  if (value.includes('aldi')) return 'Aldi';
  if (value.includes('auchan') || value.includes('jumbo')) return 'Auchan';
  return 'Continente';
}

const aiClient = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/gemini/scan-price-tag', async (req: Request, res: Response) => {
    try {
      if (!aiClient || !process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            'GEMINI_API_KEY is not configured on the server. Add GEMINI_API_KEY in Settings > Secrets to use the AI Price Tag Scanner.',
        });
        return;
      }

      const { imageBase64, mimeType } = req.body as {
        imageBase64?: string;
        mimeType?: string;
      };

      if (
        !imageBase64 ||
        typeof imageBase64 !== 'string' ||
        imageBase64.length < 32
      ) {
        res.status(400).json({
          error: 'Please upload or capture a clear photo of a supermarket shelf price tag.',
        });
        return;
      }

      const safeMimeType =
        typeof mimeType === 'string' && mimeType.startsWith('image/')
          ? mimeType
          : 'image/jpeg';

      const cleanBase64 = imageBase64.includes(',')
        ? imageBase64.split(',')[1]
        : imageBase64;

      const response = await aiClient.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: safeMimeType,
                data: cleanBase64,
              },
            },
            {
              text:
                'Analyze this Portuguese supermarket shelf price tag or promotional label. ' +
                'Extract the product name, brand, package size (e.g., 1kg, 750ml, 12 un), ' +
                'shelf price in Euros as a number, unit price text (e.g., €1.39/kg or €1.19/L), ' +
                'store name (Continente, Pingo Doce, Lidl, Aldi, or Auchan), and whether it is a promotion/discount (isPromotion). ' +
                'If a brand or store is not explicitly printed, infer the closest Portuguese retail label or leave brand as Store Brand.',
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              productName: { type: Type.STRING },
              brand: { type: Type.STRING },
              packageSize: { type: Type.STRING },
              priceEur: { type: Type.NUMBER },
              unitPrice: { type: Type.STRING },
              storeName: {
                type: Type.STRING,
                enum: ['Continente', 'Pingo Doce', 'Lidl', 'Aldi', 'Auchan'],
              },
              isPromotion: { type: Type.BOOLEAN },
            },
            required: [
              'productName',
              'brand',
              'packageSize',
              'priceEur',
              'unitPrice',
              'storeName',
              'isPromotion',
            ],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'Gemini returned an empty response for this image. Please try another photo.',
        });
        return;
      }

      const parsed = JSON.parse(rawText) as Partial<ScannedPriceTagResponse>;
      const priceNum = Number(parsed.priceEur);

      if (Number.isNaN(priceNum) || priceNum <= 0 || priceNum > 500) {
        res.status(422).json({
          error: 'Could not detect a valid Euro price on the label. Please snap a closer photo.',
        });
        return;
      }

      const sanitized: ScannedPriceTagResponse = {
        productName: String(parsed.productName || 'Grocery Item').trim().slice(0, 100),
        brand: String(parsed.brand || 'Store Brand').trim().slice(0, 60),
        packageSize: String(parsed.packageSize || '1 un').trim().slice(0, 40),
        priceEur: Math.round(priceNum * 100) / 100,
        unitPrice: String(parsed.unitPrice || `€${priceNum.toFixed(2)}`).trim().slice(0, 40),
        storeName: normalizeStoreName(parsed.storeName),
        isPromotion: Boolean(parsed.isPromotion),
      };

      res.json(sanitized);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to analyze price tag image.';
      console.error('Gemini scan-price-tag error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    app.use(async (req: Request, res: Response, next) => {
      if (req.originalUrl.startsWith('/api')) {
        next();
        return;
      }
      try {
        const indexPath = path.resolve(__dirname, 'index.html');
        const template = fs.readFileSync(indexPath, 'utf-8');
        const html = await vite.transformIndexHtml(req.originalUrl, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
      } catch (err) {
        vite.ssrFixStacktrace(err as Error);
        next(err);
      }
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Saathi Portugal server listening on http://0.0.0.0:${port}`);
  });
}

void startServer();
