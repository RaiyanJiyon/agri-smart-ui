# 🌾 Agri-Smart Frontend

[![Continuous Integration](https://github.com/RaiyanJiyon/agri-smart-ui/actions/workflows/ci.yml/badge.svg)](https://github.com/RaiyanJiyon/agri-smart-ui/actions/workflows/ci.yml)
[![Node.js Version](https://img.shields.io/badge/node-22.x-brightgreen.svg)](https://nodejs.org/)
[![pnpm Version](https://img.shields.io/badge/pnpm-11.1.2-blue.svg)](https://pnpm.io/)

> The Next.js web application for Agri-Smart, an AI-powered farming platform. It provides a public product site and interfaces for farmer accounts, farm management, crop recommendations, disease detection, an AI farming assistant, and administration.

## 🔗 Quick Links

- **GitHub Repository:** https://github.com/RaiyanJiyon/agri-smart-ui
- **Backend API:** https://agri-smart-api-meud.onrender.com/
- **API Documentation:** https://agri-smart-api-meud.onrender.com/api/v1/docs
- **Architecture Guide:** [`docs/frontend-architecture.md`](./docs/frontend-architecture.md)
- **API Integration Contract:** [`docs/api-integration-contract.md`](./docs/api-integration-contract.md)

> **Deployment note:** The API is hosted on Render's Free tier and may take a short time to wake up after a period of inactivity.

---

## 📌 Project Overview

Agri-Smart Frontend is the web interface for the Agri-Smart agricultural platform. It is built with the Next.js App Router and organized by product feature, with shared API transport, authentication state, and reusable UI components.

The app includes a public landing page, account and recovery flows, farmer workspace screens, and a separate admin area. It communicates with the Agri-Smart REST API and uses TanStack Query for server data and Zustand for client-side authentication state.

### Core Engineering Focus

- Feature-oriented application structure
- Server-first Next.js App Router with focused client components
- Typed API integration and centralized error handling
- Shared authentication and token-refresh handling
- Form validation with Zod and React Hook Form
- Consistent UI primitives and responsive layouts
- CI checks for formatting, linting, type checking, and production builds

---

## ✨ Features & Screens

- **🌱 Public Landing Page:** Product introduction, feature highlights, newsroom, testimonials, and calls to action.
- **🔐 Account Access:** Registration, login, email verification, forgot-password, and reset-password screens.
- **📊 Farmer Workspace:** Dashboard, farm management, profile, crop recommendation, disease detection, and AI assistant areas.
- **🤖 AI Farming Tools:** Interfaces for crop guidance, image-based plant disease diagnosis, and farming assistance.
- **🛡️ Administration:** Dedicated admin area with dashboard, user, activity, and AI usage pages.
- **🔌 API Integration:** Shared request client handles credentials, bearer tokens, response envelopes, API errors, and authenticated token refresh.

## 🔑 Demo Account

Use this pre-created account to explore the application without registering or waiting for an email verification message. It provides a convenient walkthrough when verification email delivery is delayed or unavailable on the email provider's free tier.

- **Email:** `demo@agrismart.com`
- **Password:** `Demoaccount1234#&`

The backend must have this account provisioned and marked as verified for these credentials to work. Keep it limited to demo data and a non-admin role; do not use it for personal or sensitive information.

---

## 🛠️ Technology Stack

| Component                | Technology                                |
| :----------------------- | :---------------------------------------- |
| **Framework**            | Next.js 16 (App Router)                   |
| **Language**             | TypeScript 5                              |
| **UI**                   | React 19, Tailwind CSS 4, Base UI, Lucide |
| **Data & Client State**  | TanStack Query 5, Zustand 5               |
| **Forms & Validation**   | React Hook Form, Zod 4                    |
| **Charts & Animation**   | Recharts, Motion                          |
| **Testing**              | Vitest 5, v8 Coverage                     |
| **Linting & Formatting** | ESLint 9, Prettier 3                      |
| **Package Manager**      | `pnpm` 11.1.2                             |
| **Node.js**              | 22.x (used in CI)                         |

---

## 🚀 Quick Start & Installation

### Prerequisites

- Node.js 22.x
- pnpm 11.1.2
- Access to the Agri-Smart API, locally or at the hosted API URL

### Local Development

```bash
# 1. Clone the repository
git clone https://github.com/RaiyanJiyon/agri-smart-ui.git
cd agri-smart-ui

# 2. Install dependencies
pnpm install

# 3. Configure the API URL
cp .env.example .env.local

# 4. Start the development server
pnpm dev
```

Open **http://localhost:3000** to view the application.

The `.env.example` file points to the hosted API by default. To use a local backend, set `NEXT_PUBLIC_API_BASE_URL` to its API base URL, including `/api/v1`, for example:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```

The API must allow the frontend's exact origin in its `CLIENT_URL` configuration. `NEXT_PUBLIC_API_BASE_URL` is embedded at build time, so set it in the frontend hosting environment before building.

---

## 📜 Available Scripts

```bash
# Start the Next.js development server
pnpm dev

# Create and run the production build
pnpm build
pnpm start

# Run ESLint
pnpm lint

# Check formatting
pnpm format:check

# Format files
pnpm format

# Check TypeScript types
pnpm typecheck

# Run tests with coverage
pnpm test:coverage
```

`pnpm test` starts Vitest in its default mode. Use `pnpm test:coverage` for a non-interactive coverage run.

---

## 📁 Project Structure

```text
agri-smart-ui/
├── .github/
│   └── workflows/          # CI workflow
├── docs/                   # Frontend architecture and API integration contract
├── public/                 # Static images, icons, and other assets
├── src/
│   ├── app/                # Next.js App Router routes and layouts
│   │   ├── (auth)/         # Account and recovery pages
│   │   ├── (dashboard)/    # Farmer workspace pages
│   │   └── admin/          # Admin pages and layout
│   ├── components/         # Shared UI and AI-related components
│   ├── config/             # Validated environment configuration
│   ├── features/           # Feature views, API modules, hooks, and types
│   ├── hooks/              # Shared React hooks
│   ├── lib/                # Shared utilities
│   └── shared/             # API client, query keys, and layout components
├── .env.example            # Public API URL configuration example
├── next.config.ts          # Next.js configuration
└── package.json            # Scripts and dependencies
```

---

## 🧪 CI & Quality Checks

GitHub Actions validates formatting, ESLint, TypeScript, and the Next.js production build on pushes and pull requests to `main`, `master`, and `develop`. The workflow installs dependencies with the frozen pnpm lockfile.

---

## 📄 Related Project

The backend source code and API setup instructions are available in the [Agri-Smart Backend API repository](https://github.com/RaiyanJiyon/agri-smart-api).
