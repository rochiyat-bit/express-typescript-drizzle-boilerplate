# Express TypeScript Drizzle Boilerplate

A production-ready REST API boilerplate built with modern technologies and best practices.

## 🚀 Features

- **Framework**: Express 4.x with TypeScript 5.x
- **Database**: PostgreSQL 16 with Drizzle ORM (type-safe SQL ORM)
- **Validation**: Zod for runtime type validation
- **Testing**: Vitest for fast unit and integration tests
- **Documentation**: Swagger UI + Scalar for modern API docs
- **Cache**: Redis (local) / Upstash Redis (production)
- **Containerization**: Docker & Docker Compose
- **Deployment**: Vercel-ready serverless functions
- **Security**: Helmet, CORS, Rate limiting
- **Authentication**: JWT with access & refresh tokens
- **Database Migrations**: Drizzle Kit
- **Code Quality**: ESLint, Prettier, Husky

## 📋 Prerequisites

- Node.js >= 20.0.0
- npm >= 10.0.0
- PostgreSQL 16 (or Docker)
- Redis (optional, for caching)

## 🛠️ Installation

### Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd express-typescript-drizzle-boilerplate
```

2. **Install dependencies**
```bash
npm install
```

3. **Setup environment variables**
```bash
cp .env.example .env
```

Edit `.env` with your configuration:
```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/app_db"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-super-secret-jwt-key-min-32-chars"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-min-32-chars"
```

4. **Setup database**

Option A: Using Docker
```bash
docker-compose up -d postgres redis
```

Option B: Local PostgreSQL
- Install PostgreSQL 16
- Create database: `createdb app_db`

5. **Run migrations**
```bash
npm run db:generate
npm run db:migrate
```

6. **Seed database**
```bash
npm run db:seed
```

7. **Start development server**
```bash
npm run dev
```

Server will be running at:
- API: http://localhost:3000
- Swagger Docs: http://localhost:3000/api-docs
- Scalar Docs: http://localhost:3000/docs
- Health Check: http://localhost:3000/health

### Docker Development

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop all services
docker-compose down
```

Access services:
- API: http://localhost:3000
- PgAdmin: http://localhost:5050 (admin@admin.com / admin)
- Redis Commander: http://localhost:8081

## 📚 API Documentation

### Interactive Documentation
- **Swagger UI**: http://localhost:3000/api-docs
- **Scalar**: http://localhost:3000/docs (Modern, faster alternative)

### Authentication Endpoints

```
POST   /api/v1/auth/register   - Register new user
POST   /api/v1/auth/login      - Login
POST   /api/v1/auth/refresh    - Refresh access token
POST   /api/v1/auth/logout     - Logout
GET    /api/v1/auth/me         - Get current user
```

### Users Endpoints (Admin only)

```
GET    /api/v1/users           - Get all users (paginated)
GET    /api/v1/users/:id       - Get user by ID
PATCH  /api/v1/users/:id       - Update user
DELETE /api/v1/users/:id       - Delete user
```

### Todos Endpoints

```
POST   /api/v1/todos           - Create todo
GET    /api/v1/todos           - Get all todos (filtered, paginated)
GET    /api/v1/todos/:id       - Get todo by ID
PATCH  /api/v1/todos/:id       - Update todo
DELETE /api/v1/todos/:id       - Delete todo
POST   /api/v1/todos/bulk      - Bulk create todos
DELETE /api/v1/todos/bulk      - Bulk delete todos
GET    /api/v1/todos/stats     - Get todos statistics
```

## 🧪 Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:ui

# Run tests once
npm run test:run

# Generate coverage report
npm run test:coverage
```

## 🗄️ Database Management

### Migrations

```bash
# Generate migration from schema changes
npm run db:generate

# Run migrations
npm run db:migrate

# Push schema to database (development only)
npm run db:push

# Open Drizzle Studio (visual database browser)
npm run db:studio
```

### Seeding

```bash
# Seed database with sample data
npm run db:seed

