import { and, count, eq, ilike, inArray, isNull, or, SQL } from 'drizzle-orm';

import { db } from '../../config/database.js';
import { todos } from '../../db/schema/index.js';
import { ForbiddenError, NotFoundError } from '../../lib/errors/AppError.js';
import {
  calculatePagination,
  getOffset,
  validatePagination,
} from '../../lib/utils/pagination.util.js';
import {
  BulkCreateTodosInput,
  BulkDeleteTodosInput,
  CreateTodoInput,
  GetTodosQuery,
  UpdateTodoInput,
} from './todos.schema.js';

export const createTodo = async (userId: string, input: CreateTodoInput) => {
  const [newTodo] = await db
    .insert(todos)
    .values({
      ...input,
      userId,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
    })
    .returning();

  return newTodo;
};

export const getTodos = async (userId: string, query: GetTodosQuery) => {
  const { page, limit, completed, priority, search, sortBy, sortOrder } = query;
  const { page: validPage, limit: validLimit } = validatePagination(page, limit);

  // Build where conditions
  const conditions: SQL[] = [eq(todos.userId, userId), isNull(todos.deletedAt)];

  if (completed !== undefined) {
    conditions.push(eq(todos.completed, completed));
  }

  if (priority) {
    conditions.push(eq(todos.priority, priority));
  }

  if (search) {
    conditions.push(
      or(ilike(todos.title, `%${search}%`), ilike(todos.description, `%${search}%`)) as SQL
    );
  }

  const where = and(...conditions);

  // Get total count
  const [{ value: total }] = await db.select({ value: count() }).from(todos).where(where);

  // Build order by
  const orderByField = todos[sortBy as keyof typeof todos];
  const orderFn = sortOrder === 'asc' ? 'asc' : 'desc';

  // Get paginated todos
  const todosList = await db.query.todos.findMany({
    where,
    limit: validLimit,
    offset: getOffset(validPage, validLimit),
    orderBy: (todos, { asc, desc }) => [orderFn === 'asc' ? asc(orderByField) : desc(orderByField)],
  });

  const meta = calculatePagination(validPage, validLimit, total);

  return {
    todos: todosList,
    meta,
  };
};

export const getTodoById = async (userId: string, id: string) => {
  const todo = await db.query.todos.findFirst({
    where: and(eq(todos.id, id), eq(todos.userId, userId), isNull(todos.deletedAt)),
  });

  if (!todo) {
    throw new NotFoundError('Todo not found');
  }

  return todo;
};

export const updateTodo = async (userId: string, id: string, input: UpdateTodoInput) => {
  const todo = await getTodoById(userId, id);

  const [updatedTodo] = await db
    .update(todos)
    .set({
      ...input,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      updatedAt: new Date(),
    })
    .where(eq(todos.id, todo.id))
    .returning();

  return updatedTodo;
};

export const deleteTodo = async (userId: string, id: string) => {
  const todo = await getTodoById(userId, id);

  await db
    .update(todos)
    .set({
      deletedAt: new Date(),
    })
    .where(eq(todos.id, todo.id));

  return { message: 'Todo deleted successfully' };
};

export const bulkCreateTodos = async (userId: string, input: BulkCreateTodosInput) => {
  const newTodos = await db
    .insert(todos)
    .values(
      input.todos.map((todo) => ({
        ...todo,
        userId,
        dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      }))
    )
    .returning();

  return newTodos;
};

export const bulkDeleteTodos = async (userId: string, input: BulkDeleteTodosInput) => {
  // Verify all todos belong to user
  const userTodos = await db.query.todos.findMany({
    where: and(inArray(todos.id, input.ids), eq(todos.userId, userId), isNull(todos.deletedAt)),
  });

  if (userTodos.length !== input.ids.length) {
    throw new ForbiddenError('One or more todos do not belong to you');
  }

  await db
    .update(todos)
    .set({
      deletedAt: new Date(),
    })
    .where(inArray(todos.id, input.ids));

  return { message: `${input.ids.length} todos deleted successfully` };
};

export const getTodoStats = async (userId: string) => {
  const allTodos = await db.query.todos.findMany({
    where: and(eq(todos.userId, userId), isNull(todos.deletedAt)),
  });

  const stats = {
    total: allTodos.length,
    completed: allTodos.filter((t) => t.completed).length,
    pending: allTodos.filter((t) => !t.completed).length,
    byPriority: {
      LOW: allTodos.filter((t) => t.priority === 'LOW').length,
      MEDIUM: allTodos.filter((t) => t.priority === 'MEDIUM').length,
      HIGH: allTodos.filter((t) => t.priority === 'HIGH').length,
    },
    overdue: allTodos.filter(
      (t) => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()
    ).length,
  };

  return stats;
};
