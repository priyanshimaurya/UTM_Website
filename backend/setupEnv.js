import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envPath = path.join(__dirname, '.env');
const examplePath = path.join(__dirname, '.env.example');

// Skip auto-creating placeholder .env when running in a cloud environment with injected env vars
const hasCloudEnv = Boolean(
  process.env.RENDER ||
    process.env.RAILWAY_ENVIRONMENT ||
    process.env.MYSQL_URL ||
    process.env.MYSQL_HOST
);

if (!hasCloudEnv && !fs.existsSync(envPath) && fs.existsSync(examplePath)) {
  fs.copyFileSync(examplePath, envPath);
  console.log(
    '[Setup] Created backend/.env from .env.example (update MYSQL_URL/MYSQL_PASSWORD and SMTP settings).'
  );
}