# Reset database and reseed
npm run db:reset && npm run db:migrate && npm run db:seed
```

## 🚢 Deployment

### Vercel

1. **Install Vercel CLI**
```bash
npm i -g vercel
```

2. **Setup Database** (Choose one)
   - [Neon](https://neon.tech/) (Recommended)
   - [Supabase](https://supabase.com/)
   - [Railway](https://railway.app/)

3. **Setup Redis** (Production)
   - [Upstash Redis](https://upstash.com/) (Recommended)

4. **Deploy**
```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod
```

5. **Environment Variables**

Add these in Vercel dashboard:
```
DATABASE_URL=postgresql://...
UPSTASH_REDIS_URL=https://...
UPSTASH_REDIS_TOKEN=...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
```

### Docker Production

```bash
# Build image
docker build -t express-api .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL=postgresql://... \
  -e REDIS_URL=redis://... \
  express-api
```

## 📁 Project Structure

```
src/
├── modules/              # Feature modules
│   ├── auth/            # Authentication module
│   ├── todos/           # Todos module
│   └── users/           # Users module
├── db/                  # Database
│   ├── schema/         # Drizzle schemas
│   ├── migrations/     # Auto-generated migrations
│   ├── seed.ts         # Seeding script
│   └── migrate.ts      # Migration runner
├── lib/                # Shared libraries
│   ├── middlewares/    # Express middlewares
│   ├── utils/          # Utility functions
│   ├── errors/         # Error classes
│   └── cache/          # Cache helpers
├── config/             # Configuration
│   ├── env.ts          # Environment validation
│   ├── database.ts     # Database connection
│   ├── redis.ts        # Redis connection
│   └── swagger.ts      # API documentation
├── types/              # TypeScript types
├── app.ts              # Express app setup
└── server.ts           # Server entry point
```

## 🔐 Authentication

The API uses JWT (JSON Web Tokens) for authentication:

1. Register or login to get access & refresh tokens
2. Include access token in requests: `Authorization: Bearer <token>`
3. Access tokens expire in 7 days (configurable)
4. Use refresh token to get new access token

### Example Request

```bash
# Register
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"User123!","name":"John Doe"}'

# Login
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"User123!"}'

# Use token
curl -X GET http://localhost:3000/api/v1/todos \
  -H "Authorization: Bearer <your-access-token>"
```

## 🧰 Development Tools

### Drizzle Studio

Visual database browser:
```bash
npm run db:studio
```

### Database GUI (Docker)

PgAdmin is available at http://localhost:5050
- Email: admin@admin.com
- Password: admin

### Redis GUI (Docker)

Redis Commander is available at http://localhost:8081

## 📝 Scripts Reference

```bash
# Development
npm run dev              # Start dev server with hot reload
npm run build            # Build for production
npm start                # Start production server

# Testing
npm test                 # Run tests in watch mode
npm run test:run         # Run tests once
npm run test:coverage    # Generate coverage report

# Database
npm run db:generate      # Generate migration
npm run db:migrate       # Run migrations
npm run db:push          # Push schema (dev only)
npm run db:studio        # Open Drizzle Studio
npm run db:seed          # Seed database
npm run db:reset         # Reset database

# Docker
npm run docker:up        # Start all containers
npm run docker:down      # Stop all containers
npm run docker:logs      # View app logs

# Code Quality
npm run lint             # Lint code
npm run lint:fix         # Fix linting errors
npm run format           # Format code
npm run type-check       # Check TypeScript types
```

## 🔒 Security

- **Helmet**: Security headers
- **CORS**: Configurable cross-origin requests
- **Rate Limiting**: 100 requests per 15 minutes
- **JWT**: Secure authentication
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Zod schemas
- **SQL Injection**: Protected by Drizzle ORM
- **XSS**: Sanitized inputs

## 🚦 Test Credentials

After seeding, use these credentials:

```
Admin:
  Email: admin@example.com
  Password: Admin123!

Users:
  Email: user1@example.com
  Password: User1123!

  Email: user2@example.com
  Password: User2123!

  ... (user3-5)
```

## 📄 License

MIT

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For issues and questions, please create an issue in the repository.
