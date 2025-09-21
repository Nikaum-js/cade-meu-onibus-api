import { z } from 'zod';

// SPTrans API Types (raw responses)
export interface SPTransLineResponse {
  cl: number;
  lc: boolean;
  lt: string;
  sl: number;
  tl: number;
  tp: string;
  ts: string;
}

export interface SPTransBusResponse {
  hr: string;
  vs: {
    p: string;
    a: boolean;
    ta: string;
    py: number;
    px: number;
  }[];
}

// Zod Schemas for validation
export const searchQuerySchema = z.object({
  query: z.string().min(2, 'Query deve ter pelo menos 2 caracteres').max(50, 'Query muito longa')
});

export const lineParamsSchema = z.object({
  lineId: z.string().regex(/^\d+$/, 'Line ID deve ser numérico')
});

export const lineSchema = z.object({
  lineId: z.number(),
  lineNumber: z.string(),
  serviceType: z.string(),
  direction: z.enum(['outbound', 'inbound']),
  isCircular: z.boolean(),
  fromTerminal: z.string(),
  toTerminal: z.string(),
  displayName: z.string()
});

export const busSchema = z.object({
  vehicleId: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  isAccessible: z.boolean(),
  lastUpdate: z.string(),
  status: z.enum(['active', 'delayed', 'inactive'])
});

export const busPositionsResponseSchema = z.object({
  lineId: z.number(),
  referenceTime: z.string(),
  buses: z.array(busSchema),
  totalBuses: z.number()
});

export const apiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.boolean(),
    data: dataSchema,
    meta: z.object({
      cached: z.boolean(),
      responseTime: z.string(),
      timestamp: z.string()
    })
  });

// Type inference from Zod schemas
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type LineParams = z.infer<typeof lineParamsSchema>;
export type Line = z.infer<typeof lineSchema>;
export type Bus = z.infer<typeof busSchema>;
export type BusPositionsResponse = z.infer<typeof busPositionsResponseSchema>;
export type ApiResponse<T> = {
  success: boolean;
  data: T;
  meta: {
    cached: boolean;
    responseTime: string;
    timestamp: string;
  };
};