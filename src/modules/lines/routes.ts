import type { FastifyInstance } from 'fastify';
import { LinesService } from './service';
import {
  searchQuerySchema,
  lineParamsSchema,
  lineSchema,
  busPositionsResponseSchema,
} from './schemas';
import { z } from 'zod';
import { RouteHelpers } from '../../shared/routing/route-helpers';
import { registerRoute, parseAndValidateLineId, type RouteConfig } from '../../shared/routing/route-registry';

export async function linesRoutes(fastify: FastifyInstance) {
  // Setup and validation
  const sptransToken = RouteHelpers.validateAndGetSPTransToken();
  RouteHelpers.setupZodValidation(fastify);
  const linesService = new LinesService(sptransToken);

  // Route configurations
  const routes: RouteConfig[] = [
    {
      path: '/api/lines/search',
      method: 'GET',
      query: searchQuerySchema,
      response: z.array(lineSchema),
      handler: async (_, { query }) => {
        const { lines, cached } = await linesService.searchLines(query.trim());
        return { data: lines, cached };
      }
    },
    {
      path: '/api/lines/:lineId/buses',
      method: 'GET',
      params: lineParamsSchema,
      response: busPositionsResponseSchema,
      handler: async ({ lineId }) => {
        const lineIdNumber = parseAndValidateLineId(lineId);
        const { positions, cached } = await linesService.getBusPositions(lineIdNumber);
        return { data: positions, cached };
      }
    },
    {
      path: '/api/lines/:lineId/details',
      method: 'GET',
      params: lineParamsSchema,
      response: z.object({
        line: lineSchema.nullable(),
        positions: busPositionsResponseSchema
      }),
      handler: async ({ lineId }) => {
        const lineIdNumber = parseAndValidateLineId(lineId);
        const { line, positions, cached } = await linesService.getLineDetails(lineIdNumber);
        return { data: { line, positions }, cached };
      }
    }
  ];

  // Register all routes
  routes.forEach(route => registerRoute(fastify, route));
}