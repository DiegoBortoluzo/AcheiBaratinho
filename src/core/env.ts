import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  DEFAULT_QUERIES: z.string().default('tenis,smartphone,notebook'),
  POST_SCORE_THRESHOLD: z.string().default('25')
});

export const env = EnvSchema.parse(process.env);

export const DEFAULT_QUERIES = env.DEFAULT_QUERIES.split(',').map(s => s.trim()).filter(Boolean);
export const POST_SCORE_THRESHOLD = Number(env.POST_SCORE_THRESHOLD) || 25;