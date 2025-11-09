import { and, count, eq, ilike, isNull, or, SQL } from 'drizzle-orm';

import { db } from '../../config/database.js';
import { users } from '../../db/schema/index.js';
import { NotFoundError } from '../../lib/errors/AppError.js';
import { calculatePagination, getOffset, validatePagination } from '../../lib/utils/pagination.util.js';
import { GetUsersQuery, UpdateUserInput } from './users.schema.js';

export const getUsers = async (query: GetUsersQuery) => {
  const { page, limit, search, role } = query;
  const { page: validPage, limit: validLimit } = validatePagination(page, limit);

  // Build where conditions
  const conditions: SQL[] = [isNull(users.deletedAt)];

  if (search) {
    conditions.push(
      or(ilike(users.email, `%${search}%`), ilike(users.name, `%${search}%`)) as SQL
    );
  }

  if (role) {
    conditions.push(eq(users.role, role));
  }

  const where = and(...conditions);

  // Get total count
  const [{ value: total }] = await db
    .select({ value: count() })
    .from(users)
    .where(where);

  // Get paginated users
  const usersList = await db.query.users.findMany({
    where,
    limit: validLimit,
    offset: getOffset(validPage, validLimit),
    orderBy: (users, { desc }) => [desc(users.createdAt)],
    columns: {
      password: false,
    },
  });

  const meta = calculatePagination(validPage, validLimit, total);

  return {
    users: usersList,
    meta,
  };
};

export const getUserById = async (id: string) => {
  const user = await db.query.users.findFirst({
    where: and(eq(users.id, id), isNull(users.deletedAt)),
    columns: {
      password: false,
    },
  });

  if (!user) {
    throw new NotFoundError('User not found');
  }

  return user;
};

export const updateUser = async (id: string, input: UpdateUserInput) => {
  const user = await getUserById(id);

  const [updatedUser] = await db
    .update(users)
    .set({
      ...input,
      updatedAt: new Date(),
    })
    .where(eq(users.id, user.id))
    .returning({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });

  return updatedUser;
};

export const deleteUser = async (id: string) => {
  const user = await getUserById(id);

  await db
    .update(users)
    .set({
      deletedAt: new Date(),
    })
    .where(eq(users.id, user.id));

  return { message: 'User deleted successfully' };
};
