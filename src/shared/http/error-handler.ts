import type { FastifyReply, FastifyInstance } from 'fastify';
import { Validators } from '../validation/validators';

export interface ErrorResponse {
  success: false;
  error: string;
}

export class ErrorHandler {
  static handleSPTransError(error: unknown, reply: FastifyReply, logger: FastifyInstance['log']): FastifyReply {
    logger.error(error);

    if (Validators.isAuthenticationError(error)) {
      return reply.code(503).send({
        success: false,
        error: 'SPTrans service unavailable - authentication failed. Please check API token configuration.'
      });
    }

    if (Validators.isSPTransUnavailableError(error)) {
      return reply.code(503).send({
        success: false,
        error: 'SPTrans service temporarily unavailable. Please try again later.'
      });
    }

    // Generic error for unknown issues
    return reply.code(500).send({
      success: false,
      error: 'An unexpected error occurred while processing your request.'
    });
  }

  static handleValidationError(message: string, reply: FastifyReply): FastifyReply {
    return reply.code(400).send({
      success: false,
      error: message
    });
  }

  static handleNotFoundError(resource: string, reply: FastifyReply): FastifyReply {
    return reply.code(404).send({
      success: false,
      error: `${resource} not found`
    });
  }
}