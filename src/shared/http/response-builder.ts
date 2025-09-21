import type { ApiResponse } from '../../modules/lines/schemas';

export class ResponseBuilder {
  static createSuccessResponse<T>(
    data: T,
    cached: boolean,
    startTime: number
  ): ApiResponse<T> {
    const responseTime = `${Date.now() - startTime}ms`;
    return {
      success: true,
      data,
      meta: {
        cached,
        responseTime,
        timestamp: new Date().toISOString()
      }
    };
  }

  static createErrorResponse(error: string): { success: false; error: string } {
    return {
      success: false,
      error
    };
  }

  static createPaginatedResponse<T>(
    data: T[],
    page: number,
    limit: number,
    total: number,
    cached: boolean,
    startTime: number
  ): ApiResponse<{
    items: T[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
      hasNext: boolean;
      hasPrev: boolean;
    };
  }> {
    const totalPages = Math.ceil(total / limit);

    return this.createSuccessResponse({
      items: data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }, cached, startTime);
  }
}