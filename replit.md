# Workflow Editor Application

## Overview

This is a modern web application for creating and managing AI workflow diagrams using a visual drag-and-drop interface. The application allows users to build complex workflows by connecting different types of blocks (agents, functions, API calls, etc.) in a canvas-based editor. It features a comprehensive component library, real-time editing capabilities, and a clean, modern UI built with React and shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Build Tool**: Vite for fast development and optimized builds
- **UI Framework**: shadcn/ui components built on Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom CSS variables for theming support
- **State Management**: Zustand for workflow state management with clean, immutable updates
- **Routing**: Wouter for lightweight client-side routing
- **Data Fetching**: TanStack Query (React Query) for server state management and caching

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for REST API endpoints
- **Language**: TypeScript with ES modules for consistent type safety across the stack
- **API Design**: RESTful endpoints following conventional patterns (/api/workflows)
- **Request Handling**: Express middleware for JSON parsing, error handling, and request logging
- **Development Setup**: Hot module replacement via Vite integration for seamless development

### Data Storage Solutions
- **Database**: PostgreSQL configured via Drizzle ORM for type-safe database operations
- **ORM**: Drizzle with Zod integration for runtime validation and type inference
- **Connection**: Neon Database serverless connection for scalable PostgreSQL hosting
- **Schema Management**: Centralized schema definitions in shared directory for client/server consistency
- **Development Storage**: In-memory storage implementation for rapid prototyping and testing

### Component Architecture
- **Canvas System**: Custom workflow canvas with zoom, pan, and drag-drop functionality
- **Block System**: Modular block types (agent, function, api, condition, router, evaluator, response, webhook)
- **Sidebar Panels**: Component library for dragging new blocks and properties panel for configuration
- **State Management**: Centralized workflow store managing canvas state, block positions, and connections

### Form Handling and Validation
- **Form Library**: React Hook Form with Zod resolvers for type-safe form validation
- **Schema Validation**: Zod schemas shared between client and server for consistent validation
- **UI Components**: Form components integrated with shadcn/ui for consistent styling

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database connection for scalable data storage
- **drizzle-orm**: Type-safe ORM with PostgreSQL dialect for database operations
- **drizzle-zod**: Integration between Drizzle and Zod for schema validation
- **@tanstack/react-query**: Server state management with caching and synchronization

### UI and Styling Dependencies
- **@radix-ui/***: Complete set of accessible UI primitives for components
- **tailwindcss**: Utility-first CSS framework with custom design system
- **class-variance-authority**: Type-safe variant generation for component styling
- **lucide-react**: Consistent icon library for the interface

### Development and Build Tools
- **vite**: Fast build tool with hot module replacement
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay for debugging
- **tsx**: TypeScript execution for development server
- **esbuild**: Fast bundling for production builds

### Form and Validation
- **react-hook-form**: Performant form handling with minimal re-renders
- **@hookform/resolvers**: Zod integration for form validation
- **zod**: Runtime type validation and schema definition

### Utility Libraries
- **date-fns**: Date manipulation and formatting utilities
- **clsx** and **tailwind-merge**: Conditional className utilities for dynamic styling
- **wouter**: Lightweight routing solution for single-page application navigation