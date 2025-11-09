import { z } from 'zod';

export const getUsersSchema = z.object({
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
    search: z.string().optional(),
    role: z.enum(['USER', 'ADMIN']).optional(),
  }),
});

export const getUserByIdSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export const updateUserSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    role: z.enum(['USER', 'ADMIN']).optional(),
  }),
});

export const deleteUserSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});

export type GetUsersQuery = z.infer<typeof getUsersSchema>['query'];
export type GetUserByIdParams = z.infer<typeof getUserByIdSchema>['params'];
export type UpdateUserInput = z.infer<typeof updateUserSchema>['body'];
export type UpdateUserParams = z.infer<typeof updateUserSchema>['params'];
export type DeleteUserParams = z.infer<typeof deleteUserSchema>['params'];
