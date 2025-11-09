import { NextFunction, Request, Response } from 'express';

import { sendSuccess } from '../../lib/utils/response.util.js';
import * as authService from './auth.service.js';
import { LoginInput, RefreshTokenInput, RegisterInput } from './auth.schema.js';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as RegisterInput;
    const result = await authService.register(input);
    return sendSuccess(res, result, 201, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as LoginInput;
    const result = await authService.login(input);
    return sendSuccess(res, result, 200, 'Login successful');
  } catch (error) {
    next(error);
  }
};

export const refreshToken = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const input = req.body as RefreshTokenInput;
    const result = await authService.refresh(input.refreshToken);
    return sendSuccess(res, result, 200, 'Token refreshed successfully');
  } catch (error) {
    next(error);
  }
};

export const logout = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // In a stateless JWT setup, logout is handled client-side by removing tokens
    // If you want to implement token blacklisting, you can do it here
    return sendSuccess(res, null, 200, 'Logout successful');
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const result = await authService.getMe(userId);
    return sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
};
