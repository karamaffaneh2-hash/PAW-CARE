import { z } from 'zod';
import { insertPetSchema, insertReminderSchema, pets, reminders } from './schema';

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
  pets: {
    list: {
      method: 'GET' as const,
      path: '/api/pets',
      responses: {
        200: z.array(z.custom<typeof pets.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/pets/:id',
      responses: {
        200: z.custom<typeof pets.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pets',
      input: insertPetSchema.omit({ sessionId: true }),
      responses: {
        201: z.custom<typeof pets.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/pets/:id',
      input: insertPetSchema.omit({ sessionId: true }).partial(),
      responses: {
        200: z.custom<typeof pets.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/pets/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  // Keep cats as an alias for frontend compatibility
  get cats() { return this.pets; },
  
  reminders: {
    list: {
      method: 'GET' as const,
      path: '/api/pets/:petId/reminders',
      responses: {
        200: z.array(z.custom<typeof reminders.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/pets/:petId/reminders',
      input: insertReminderSchema.omit({ petId: true }),
      responses: {
        201: z.custom<typeof reminders.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/reminders/:id',
      input: insertReminderSchema.omit({ petId: true }).partial(),
      responses: {
        200: z.custom<typeof reminders.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/reminders/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    toggleComplete: {
      method: 'PATCH' as const,
      path: '/api/reminders/:id/complete',
      input: z.object({ completed: z.boolean() }),
      responses: {
        200: z.custom<typeof reminders.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  ai: {
    chat: {
      method: 'POST' as const,
      path: '/api/ai/chat',
      input: z.object({
        message: z.string(),
        petContext: z.object({
          type: z.string().optional(),
          name: z.string().optional(),
          age: z.number().optional(),
          weight: z.string().optional(),
          breed: z.string().optional(),
        }).optional(),
        // Keep catContext alias for compatibility
        catContext: z.object({
          type: z.string().optional(),
          name: z.string().optional(),
          age: z.number().optional(),
          weight: z.string().optional(),
          breed: z.string().optional(),
        }).optional(),
        image: z.string().optional(),
      }),
      responses: {
        200: z.object({
          reply: z.string(),
        }),
        400: errorSchemas.validation,
      },
    },
  },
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
