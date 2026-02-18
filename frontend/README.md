# Frontend - React + Vite + TypeScript

A modern React frontend built with Vite, TypeScript, Tailwind CSS, TanStack Query, and shadcn/ui.

## Tech Stack

- **React 19** - UI library
- **Vite** - Build tool and dev server
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Utility-first CSS framework
- **TanStack Query** - Data fetching and state management
- **shadcn/ui** - Beautiful component library

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   └── ui/          # shadcn/ui components
│   ├── lib/
│   │   ├── utils.ts     # Utility functions (cn helper)
│   │   └── query-client.ts  # TanStack Query client config
│   ├── App.tsx          # Main app component
│   ├── main.tsx         # Entry point
│   └── index.css        # Global styles + Tailwind
├── components.json      # shadcn/ui configuration
├── tailwind.config.ts   # Tailwind configuration
├── tsconfig.json        # TypeScript configuration
└── vite.config.ts       # Vite configuration
```

## Setup

1. Install dependencies:
```bash
pnpm install
```

2. Start development server:
```bash
pnpm run dev
```

3. Build for production:
```bash
pnpm run build
```

4. Preview production build:
```bash
pnpm run preview
```

## Adding shadcn/ui Components

To add more shadcn/ui components, you can use the CLI (if installed globally) or manually copy components from [shadcn/ui](https://ui.shadcn.com/docs/components).

Example:
```bash
pnpm dlx shadcn@latest add button
pnpm dlx shadcn@latest add card
pnpm dlx shadcn@latest add input
```

## Path Aliases

- `@/` - Points to `src/` directory
- Example: `import { Button } from '@/components/ui/button'`

## Environment Variables

Create a `.env` file in the frontend directory for environment variables:
```
VITE_API_URL=http://localhost:5000
```

Access them in code via `import.meta.env.VITE_API_URL`
