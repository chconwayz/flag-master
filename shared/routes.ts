import { z } from 'zod';
import { insertGameResultSchema, gameResults } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  flags: {
    list: {
      method: 'GET' as const,
      path: '/api/flags',
      responses: {
        200: z.array(z.object({
          code: z.string(),
          name: z.string(),
          region: z.enum(['global', 'africa', 'americas', 'asia', 'europe', 'oceania']),
          difficulty: z.enum(['easy', 'medium', 'hard']),
          description: z.string(),
          similarTo: z.array(z.string()).optional(),
        })),
      },
    },
  },
  results: {
    list: {
      method: 'GET' as const,
      path: '/api/results',
      responses: {
        200: z.array(z.custom<typeof gameResults.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/results',
      input: insertGameResultSchema,
      responses: {
        201: z.custom<typeof gameResults.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type FlagResponse = z.infer<typeof api.flags.list.responses[200]>[number];
export type GameResultInput = z.infer<typeof api.results.create.input>;
