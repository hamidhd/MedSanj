import 'dotenv/config';
import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * نرمال‌سازی BASE_PATH:
 * - برای ریشه: '' (بدون اسلش انتهایی برای تعریف روت‌ها)
 * - برای زیرمسیر مثل 'medsanj' یا '/medsanj/' -> '/medsanj'
 */
function normalizeBasePath(raw?: string): string {
  const trimmed = (raw ?? '/medsanj').trim();
  if (!trimmed || trimmed === '/') {
    return '';
  }
  return `/${trimmed.replace(/^\/+|\/+$/g, '')}`;
}

const PORT = Number(process.env.PORT) || 3009;
const HOST = process.env.HOST || '0.0.0.0';
const BASE_PATH = normalizeBasePath(process.env.BASE_PATH);
const DIST_DIR = path.resolve(__dirname, 'dist');
const INDEX_HTML = path.join(DIST_DIR, 'index.html');

const app = express();

// اعتماد به هدرهای Reverse Proxy (مانند IIS / ARR / Nginx)
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json());

// مسیر سلامت‌سنجی برای مانیتورینگ PM2 و IIS
const healthPath = `${BASE_PATH}/api/health`;
app.get(healthPath, (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', app: 'medsanj' });
});

// هدایت درخواست بدون اسلش انتهایی (مثلاً /medsanj -> /medsanj/) برای لود صحیح assetها
if (BASE_PATH) {
  app.get(BASE_PATH, (req: Request, res: Response, next) => {
    if (req.originalUrl.split('?')[0] === BASE_PATH) {
      const query = req.originalUrl.includes('?')
        ? req.originalUrl.slice(req.originalUrl.indexOf('?'))
        : '';
      return res.redirect(301, `${BASE_PATH}/${query}`);
    }
    return next();
  });
}

// سرو فایل‌های استاتیک پوشه dist در زیرمسیر BASE_PATH
if (fs.existsSync(DIST_DIR)) {
  const staticMount = BASE_PATH || '/';
  app.use(
    staticMount,
    express.static(DIST_DIR, {
      index: false,
      maxAge: '1y',
      immutable: true,
      setHeaders: (res, filePath) => {
        // فایل index.html نباید کش طولانی‌مدت شود تا نسخه‌های جدید فوراً دیده شوند
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      },
    })
  );

  // مدیریت روت‌های کلاینت‌ساید (SPA Fallback برای React Router و تمام زیرمسیرها)
  const sendIndex = (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.sendFile(INDEX_HTML);
  };

  const fallbackPattern = BASE_PATH ? `${BASE_PATH}/*` : '*';
  app.get(fallbackPattern, (req: Request, res: Response) => {
    // جلوگیری از برگرداندن index.html برای مسیرهای ناموجود API
    if (req.path === `${BASE_PATH}/api` || req.path.startsWith(`${BASE_PATH}/api/`)) {
      return res.status(404).json({ error: 'Not Found' });
    }
    return sendIndex(req, res);
  });

  if (!BASE_PATH) {
    app.get('/', sendIndex);
  }
} else {
  app.get(BASE_PATH ? `${BASE_PATH}*` : '*', (_req: Request, res: Response) => {
    res.status(503).send('Build output (dist/) not found. Please run "npm run build" first.');
  });
}

app.listen(PORT, HOST, () => {
  const urlBase = BASE_PATH || '';
  console.log(`MedSanj server running at http://${HOST}:${PORT}${urlBase}/`);
  console.log(`Health check: http://${HOST}:${PORT}${urlBase}/api/health`);
});
