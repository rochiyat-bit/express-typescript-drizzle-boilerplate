import { NextFunction, Request, Response } from 'express';

import { invalidateCache } from '../../lib/middlewares/cache.middleware.js';
import { sendSuccess, sendSuccessWithPagination } from '../../lib/utils/response.util.js';
import * as todosService from './todos.service.js';
import {
  BulkCreateTodosInput,
  BulkDeleteTodosInput,
  CreateTodoInput,
  GetTodosQuery,
  UpdateTodoInput,
} from './todos.schema.js';

export const createTodo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const input = req.body as CreateTodoInput;
    const result = await todosService.createTodo(userId, input);

    // Invalidate cache
    await invalidateCache(`todos:user:${userId}:*`);

    return sendSuccess(res, result, 201, 'Todo created successfully');
  } catch (error) {
    next(error);
  }
};

export const getTodos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const query = req.query as unknown as GetTodosQuery;
    const result = await todosService.getTodos(userId, query);
    return sendSuccessWithPagination(res, result.todos, result.meta);
  } catch (error) {
    next(error);
  }
};

export const getTodoById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const result = await todosService.getTodoById(userId, id);
    return sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const updateTodo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const input = req.body as UpdateTodoInput;
    const result = await todosService.updateTodo(userId, id, input);

    // Invalidate cache
    await invalidateCache(`todos:user:${userId}:*`);

    return sendSuccess(res, result, 200, 'Todo updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteTodo = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const result = await todosService.deleteTodo(userId, id);

    // Invalidate cache
    await invalidateCache(`todos:user:${userId}:*`);

    return sendSuccess(res, result, 200, 'Todo deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const bulkCreateTodos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const input = req.body as BulkCreateTodosInput;
    const result = await todosService.bulkCreateTodos(userId, input);

    // Invalidate cache
    await invalidateCache(`todos:user:${userId}:*`);

    return sendSuccess(res, result, 201, `${result.length} todos created successfully`);
  } catch (error) {
    next(error);
  }
};

export const bulkDeleteTodos = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const input = req.body as BulkDeleteTodosInput;
    const result = await todosService.bulkDeleteTodos(userId, input);

    // Invalidate cache
    await invalidateCache(`todos:user:${userId}:*`);

    return sendSuccess(res, result, 200);
  } catch (error) {
    next(error);
  }
};

export const getTodoStats = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.userId;
    const result = await todosService.getTodoStats(userId);
    return sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};
