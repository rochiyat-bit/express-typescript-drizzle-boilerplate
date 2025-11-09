import { Response } from 'express';

export interface SuccessResponse<T> {
  success: true;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown[];
    statusCode: number;
  };
}

export const sendSuccess = <T>(
  res: Response,
  data: T,
  statusCode = 200,
  message?: string
): Response => {
  const response: SuccessResponse<T> = {
    success: true,
    data,
    ...(message && { message }),
  };
  return res.status(statusCode).json(response);
};

export const sendSuccessWithPagination = <T>(
  res: Response,
  data: T,
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  },
  statusCode = 200,
  message?: string
): Response => {
  const response: SuccessResponse<T> = {
    success: true,
    data,
    meta,
    ...(message && { message }),
  };
  return res.status(statusCode).json(response);
};

export const sendError = (
  res: Response,
  code: string,
  message: string,
  statusCode = 500,
  details?: unknown[]
): Response => {
  const response: ErrorResponse = {
    success: false,
    error: {
      code,
      message,
      statusCode,
      ...(details && { details }),
    },
  };
  return res.status(statusCode).json(response);
};
