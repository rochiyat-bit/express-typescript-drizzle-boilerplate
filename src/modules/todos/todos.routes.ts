import { Router } from 'express';

import { authenticate } from '../../lib/middlewares/auth.middleware.js';
import { cache } from '../../lib/middlewares/cache.middleware.js';
import { validate } from '../../lib/middlewares/validate.middleware.js';
import * as todosController from './todos.controller.js';
import {
  bulkCreateTodosSchema,
  bulkDeleteTodosSchema,
  createTodoSchema,
  deleteTodoSchema,
  getTodoByIdSchema,
  getTodosSchema,
  updateTodoSchema,
} from './todos.schema.js';

const router = Router();

// All routes require authentication
router.use(authenticate);

/**
 * @swagger
 * /todos:
 *   post:
 *     summary: Create a new todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       201:
 *         description: Todo created successfully
 */
router.post('/', validate(createTodoSchema), todosController.createTodo);

/**
 * @swagger
 * /todos:
 *   get:
 *     summary: Get all todos with filtering and pagination
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *       - in: query
 *         name: completed
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: priority
 *         schema:
 *           type: string
 *           enum: [LOW, MEDIUM, HIGH]
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [createdAt, title, dueDate, priority]
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       200:
 *         description: Todos retrieved successfully
 */
router.get('/', validate(getTodosSchema), cache('todos', 300), todosController.getTodos);

/**
 * @swagger
 * /todos/stats:
 *   get:
 *     summary: Get todos statistics
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stats retrieved successfully
 */
router.get('/stats', todosController.getTodoStats);

/**
 * @swagger
 * /todos/bulk:
 *   post:
 *     summary: Bulk create todos
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - todos
 *             properties:
 *               todos:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - title
 *                   properties:
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     priority:
 *                       type: string
 *                       enum: [LOW, MEDIUM, HIGH]
 *                     dueDate:
 *                       type: string
 *                       format: date-time
 *     responses:
 *       201:
 *         description: Todos created successfully
 */
router.post('/bulk', validate(bulkCreateTodosSchema), todosController.bulkCreateTodos);

/**
 * @swagger
 * /todos/bulk:
 *   delete:
 *     summary: Bulk delete todos
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - ids
 *             properties:
 *               ids:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: uuid
 *     responses:
 *       200:
 *         description: Todos deleted successfully
 */
router.delete('/bulk', validate(bulkDeleteTodosSchema), todosController.bulkDeleteTodos);

/**
 * @swagger
 * /todos/{id}:
 *   get:
 *     summary: Get todo by ID
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Todo retrieved successfully
 *       404:
 *         description: Todo not found
 */
router.get('/:id', validate(getTodoByIdSchema), cache('todos', 300), todosController.getTodoById);

/**
 * @swagger
 * /todos/{id}:
 *   patch:
 *     summary: Update todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               completed:
 *                 type: boolean
 *               priority:
 *                 type: string
 *                 enum: [LOW, MEDIUM, HIGH]
 *               dueDate:
 *                 type: string
 *                 format: date-time
 *     responses:
 *       200:
 *         description: Todo updated successfully
 */
router.patch('/:id', validate(updateTodoSchema), todosController.updateTodo);

/**
 * @swagger
 * /todos/{id}:
 *   delete:
 *     summary: Delete todo
 *     tags: [Todos]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Todo deleted successfully
 */
router.delete('/:id', validate(deleteTodoSchema), todosController.deleteTodo);

export default router;
