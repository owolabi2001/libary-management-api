import { Response } from 'express';
import { ApiResponse } from '../types';

export const sendSuccess = <T>(
  res: Response,
  data: T,
  message = 'Success',
  statusCode = 200
): void => {
  const response: ApiResponse<T> = { success: true, message, data };
  res.status(statusCode).json(response);
};

export const sendCreated = <T>(res: Response, data: T, message = 'Created successfully'): void => {
  sendSuccess(res, data, message, 201);
};

export const sendError = (res: Response, message: string, statusCode = 500): void => {
  const response: ApiResponse = { success: false, message };
  res.status(statusCode).json(response);
};

export const sendNotFound = (res: Response, message = 'Resource not found'): void => {
  sendError(res, message, 404);
};

export const sendBadRequest = (res: Response, message: string): void => {
  sendError(res, message, 400);
};

export const sendConflict = (res: Response, message: string): void => {
  sendError(res, message, 409);
};
