# Package & Configuration

## package.json
- Lists all dependencies, devDependencies, and scripts
- Key dependencies: Next.js, React, Firebase, Tailwind, Bun, ESLint, TypeScript
- Scripts: dev, build, start, lint

## Config Files
- **eslint.config.mjs:** ESLint configuration for code linting
- **next-env.d.ts:** TypeScript Next.js environment types
- **next.config.ts:** Next.js configuration (custom settings, rewrites, etc.)
- **postcss.config.mjs:** PostCSS configuration for CSS processing
- **tsconfig.json:** TypeScript configuration for type checking

## Installation & Setup
- Install Bun: https://bun.sh
- Run `bun i` to install dependencies
- Create `.env` file with Firebase keys
- Run `bun run dev` to start development server
- Use `bun run lint`, `bun run build`, `bun run start` for linting, building, and production

---

See [app-module.md](app-module.md), [components-module.md](components-module.md), [lib-module.md](lib-module.md), [public-module.md](public-module.md) for module details.