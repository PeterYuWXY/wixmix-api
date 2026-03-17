// Response utility functions

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export const success = <T>(data: T, meta?: ApiResponse<T>['meta']): ApiResponse<T> => ({
  success: true,
  data,
  ...(meta && { meta }),
});

export const paginatedSuccess = <T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): ApiResponse<T[]> => ({
  success: true,
  data,
  meta: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  },
});

// Format date to ISO string
export const formatDate = (date: Date): string => {
  return date.toISOString();
};

// Parse decimal to string for JSON serialization
export const formatDecimal = (value: unknown): string | null => {
  if (value === null || value === undefined) return null;
  if (typeof value === 'object' && value !== null) {
    // Handle Prisma Decimal
    const decimal = value as { toString(): string };
    if (typeof decimal.toString === 'function') {
      return decimal.toString();
    }
  }
  return String(value);
};
