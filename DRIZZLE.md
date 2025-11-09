# Drizzle ORM Guide

Complete guide for working with Drizzle ORM in this project.

## 📋 Table of Contents

- [Introduction](#introduction)
- [Schema Management](#schema-management)
- [Migrations](#migrations)
- [Queries](#queries)
- [Relations](#relations)
- [Best Practices](#best-practices)

## 🎯 Introduction

Drizzle ORM is a TypeScript-first ORM that provides:
- Full type safety
- SQL-like syntax
- Zero runtime overhead
- Automatic migrations
- Excellent developer experience

## 📐 Schema Management

### Defining Tables

Schemas are defined in `src/db/schema/` directory.

```typescript
import { pgTable, uuid, varchar, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).unique().notNull(),
  name: varchar('name', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

### Column Types

```typescript
// UUID
id: uuid('id').defaultRandom().primaryKey()

// Strings
email: varchar('email', { length: 255 }).notNull()
description: text('description')

// Numbers
age: integer('age')
price: decimal('price', { precision: 10, scale: 2 })

// Booleans
isActive: boolean('is_active').default(true)

// Dates
createdAt: timestamp('created_at').defaultNow()
birthDate: date('birth_date')

// JSON
metadata: json('metadata')
settings: jsonb('settings')

// Enums
role: roleEnum('role').default('USER')
```

### Enums

```typescript
export const roleEnum = pgEnum('role', ['USER', 'ADMIN']);
export const priorityEnum = pgEnum('priority', ['LOW', 'MEDIUM', 'HIGH']);

// Usage
role: roleEnum('role').default('USER').notNull()
```

### Constraints

```typescript
// Primary Key
id: uuid('id').primaryKey()

// Unique
email: varchar('email').unique()

// Not Null
name: varchar('name').notNull()

// Default Value
createdAt: timestamp('created_at').defaultNow()

// Foreign Key
userId: uuid('user_id').references(() => users.id)
```

### Type Inference

```typescript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// Usage
const user: User = {
  id: '...',
  email: 'user@example.com',
  name: 'John Doe',
  createdAt: new Date(),
};

const newUser: NewUser = {
  email: 'new@example.com',
  name: 'Jane Doe',
};
```

## 🔄 Migrations

### Generate Migration

After modifying schema:

```bash
npm run db:generate
```

This creates a migration file in `src/db/migrations/`.

### Run Migrations

```bash
npm run db:migrate
```

### Push Schema (Development Only)

Skip migrations and push schema directly:

```bash
npm run db:push
```

**Warning**: Only use in development. Can cause data loss.

### Migration Files

Generated migrations are SQL files:

```sql
-- src/db/migrations/0000_users.sql
CREATE TABLE IF NOT EXISTS "users" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "email" varchar(255) UNIQUE NOT NULL,
  "name" varchar(255),
  "created_at" timestamp DEFAULT now() NOT NULL
);
```

### Custom Migrations

You can modify generated migrations:

```sql
-- Add custom SQL
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_created_at ON users(created_at);
```

## 🔍 Queries

### Basic Queries

#### Select All

```typescript
const allUsers = await db.query.users.findMany();
```

#### Select with Conditions

```typescript
import { eq } from 'drizzle-orm';

const user = await db.query.users.findFirst({
  where: eq(users.email, 'user@example.com'),
});
```

#### Select Specific Columns

```typescript
const users = await db.query.users.findMany({
  columns: {
    id: true,
    email: true,
    name: true,
  },
});

// Or exclude columns
const users = await db.query.users.findMany({
  columns: {
    password: false, // Exclude password
  },
});
```

### Insert

```typescript
// Insert one
const [user] = await db
  .insert(users)
  .values({
    email: 'new@example.com',
    name: 'New User',
  })
  .returning();

// Insert multiple
const newUsers = await db
  .insert(users)
  .values([
    { email: 'user1@example.com', name: 'User 1' },
    { email: 'user2@example.com', name: 'User 2' },
  ])
  .returning();
```

### Update

```typescript
const [updated] = await db
  .update(users)
  .set({
    name: 'Updated Name',
    updatedAt: new Date(),
  })
  .where(eq(users.id, userId))
  .returning();
```

### Delete

```typescript
// Hard delete
await db.delete(users).where(eq(users.id, userId));

// Soft delete (recommended)
await db
  .update(users)
  .set({ deletedAt: new Date() })
  .where(eq(users.id, userId));
```

### Where Conditions

```typescript
import { eq, ne, gt, gte, lt, lte, and, or, isNull, isNotNull, like, ilike, inArray } from 'drizzle-orm';

// Equal
where: eq(users.role, 'ADMIN')

// Not equal
where: ne(users.status, 'deleted')

// Comparisons
where: gt(users.age, 18)
where: gte(users.age, 18)
where: lt(users.age, 65)
where: lte(users.age, 65)

// And
where: and(
  eq(users.role, 'USER'),
  isNull(users.deletedAt)
)

// Or
where: or(
  eq(users.role, 'ADMIN'),
  eq(users.role, 'MODERATOR')
)

// Null checks
where: isNull(users.deletedAt)
where: isNotNull(users.email)

// Like (case-sensitive)
where: like(users.name, '%John%')

// ILike (case-insensitive)
where: ilike(users.email, '%@example.com')

// In array
where: inArray(users.id, ['id1', 'id2', 'id3'])
```

### Ordering

```typescript
import { desc, asc } from 'drizzle-orm';

// Ascending
orderBy: asc(users.createdAt)

// Descending
orderBy: desc(users.createdAt)

// Multiple
orderBy: [desc(users.createdAt), asc(users.name)]

// In findMany
const users = await db.query.users.findMany({
  orderBy: (users, { desc }) => [desc(users.createdAt)],
});
```

### Pagination

```typescript
const page = 1;
const limit = 10;
const offset = (page - 1) * limit;

const users = await db.query.users.findMany({
  limit,
  offset,
});
```

### Count

```typescript
import { count } from 'drizzle-orm';

const [{ value: total }] = await db
  .select({ value: count() })
  .from(users)
  .where(isNull(users.deletedAt));
```

### Aggregate Functions

```typescript
import { count, sum, avg, min, max } from 'drizzle-orm';

const stats = await db
  .select({
    total: count(),
    totalAmount: sum(orders.amount),
    avgAmount: avg(orders.amount),
    minAmount: min(orders.amount),
    maxAmount: max(orders.amount),
  })
  .from(orders);
```

## 🔗 Relations

### One-to-Many

```typescript
// Schema definition
export const users = pgTable('users', {
  id: uuid('id').primaryKey(),
  name: varchar('name'),
});

export const todos = pgTable('todos', {
  id: uuid('id').primaryKey(),
  userId: uuid('user_id').references(() => users.id),
  title: varchar('title'),
});

// Query with relations
const userWithTodos = await db.query.users.findFirst({
  where: eq(users.id, userId),
  with: {
    todos: true,
  },
});
```

### Many-to-Many

```typescript
// Schema definition
export const todos = pgTable('todos', {
  id: uuid('id').primaryKey(),
  title: varchar('title'),
});

export const tags = pgTable('tags', {
  id: uuid('id').primaryKey(),
  name: varchar('name'),
});

export const todoTags = pgTable('todo_tags', {
  todoId: uuid('todo_id').references(() => todos.id),
  tagId: uuid('tag_id').references(() => tags.id),
});

// Query
const todoWithTags = await db.query.todos.findFirst({
  where: eq(todos.id, todoId),
  with: {
    todoTags: {
      with: {
        tag: true,
      },
    },
  },
});
```

## 🎯 Best Practices

### 1. Always Use Type Inference

```typescript
// ✅ Good
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

// ❌ Bad
interface User {
  id: string;
  email: string;
  // Manual type definitions
}
```

### 2. Use Soft Deletes

```typescript
// Add deletedAt to all tables
deletedAt: timestamp('deleted_at')

// Always check deletedAt in queries
where: and(
  eq(users.id, userId),
  isNull(users.deletedAt)
)
```

### 3. Use Timestamps

```typescript
// Add to all tables
createdAt: timestamp('created_at').defaultNow().notNull()
updatedAt: timestamp('updated_at').defaultNow().notNull()

// Update on modifications
await db.update(users).set({
  name: 'New Name',
  updatedAt: new Date(),
});
```

### 4. Use Transactions

```typescript
await db.transaction(async (tx) => {
  const [user] = await tx.insert(users).values({...}).returning();
  await tx.insert(todos).values({
    userId: user.id,
    ...
  });
});
```

### 5. Index Frequently Queried Columns

```sql
-- In migration file
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_todos_user_id ON todos(user_id);
CREATE INDEX idx_todos_created_at ON todos(created_at);
```

### 6. Validate Input with Zod

```typescript
import { z } from 'zod';

const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1),
});

// Use before database operation
const validatedData = createUserSchema.parse(input);
```

### 7. Use Prepared Statements for Repeated Queries

```typescript
const getUserById = db.query.users.findFirst({
  where: eq(users.id, sql.placeholder('id')),
}).prepare();

// Reuse
const user = await getUserById.execute({ id: userId });
```

### 8. Handle Errors Properly

```typescript
try {
  await db.insert(users).values({...});
} catch (error) {
  if (error.code === '23505') { // Unique violation
    throw new ConflictError('Email already exists');
  }
  throw error;
}
```

## 🛠️ Drizzle Studio

Visual database browser:

```bash
npm run db:studio
```

Opens at: https://local.drizzle.studio

Features:
- Browse tables
- View data
- Edit records
- Run queries
- View relationships

## 📚 Resources

- [Drizzle Documentation](https://orm.drizzle.team/)
- [Drizzle Discord](https://discord.gg/yfjTbVXMW4)
- [GitHub](https://github.com/drizzle-team/drizzle-orm)

## 🔧 Troubleshooting

### Migration Conflicts

```bash
# Reset database and regenerate
npm run db:reset
npm run db:generate
npm run db:migrate
```

### Type Errors

```bash
# Regenerate types
npm run db:generate
```

### Connection Issues

```bash
# Check DATABASE_URL
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL
```

## 💡 Tips

1. **Always generate migrations** - Don't manually edit database
2. **Use Drizzle Studio** - Visualize data and relationships
3. **Type everything** - Let TypeScript catch errors
4. **Index wisely** - Add indexes for query performance
5. **Use transactions** - For atomic operations
6. **Soft delete** - Keep data for auditing
7. **Validate input** - Use Zod before database operations
