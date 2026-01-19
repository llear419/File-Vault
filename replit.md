# FlyingStudio22 - File Storage Application

## Overview

FlyingStudio22 is a file storage and management application that allows users to view and download files hosted on a local server. The application has two main sections: a photo gallery (Home) and a document manager (Drive X). Uploads are disabled for public traffic; files are managed directly on the server filesystem with metadata tracked in a PostgreSQL database.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS custom properties for theming
- **Animations**: Framer Motion for page transitions and entry animations
- **File Uploads**: react-dropzone for drag-and-drop functionality

The frontend follows a pages-based structure with shared components and custom hooks. Path aliases are configured (`@/` for client/src, `@shared/` for shared code).

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Build Tool**: Custom build script using esbuild for server, Vite for client
- **File Storage**: Multer middleware saving to `uploads/` directory on disk
- **API Design**: RESTful endpoints with centralized route definitions in `shared/routes.ts`

The server handles multipart file uploads with a 50MB size limit. Files are stored with unique timestamped names to prevent collisions.

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema Location**: `shared/schema.ts`
- **Migrations**: Drizzle Kit with migrations stored in `migrations/` directory
- **File Metadata**: Tracks fileName, originalName, mimeType, size, category, and createdAt

The database stores file metadata while actual file content is stored on the filesystem in the `uploads/` directory.

### Shared Code Pattern
The `shared/` directory contains code used by both frontend and backend:
- `schema.ts`: Database schema definitions and Zod validation schemas
- `routes.ts`: API route definitions with path patterns and response schemas

This pattern enables type-safe API contracts between client and server.

### Build Configuration
- Development: Vite dev server with HMR, proxied through Express
- Production: Client built with Vite to `dist/public/`, server bundled with esbuild to `dist/index.cjs`
- Server dependencies are selectively bundled to optimize cold start times

### Kamatera Hosting Configuration
When deploying to Kamatera:
1. Set `DRIVE_X_PATH` environment variable to the directory containing your DriveX documents (e.g., `/mnt/storage/DriveX`).
2. Set `GALLERY_PATH` environment variable to the directory containing your Gallery photos (e.g., `/mnt/storage/Gallery`).
3. Ensure the service user has read permissions for these directories.
4. The application will serve files directly from these paths.
- **PostgreSQL**: Primary database (requires `DATABASE_URL` environment variable)
- **Drizzle ORM**: Type-safe database queries and schema management
- **connect-pg-simple**: PostgreSQL session store (available but session auth not currently implemented)

### Frontend Libraries
- **Radix UI**: Accessible, unstyled component primitives for all UI elements
- **TanStack React Query**: Data fetching and caching
- **date-fns**: Date formatting in file lists
- **Framer Motion**: Animation library
- **react-dropzone**: File upload zone handling

### Development Tools
- **Vite**: Frontend build tool and dev server
- **esbuild**: Server bundling
- **Tailwind CSS**: Utility-first styling
- **TypeScript**: Type checking across the entire codebase

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Error overlay in development
- **@replit/vite-plugin-cartographer**: Development tooling
- **@replit/vite-plugin-dev-banner**: Development environment indicator