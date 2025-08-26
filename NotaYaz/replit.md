# Music Notation Teaching Application

## Overview

This is a full-stack music notation teaching application built with React, TypeScript, and Express.js. The application provides an interactive music education platform where users can learn and practice music notation by placing musical elements on staff lines, playing back compositions, and receiving real-time feedback. The app features a drag-and-drop interface for musical elements, audio playback capabilities using Web Audio API, and a comprehensive UI built with shadcn/ui components.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Custom React hooks (`useMusicState`, `useAudioPlayer`) for managing musical notation state and audio playback
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS custom properties for theming and responsive design
- **Query Management**: TanStack React Query for server state management and API interactions

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL)
- **API Structure**: RESTful API with routes prefixed under `/api`
- **Session Management**: In-memory storage with extensible interface for future database integration
- **Development**: Hot reload with Vite integration for seamless development experience

### Data Storage Solutions
- **Primary Database**: PostgreSQL via Neon Database for production data
- **ORM**: Drizzle ORM with TypeScript support for schema definition and migrations
- **Session Storage**: connect-pg-simple for PostgreSQL-backed session storage
- **Schema Management**: Shared schema definitions between client and server using Zod for validation

### Authentication and Authorization
- **User Management**: Basic user schema with username/password authentication
- **Session Handling**: Express sessions with PostgreSQL storage backend
- **Validation**: Zod schemas for input validation and type safety
- **Storage Interface**: Abstracted storage interface allowing for easy switching between in-memory and database storage

### Musical Features Architecture
- **Staff Management**: Multi-staff system supporting treble and bass clefs
- **Element Placement**: Drag-and-drop system for placing musical notes, time signatures, and clefs
- **Audio Engine**: Web Audio API integration for real-time audio synthesis and playback
- **Tempo Control**: Adjustable tempo settings for playback with BPM control
- **Measure Validation**: Real-time validation of musical measure completeness based on time signatures

### External Dependencies

- **Database**: Neon Database (serverless PostgreSQL) for production data storage
- **UI Framework**: Radix UI primitives for accessible component foundations
- **Fonts**: Google Fonts integration (Inter, DM Sans, Fira Code, Geist Mono, Architects Daughter)
- **Development Tools**: Replit integration for development environment and error handling
- **Audio Processing**: Web Audio API (native browser API) for sound synthesis and playback
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **Validation**: Zod for schema validation and type inference
- **Date Handling**: date-fns for date manipulation utilities