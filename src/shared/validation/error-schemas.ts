import { z } from 'zod';

export const ErrorSchemas = {
  badRequest: z.object({
    success: z.literal(false),
    error: z.string()
  }),

  unauthorized: z.object({
    success: z.literal(false),
    error: z.string()
  }),

  forbidden: z.object({
    success: z.literal(false),
    error: z.string()
  }),

  notFound: z.object({
    success: z.literal(false),
    error: z.string()
  }),

  serverError: z.object({
    success: z.literal(false),
    error: z.string()
  }),

  serviceUnavailable: z.object({
    success: z.literal(false),
    error: z.string()
  })
} as const;

export const createRouteSchema = (successSchema: z.ZodTypeAny) => ({
  200: successSchema,
  400: ErrorSchemas.badRequest,
  401: ErrorSchemas.unauthorized,
  403: ErrorSchemas.forbidden,
  404: ErrorSchemas.notFound,
  500: ErrorSchemas.serverError,
  503: ErrorSchemas.serviceUnavailable
});