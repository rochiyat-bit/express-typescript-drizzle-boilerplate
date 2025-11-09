import { z } from 'zod';

export const createTodoSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(255),
    description: z.string().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
    dueDate: z.string().datetime().optional(),
  }),
});

export const getTodosSchema = z.object({
  query: z.object({
    page: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .default('1'),
    limit: z
      .string()
      .regex(/^\d+$/)
      .transform(Number)
      .default('10'),
    completed: z
      .enum(['true', 'false'])
      .transform((val) => val === 'true')
      .optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    search: z.string().optional(),
    sortBy: z.enum(['createdAt', 'title', 'dueDate', 'priority']).default('createdAt'),
    sortOrder: z.enum(['asc', 'desc']).default('desc'),
  }),
});

export const getTodoByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateTodoSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    title: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    completed: z.boolean().optional(),
    priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).optional(),
    dueDate: z.string().datetime().optional(),
  }),
});

export const deleteTodoSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const bulkCreateTodosSchema = z.object({
  body: z.object({
    todos: z.array(
      z.object({
        title: z.string().min(1).max(255),
        description: z.string().optional(),
        priority: z.enum(['LOW', 'MEDIUM', 'HIGH']).default('MEDIUM'),
        dueDate: z.string().datetime().optional(),
      })
    ),
  }),
});

export const bulkDeleteTodosSchema = z.object({
  body: z.object({
    ids: z.array(z.string().uuid()).min(1, 'At least one ID is required'),
  }),
});

export type CreateTodoInput = z.infer<typeof createTodoSchema>['body'];
export type GetTodosQuery = z.infer<typeof getTodosSchema>['query'];
export type GetTodoByIdParams = z.infer<typeof getTodoByIdSchema>['params'];
export type UpdateTodoInput = z.infer<typeof updateTodoSchema>['body'];
export type UpdateTodoParams = z.infer<typeof updateTodoSchema>['params'];
export type DeleteTodoParams = z.infer<typeof deleteTodoSchema>['params'];
export type BulkCreateTodosInput = z.infer<typeof bulkCreateTodosSchema>['body'];
export type BulkDeleteTodosInput = z.infer<typeof bulkDeleteTodosSchema>['body'];
