# WixMix API

WixMix API Backend - Task Management Platform for Web3 Community Engagement

## Features

- ✅ Task management (create, discover, accept, submit, challenge)
- ✅ User authentication with Web3 wallet signatures
- ✅ Community owner registration and earnings management
- ✅ Comprehensive API documentation with Swagger
- ✅ PostgreSQL database with Prisma ORM
- ✅ Zod validation for all inputs
- ✅ Docker support for easy deployment
- ✅ TypeScript for type safety

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Database**: PostgreSQL 16
- **ORM**: Prisma
- **Validation**: Zod
- **Documentation**: Swagger/OpenAPI
- **Authentication**: JWT
- **Language**: TypeScript

## Quick Start

### Prerequisites

- Node.js 20+
- PostgreSQL 16+ (or use Docker)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/wixmix-api.git
cd wixmix-api
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

4. Run database migrations:
```bash
npx prisma migrate dev
```

5. Start the development server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Docker Deployment

1. Build and start all services:
```bash
docker-compose up -d
```

2. Run database migrations:
```bash
docker-compose exec api npx prisma migrate deploy
```

3. The API will be available at `http://localhost:3000`

## API Documentation

Once the server is running, visit:
- Swagger UI: `http://localhost:3000/api-docs`
- OpenAPI JSON: `http://localhost:3000/api-docs.json`

## API Endpoints

### Health
- `GET /api/v1/health` - Health check
- `GET /api/v1/health/detailed` - Detailed health information

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user

### Users
- `GET /api/v1/users/me` - Get current user
- `GET /api/v1/users/me/tasks` - Get my tasks

### Tasks
- `GET /api/v1/tasks` - List tasks (with filters)
- `POST /api/v1/tasks` - Create new task
- `GET /api/v1/tasks/:id` - Get task details
- `POST /api/v1/tasks/:id/accept` - Accept task
- `POST /api/v1/tasks/:id/submit` - Submit task completion
- `POST /api/v1/tasks/:id/challenge` - Challenge task

### Communities
- `POST /api/v1/communities/register` - Register community
- `GET /api/v1/communities/me` - Get my community
- `GET /api/v1/communities/earnings` - Get earnings stats
- `POST /api/v1/communities/withdraw` - Withdraw earnings

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 3000 |
| `NODE_ENV` | Environment | development |
| `DATABASE_URL` | PostgreSQL connection URL | - |
| `JWT_SECRET` | JWT signing secret | - |
| `JWT_EXPIRES_IN` | JWT expiration | 7d |
| `CORS_ORIGIN` | Allowed CORS origin | * |

## Project Structure

```
wixmix-api/
├── src/
│   ├── controllers/    # Route controllers
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── types/          # TypeScript types & validation
│   ├── utils/          # Utility functions
│   └── index.ts        # Entry point
├── prisma/
│   ├── schema.prisma   # Database schema
│   └── migrations/     # Database migrations
├── docker-compose.yml  # Docker services
├── Dockerfile          # API container
└── README.md           # This file
```

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run db:migrate` - Run database migrations
- `npm run db:generate` - Generate Prisma client
- `npm run db:studio` - Open Prisma Studio

## License

MIT

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
