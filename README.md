# Tavola Web

<div align="center">

**The web app for Tavola, a multi-tenant hospitality platform for restaurants and bars.**

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License](https://img.shields.io/badge/License-Proprietary-red?style=flat)]()

</div>

---

## Overview

Tavola Web is the browser side of the Tavola platform. One application serves everyone who
works with a venue, and its guests:

- **Venue staff** run the day from the workspace: menu, tables, orders, kitchen and bar
  tickets, guest calls, invoices, loyalty and staff.
- **Platform operators** manage venues, packages and subscriptions from a separate console
  at `/admin`, with its own sign-in.
- **Guests** scan the QR code on their table to read the menu and call a waiter, without
  installing anything or creating an account.
- **Visitors** get the public site: landing page, pricing, help, contact and legal pages.

The app talks to the [Tavola backend API](https://github.com/Elissa-DI/tavola). The AI
assistant is a separate service, [tavola-ai](https://github.com/Elissa-DI/tavola-ai), and is
not connected to this app yet.

---

## Table of Contents

- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Key Features](#key-features)
- [Pages Overview](#pages-overview)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Authentication](#authentication)
- [Development Workflow](#development-workflow)
- [Roadmap](#roadmap)

---

## Architecture

The code is organised **by feature**, and every feature uses the same layers:

```
Browser URL
     │
     ▼
┌─────────────┐
│    Route    │  ← Thin file: page title, access check, picks the screen
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Screen    │  ← Components, tables, forms (zod validation), dialogs
└──────┬──────┘
       │
       ▼
┌─────────────┐
│    Hook     │  ← TanStack Query: caching, refetching, mutations
└──────┬──────┘
       │
       ▼
┌─────────────┐
│   Service   │  ← Typed API calls through the shared axios clients
└──────┬──────┘
       │
       ▼
┌─────────────┐
│ Tavola API  │  ← Go backend: REST under /api/v1, WebSocket at /api/v1/ws
└─────────────┘
```

Server data lives in TanStack Query. Redux Toolkit holds only the session and interface
preferences. The backend decides what each user may do; the app hides what they can't use.

---

## Project Structure

```
tavola-web/
├── public/                          # Static files (favicon, icons)
│
├── src/
│   ├── main.tsx                     # Entry point: providers + router
│   ├── routes/                      # File-based routes (URL = file name)
│   │   ├── _authenticated/          # Venue workspace (sign-in required)
│   │   ├── admin/                   # Platform console
│   │   └── v.$slug*.tsx             # Guest pages opened from a table QR code
│   │
│   ├── features/                    # One folder per module
│   │   ├── auth/                    # Sign-in, MFA, passwords, sessions
│   │   ├── dashboard/               # Venue overview and revenue chart
│   │   ├── menu/  tables/  stations/
│   │   ├── orders/                  # Orders, tickets, guest calls
│   │   ├── invoices/  loyalty/
│   │   ├── staff/  subscription/  notifications/
│   │   ├── guest/                   # QR menu and call-a-waiter
│   │   ├── platform/                # Operator console
│   │   └── marketing/               # Public site
│   │
│   ├── components/                  # Shared UI
│   │   ├── ui/                      # shadcn/ui primitives
│   │   ├── data-table/              # The one table used by every listing
│   │   ├── stats/                   # The one stat card used by every listing
│   │   └── confirm-dialog.tsx       # Confirmation before destructive actions
│   │
│   ├── config/                      # Env access and axios clients
│   ├── lib/                         # Access control, realtime, token refresh, helpers
│   ├── providers/                   # Auth, query and theme providers
│   ├── store/                       # Redux store and typed hooks
│   └── styles/                      # Design tokens (light and dark)
│
├── .env.example                     # Environment variable template
├── tailwind.config.ts
├── vite.config.ts
└── package.json
```

A feature folder normally contains `api/`, `hooks/`, `interfaces/`, `schemas/`, `table/` and
`components/`, plus an `index.ts` that exports what other features may use.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| Language | TypeScript 5.6 | Typed application code |
| UI library | React 18.3 | Components |
| Build tool | Vite 6 | Dev server and production build |
| Routing | TanStack Router | File-based, type-safe routes with code splitting |
| Server state | TanStack Query 5 | Fetching, caching, mutations |
| Client state | Redux Toolkit + redux-persist | Session and interface preferences |
| Tables | TanStack Table 8 | Sorting, search and pagination |
| Forms | react-hook-form + zod | Form state and validation |
| HTTP | axios | API clients with automatic token refresh |
| Realtime | WebSocket | Live notifications |
| Styling | Tailwind CSS 3 + shadcn/ui (Radix) | Design system and accessible primitives |
| Charts | Recharts | Dashboard charts |
| Icons | lucide-react | Icon set |
| QR codes | qrcode.react | Table QR codes |

---

## Key Features

### Venue Workspace
- **Dashboard** with the day's activity, and revenue for users allowed to see reports.
- **Menu**: categories and items with options, allergens and dietary tags.
- **Tables and stations**: table states, printable QR codes, kitchen and bar stations.
- **Orders**: order builder, station tickets, serve timing and guest calls.
- **Invoices**: charges, payments, refunds, voids and PDF receipts.
- **Loyalty**: programs, promotions, guest profiles and rewards.
- **Staff**: invitations, roles built from permissions, suspend and remove.
- **Subscription**: the venue's package, with a switch for each included module.

### Platform Console
- Create venues and their owner accounts, and change a venue's status.
- Build packages from the feature catalog and manage each venue's subscription.

### Guest Pages
- Live menu for the venue, with allergen and dietary information.
- Call a waiter from the table, with an optional note.

### Notifications
- Delivered live over a WebSocket, with an unread count in the header.
- Each notification links to the page it is about.

### Interface
- Every listing has stat cards, search, pagination and a clear main action.
- Skeleton screens while loading, and confirmation before destructive actions.
- Light and dark themes, and layouts that work on phones.

---

## Pages Overview

### Public
```
/                         Landing page
/about  /pricing  /help  /contact  /privacy  /terms
```

### Guest
```
/v/:slug                  Venue menu
/v/:slug/t/:code          Menu for one table, with call-a-waiter
```

### Account access
```
/sign-in
/forgot-password
/reset-password
/set-password             First password, from an invitation email
/verify-email
```

### Venue workspace (sign-in required)
```
/dashboard
/menu
/tables
/stations
/orders                   Also /orders/new and /orders/:orderId
/calls
/invoices                 Also /invoices/:invoiceId
/loyalty
/staff
/subscription
/notifications
/settings                 Profile, security and sessions
```

### Platform console (operator sign-in required)
```
/admin/login
/admin
/admin/venues             Also /admin/venues/:venueId
/admin/packages           Also /admin/packages/:packageId
/admin/subscriptions
```

---

## Getting Started

### Prerequisites

- Node.js 22+
- [pnpm](https://pnpm.io/) 10+
- The [Tavola backend](https://github.com/Elissa-DI/tavola) running on `http://localhost:8080`

### Installation

```bash
# Clone the repository
git clone https://github.com/Elissa-DI/tavola-web.git
cd tavola-web

# Install dependencies
pnpm install

# Copy and configure environment variables
cp .env.example .env

# Start the development server
pnpm dev
```

The app opens on `http://localhost:5173`. In development, calls to `/api` are forwarded to the
backend, so no CORS setup is needed.

There is no public sign-up. Sign in at `/admin/login` with the platform admin created by the
backend, create a venue, and its owner receives an email to set a password.

### Build for Production

```bash
pnpm build        # Type-checks, then builds into ./dist
pnpm preview      # Serve the build locally
```

`dist/` is a static site. Host it anywhere that can send unknown paths to `index.html`.

---

## Environment Variables

All settings are in [`.env.example`](.env.example), with a comment for each one. Copy that file
to `.env` and change the values to match your setup:

```bash
cp .env.example .env
```

Everything here ends up in the browser, so never put a secret in it.

---

## Authentication

The app has **two separate sign-ins**, one for venue users and one for platform operators. A
session in one gives no access to the other.

- Access tokens are short-lived and refreshed automatically in the background.
- The backend replaces the refresh token on every use, so the app makes sure only one refresh
  runs at a time, even with several tabs open.
- Two-factor sign-in is supported with an authenticator app and recovery codes.
- Users can review their active sessions and sign out of any of them.
- Google and Apple buttons appear only when their client IDs are configured.

Pages and actions follow the permissions sent by the backend, which enforces them on every
request.

---

## Development Workflow

```bash
pnpm dev            # Dev server with hot reload
pnpm typecheck      # TypeScript only
pnpm lint           # ESLint
pnpm build          # Type-check and production build
pnpm preview        # Serve the production build
```

### Code Conventions

- Files use `kebab-case`: `order-detail.tsx`, `use-orders.ts`.
- Route files stay thin; screens and logic live in `src/features`.
- Never call axios directly: use the shared clients from `src/config/axios.config.ts`.
- Query keys come from `src/lib/query-keys.ts`, never from inline arrays.
- Use the shared table, stat card, page header and confirm dialog instead of new ones.
- Colours come from the design tokens, never from hex values, and must work in both themes.
- Every screen handles loading (skeletons), empty and error states.
- API fields stay in `snake_case`, and money is an integer in minor units (`*_cents`).

---

## Roadmap

- **Public site and authentication** ✅ Landing and information pages, sign-in, MFA, sessions.
- **Venue workspace** ✅ Menu, tables, stations, orders, invoices, loyalty, staff, subscription.
- **Platform console** ✅ Venues, packages, subscriptions.
- **Guest QR pages** ✅ Menu and call-a-waiter.
- **Live notifications** ✅ WebSocket delivery with links to the right page.
- **AI assistant** Menu chat for guests, using [tavola-ai](https://github.com/Elissa-DI/tavola-ai).
- **Reporting** Deeper reports beyond the dashboard.

---

## Contributing

This is a proprietary project. Contributions are by invitation only. Please follow the code
conventions above and make sure `pnpm lint` and `pnpm build` pass before submitting a pull
request.

## 👥 Contributors
- **Elissa DUSABE IRADUKUNDA**
  - **LinkedIn**: [https://www.linkedin.com/in/elissa-dusabe-415161256/](https://www.linkedin.com/in/elissa-dusabe-415161256/)
  - **GitHub**: [https://github.com/Elissa-DI](https://github.com/Elissa-DI)

---

## License

This project is proprietary software. All rights reserved.
