import { NextFunction, Request, Response } from 'express';

import { sendSuccess, sendSuccessWithPagination } from '../../lib/utils/response.util.js';
import * as usersService from './users.service.js';
import { GetUsersQuery, UpdateUserInput } from './users.schema.js';

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const query = req.query as unknown as GetUsersQuery;
    const result = await usersService.getUsers(query);
    return sendSuccessWithPagination(res, result.users, result.meta);
  } catch (error) {
    next(error);
  }
};

export const getUserById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await usersService.getUserById(id);
    return sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const input = req.body as UpdateUserInput;
    const result = await usersService.updateUser(id, input);
    return sendSuccess(res, result, 200, 'User updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const result = await usersService.deleteUser(id);
    return sendSuccess(res, result, 200, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};
