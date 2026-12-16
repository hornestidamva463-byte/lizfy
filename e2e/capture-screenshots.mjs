import { mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { preview } from 'vite';

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '..');
const outputDir = path.join(projectRoot, 'audits', 'liz-mvp-001', 'screenshots');
const baseURL = 'http://127.0.0.1:4174';

const captures = [
  { fileName: 'home-1440x900.png', route: '/', width: 1440, height: 900 },
  { fileName: 'home-1280x800.png', route: '/', width: 1280, height: 800 },
  { fileName: 'home-1024x768.png', route: '/', width: 1024, height: 768 },
  {
    fileName: 'placeholder-lab-1440x900.png',
    route: '/lab/ionic-reaction',
    width: 1440,
    height: 900,
  },
  { fileName: 'desktop-notice-900x800.png', route: '/', width: 900, height: 800 },
];

await mkdir(outputDir, { recursive: true });

const server = await preview({
  root: projectRoot,
  logLevel: 'error',
  preview: {
    host: '127.0.0.1',
    port: 4174,
    strictPort: true,
  },
});

const runtimeErrors = [];
const browser = await chromium.launch();

try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();

  page.on('console', (message) => {
    if (message.type() === 'error') {
      runtimeErrors.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    runtimeErrors.push(`pageerror: ${error.message}`);
  });

  for (const capture of captures) {
    await page.setViewportSize({ width: capture.width, height: capture.height });
    await page.goto(`${baseURL}${capture.route}`, { waitUntil: 'networkidle' });
    const targetPath = path.join(outputDir, capture.fileName);
    await page.screenshot({ path: targetPath, fullPage: false, animations: 'disabled' });
    console.log(
      `Captured ${capture.fileName} (${capture.width}x${capture.height}) ${capture.route} -> ${targetPath}`,
    );
  }

  if (runtimeErrors.length > 0) {
    throw new Error(
      `Runtime errors detected during screenshot capture:\n${runtimeErrors.join('\n')}`,
    );
  }

  await context.close();
} finally {
  await browser.close();
  await new Promise((resolve, reject) => {
    server.httpServer.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve(undefined);
      }
    });
  });
}
