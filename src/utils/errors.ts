export class ApiError extends Error {
  statusCode: number;
  code: string;
  details?: Record<string, unknown>;

  constructor(
    statusCode: number,
    message: string,
    code: string = 'INTERNAL_ERROR',
    details?: Record<string, unknown>
  ) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.name = 'ApiError';
    
    // Ensure proper prototype chain
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  toJSON() {
    return {
      success: false,
      error: {
        code: this.code,
        message: this.message,
        details: this.details,
      },
    };
  }
}

// Common error types
export const Errors = {
  // Authentication errors
  Unauthorized: (message = 'Unauthorized') => 
    new ApiError(401, message, 'UNAUTHORIZED'),
  
  Forbidden: (message = 'Forbidden') => 
    new ApiError(403, message, 'FORBIDDEN'),
  
  // Validation errors
  BadRequest: (message: string, details?: Record<string, unknown>) => 
    new ApiError(400, message, 'BAD_REQUEST', details),
  
  ValidationError: (message: string, details?: Record<string, unknown>) => 
    new ApiError(422, message, 'VALIDATION_ERROR', details),
  
  // Resource errors
  NotFound: (resource: string) => 
    new ApiError(404, `${resource} not found`, 'NOT_FOUND'),
  
  Conflict: (message: string) => 
    new ApiError(409, message, 'CONFLICT'),
  
  // Server errors
  InternalError: (message = 'Internal server error') => 
    new ApiError(500, message, 'INTERNAL_ERROR'),
  
  ServiceUnavailable: (message = 'Service temporarily unavailable') => 
    new ApiError(503, message, 'SERVICE_UNAVAILABLE'),
};
