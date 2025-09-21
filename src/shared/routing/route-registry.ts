import type { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { z } from 'zod';
import { RouteHelpers } from './route-helpers';
import { ErrorHandler } from '../http/error-handler';
import { ResponseBuilder } from '../http/response-builder';
import { createRouteSchema } from '../validation/error-schemas';
import { apiResponseSchema } from '../../modules/lines/schemas';

export interface RouteConfig<TParams = any, TQuery = any, TResponse = any> {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  params?: z.ZodSchema<TParams>;
  query?: z.ZodSchema<TQuery>;
  body?: z.ZodSchema<any>;
  response: z.ZodSchema<TResponse>;
  handler: (params: TParams, query: TQuery, body?: any) => Promise<{ data: TResponse; cached: boolean }>;
}

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

export const createAsyncHandler = <TParams, TQuery, TResult>(
  handler: (params: TParams, query: TQuery, body?: any) => Promise<{ data: TResult; cached: boolean }>
) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const startTime = Date.now();

    try {
      const { data, cached } = await handler(
        request.params as TParams,
        request.query as TQuery,
        request.body
      );
      const response = ResponseBuilder.createSuccessResponse(data, cached, startTime);
      return reply.send(response);
    } catch (error) {
      if (error instanceof ValidationError) {
        return ErrorHandler.handleValidationError(error.message, reply);
      }
      return ErrorHandler.handleSPTransError(error, reply, request.log);
    }
  };
};

export const registerRoute = <TParams, TQuery, TResponse>(
  fastify: FastifyInstance,
  config: RouteConfig<TParams, TQuery, TResponse>
) => {
  const schema: any = {
    response: createRouteSchema(apiResponseSchema(config.response))
  };

  if (config.params) schema.params = config.params;
  if (config.query) schema.querystring = config.query;
  if (config.body) schema.body = config.body;

  const method = config.method.toLowerCase() as 'get' | 'post' | 'put' | 'delete' | 'patch';

  RouteHelpers.withTypeProvider(fastify)[method](config.path, {
    schema,
    handler: createAsyncHandler(config.handler)
  });
};

export const parseAndValidateLineId = (lineId: string): number => {
  try {
    return RouteHelpers.parseLineId(lineId);
  } catch (error) {
    throw new ValidationError('Line ID must be a valid number');
  }
};