# Cargo Tracking Platform

A scalable cargo tracking platform for China → Mongolia logistics operations.

## Architecture

This is a **monorepo** built with:
- **Turborepo** - Build orchestration
- **pnpm** - Package management with workspaces

### Structure

```
cargo/
├── apps/
│   ├── frontend/     # React + TypeScript + Vite
│   └── backend/      # Node.js + Express + TypeScript
├── packages/
│   └── shared/       # Shared types, enums, utilities
├── package.json      # Root workspace config
├── pnpm-workspace.yaml
└── turbo.json        # Turborepo config
```

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 8+
- PostgreSQL 14+

### Installation

1. **Install dependencies**
```bash
pnpm install
```

2. **Configure environment**
```bash
# Copy env template
cp .env.example .env

# Edit with your values:
# DATABASE_URL="postgresql://user:password@localhost:5432/cargo"
# JWT_SECRET="your-super-secret-key"
```

3. **Setup database**
```bash
# Generate Prisma client & run migrations
cd apps/backend
pnpm prisma migrate dev

# Seed with sample data
pnpm prisma db seed
```

4. **Start development**
```bash
# From root - starts all apps
pnpm dev
```

### Access

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3001

### Default Admin User
- Email: `admin@cargo.mn`
- Password: `admin123`

## Core Features

### Package Tracking
- Users register packages with external courier tracking numbers
- Packages progress through stages: Registered → In Transit → Delivered

### Master Shipments
- Admins consolidate packages into truck shipments
- Package statuses inherit from master shipment status
- Full tracking timeline with timestamps

### Status Flow

**Package Status**:
```
REGISTERED → PROCESSING → IN_WAREHOUSE → LOADED → 
IN_TRANSIT → CUSTOMS → OUT_FOR_DELIVERY → DELIVERED
```

**Master Shipment Status**:
```
PREPARING → LOADING → DEPARTED → IN_TRANSIT → 
CUSTOMS → ARRIVED → COMPLETED
```

### Status Inheritance
When a master shipment status changes, all assigned packages automatically update:
- `PREPARING` → packages stay `IN_WAREHOUSE`
- `LOADING` → packages become `LOADED`
- `DEPARTED` → packages become `IN_TRANSIT`
- `CUSTOMS` → packages become `CUSTOMS`
- `ARRIVED` → packages become `OUT_FOR_DELIVERY`

## Tech Stack

### Backend
- **Express.js** - HTTP framework
- **Prisma** - Database ORM
- **PostgreSQL** - Primary database
- **JWT** - Authentication
- **Zod** - Request validation
- **bcryptjs** - Password hashing

### Frontend
- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **TailwindCSS** - Styling
- **React Query** - Server state
- **Zustand** - Client state
- **React Router** - Navigation
- **React Hook Form** - Form handling

### Shared Package
- Type definitions
- Enums for status, roles, routes
- Status color/label mappings
- Utility functions

## API Endpoints

### Auth
- `POST /api/v1/auth/register` - Register user
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user

### Packages (User)
- `GET /api/v1/packages` - List user packages
- `POST /api/v1/packages` - Create package
- `GET /api/v1/packages/:id` - Get package detail
- `GET /api/v1/packages/:id/timeline` - Get tracking timeline

### Admin
- `GET /api/v1/admin/stats` - Dashboard statistics
- `GET /api/v1/admin/packages` - All packages
- `PATCH /api/v1/admin/packages/:id/status` - Update package status
- `POST /api/v1/admin/packages/:id/receive` - Mark package received
- `GET /api/v1/admin/shipments` - All shipments
- `POST /api/v1/admin/shipments` - Create shipment
- `PATCH /api/v1/admin/shipments/:id/status` - Update shipment status

## Scripts

```bash
# Development
pnpm dev              # Start all apps
pnpm dev --filter=frontend  # Start only frontend
pnpm dev --filter=backend   # Start only backend

# Build
pnpm build            # Build all packages

# Lint
pnpm lint             # Lint all packages

# Clean
pnpm clean            # Remove build artifacts
```

## Contributing

1. Create feature branch from `main`
2. Make changes
3. Run `pnpm lint` and `pnpm build`
4. Submit PR

## License

MIT
