# Contributing & Developer Guide — Kavi Interior Designer

This repository contains the commercial web platform for **Kavi Interior Designer**.

---

## Prerequisites

- **Node.js**: >= 20.x
- **pnpm**: >= 10.x / 12.x
- **Git**

---

## Local Development Setup

1. **Clone the repository and install dependencies:**

   ```bash
   pnpm install
   ```

2. **Set up environment variables:**

   ```bash
   cp .env.example .env.local
   ```

   _Note: In development, default fallback values are provided so the app can start without live third-party services._

3. **Run the development server:**
   ```bash
   pnpm dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.
   - English: [http://localhost:3000/en](http://localhost:3000/en)
   - Tamil: [http://localhost:3000/ta](http://localhost:3000/ta)

---

## Common Commands

| Command             | Action                                                     |
| :------------------ | :--------------------------------------------------------- |
| `pnpm dev`          | Starts Next.js development server on port 3000             |
| `pnpm build`        | Compiles optimized production build                        |
| `pnpm start`        | Runs the production server                                 |
| `pnpm lint`         | Runs ESLint checks                                         |
| `pnpm type-check`   | Runs TypeScript compiler validation without emitting files |
| `pnpm format`       | Formats codebase with Prettier                             |
| `pnpm format:check` | Verifies code formatting style with Prettier               |

---

## Architecture Principles

1. **Never invent business facts**: Check `PLACEHOLDERS.md` before adding copy.
2. **Estimates $\neq$ Quotations**: Pricing outputs must always declare approximate ranges and explicit site-visit disclaimers.
3. **Mobile-First Accessibility**: Ensure 4G performance on budget Android devices; respect `prefers-reduced-motion`.
4. **Strict i18n**: English and Tamil text must remain synchronized in `content/en/` and `content/ta/`.
