import { z } from 'zod';
import { insertGoalSchema, insertDailyEntrySchema, goals, dailyEntries } from './schema';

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

export const api = {
  goals: {
    list: {
      method: 'GET' as const,
      path: '/api/goals',
      responses: {
        200: z.array(z.custom<typeof goals.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/goals',
      input: insertGoalSchema,
      responses: {
        201: z.custom<typeof goals.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/goals/:id',
      input: insertGoalSchema.partial(),
      responses: {
        200: z.custom<typeof goals.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/goals/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  daily: {
    get: {
      method: 'GET' as const,
      path: '/api/daily/:date',
      responses: {
        200: z.custom<typeof dailyEntries.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    upsert: {
      method: 'POST' as const,
      path: '/api/daily',
      input: insertDailyEntrySchema,
      responses: {
        200: z.custom<typeof dailyEntries.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  ai: {
    generatePlan: {
      method: 'POST' as const,
      path: '/api/ai/plan',
      input: z.object({
        date: z.string(),
        goals: z.array(z.string()), // Goal titles to focus on
        mood: z.number().optional(),
      }),
      responses: {
        200: z.object({ plan: z.string() }),
      },
    },
  }
};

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

export type GoalInput = z.infer<typeof api.goals.create.input>;
export type DailyEntryInput = z.infer<typeof api.daily.upsert.input>;
