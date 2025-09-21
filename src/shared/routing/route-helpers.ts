import type { FastifyInstance } from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import { Validators } from '../validation/validators';

export class RouteHelpers {
  static setupZodValidation(fastify: FastifyInstance): void {
    fastify.setValidatorCompiler(validatorCompiler);
    fastify.setSerializerCompiler(serializerCompiler);
  }

  static validateAndGetSPTransToken(): string {
    const token = process.env.SPTRANS_TOKEN;
    Validators.validateSPTransToken(token);
    return token!;
  }

  static parseLineId(lineId: string): number {
    const lineIdNumber = parseInt(lineId, 10);
    if (isNaN(lineIdNumber)) {
      throw new Error('Line ID must be a valid number');
    }
    return lineIdNumber;
  }

  static withTypeProvider(fastify: FastifyInstance) {
    return fastify.withTypeProvider<ZodTypeProvider>();
  }
}