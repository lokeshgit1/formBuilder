# FormFlow - Form Builder & Response Management Application

## Overview

FormFlow is an enterprise-grade form builder and response management application that enables users to create custom forms, share them via links, and analyze responses through tables and charts. The application follows a Material Design-inspired aesthetic with Linear's typography discipline, emphasizing clarity, efficiency, and professional polish for productivity-focused workflows.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18+ with TypeScript for type-safe component development
- Vite as the build tool and development server
- Client-side routing using Wouter for lightweight navigation
- Path aliases configured for clean imports (`@/`, `@shared/`, `@assets/`)

**State Management & Data Fetching**
- TanStack React Query (v5) for server state management with infinite stale time
- Custom `queryClient` with configured defaults for API communication
- No authorization requirement (401 responses throw errors by default)
- Form state managed through React Hook Form with Zod validation

**UI Component System**
- Shadcn/ui component library (New York style) with Radix UI primitives
- Tailwind CSS for styling with custom design tokens
- Design system variables for theme customization (light/dark modes)
- Custom spacing units: 2, 3, 4, 6, 8, 12, 16 following Linear-inspired discipline
- Typography hierarchy using Inter font family (H1-H4, body, small, tiny)

**Key Design Decisions**
- Single-column form builder for clarity
- Responsive grid layouts for dashboard cards (1/2/3 columns)
- Container max-widths: 7xl for dashboard, 4xl for form builder, 2xl for modals
- Custom border radius values (9px/6px/3px)
- Hover/active elevation states for interactive elements
- Professional neutral color scheme with accent colors for CTAs

### Backend Architecture

**Server Framework**
- Express.js with TypeScript for the REST API
- HTTP server creation for potential WebSocket support
- Custom middleware for request logging with JSON response capture
- Raw body preservation for webhook verification support

**API Design Pattern**
- RESTful endpoints under `/api` prefix
- Standard HTTP methods (GET, POST, PATCH, DELETE)
- JSON request/response format
- Validation using Zod schemas before database operations
- Consistent error responses with status codes and messages

**Storage Abstraction**
- `IStorage` interface defining all data operations
- `MemStorage` in-memory implementation for development/testing
- Designed to swap with database implementation (Drizzle ORM ready)
- Supports forms CRUD and responses creation/retrieval

**Data Models**
- Forms: title, description, fields (JSON array), timestamps
- Responses: formId reference, data (JSON object), timestamp
- FormFields: id, type (text/select/checkbox), label, required flag, options
- UUID generation for entity IDs

### External Dependencies

**Database & ORM**
- Drizzle ORM (v0.39.1) configured for PostgreSQL dialect
- Neon Database serverless driver for connection pooling
- Migration system configured (output to `./migrations`)
- Schema definition using Drizzle's PostgreSQL column types (pgTable)
- Zod integration via drizzle-zod for schema validation

**UI Component Dependencies**
- Radix UI primitives for accessible components (dialog, dropdown, select, etc.)
- Embla Carousel for potential slideshow features
- Lucide React for consistent iconography
- Class Variance Authority (CVA) for variant-based component styling
- CMDK for command palette functionality
- date-fns for timestamp formatting

**Development Tools**
- Vite plugins: React, runtime error overlay, Replit-specific tooling
- ESBuild for server bundle production builds
- PostCSS with Tailwind and Autoprefixer
- TSX for TypeScript execution in development

**Third-Party Services**
- Google Fonts CDN for Inter and JetBrains Mono typography
- No authentication provider (open form submission model)
- No email service integration
- No file upload service (forms are definition-only)

**Chart & Visualization**
- Recharts library for response analytics
- Bar charts for select field response distribution
- Table views for raw response data inspection
- Date formatting with date-fns for timestamps