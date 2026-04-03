# Tech Stack

## Frontend
- **Framework:** Next.js (React)
- **Language:** TypeScript
- **Styling:** Tailwind CSS, PostCSS, custom CSS
- **UI Components:** Modular, reusable components
- **State Management:** React context, hooks, Nuqs
- **Accessibility:** ARIA, keyboard navigation, TTS

## Backend
- **API:** Next.js API routes (RESTful endpoints)
- **Database:** Firebase Realtime Database
- **Authentication:** Firebase Auth (email, social, anonymous)
- **Serverless:** Next.js serverless functions

## Utilities & Integrations
- **PDF Generation:** html2canvas, jsPDF for exporting prescriptions
- **Translation:** Custom i18n hooks, translation maps
- **Text-to-Speech:** Web Speech API, custom hooks
- **Streaming Text:** Real-time chat, AI responses

## Tooling
| Tool            | Purpose                        |
|-----------------|-------------------------------|
| Bun             | Fast package manager           |
| ESLint          | Code linting                   |
| TypeScript      | Static type checking           |
| PostCSS         | CSS processing                 |
| Tailwind        | Utility-first CSS framework    |
| Lucide-react    | Icon library                   |
| Framer-motion   | Animations                     |
| nuqs            | Query state management         |

## Dependency Map
```mermaid
graph LR
A[Next.js] --> B[React]
A --> C[TypeScript]
A --> D[Firebase]
A --> E[Tailwind CSS]
A --> F[PostCSS]
A --> G[ESLint]
A --> H[Bun]
A --> I[html2canvas]
A --> J[jsPDF]
A --> K[nuqs]
A --> L[Lucide-react]
A --> M[Framer-motion]
```

## Example: package.json Scripts
| Script   | Command                | Description                  |
|----------|------------------------|------------------------------|
| dev      | next dev -p 6026       | Start dev server             |
| build    | next build             | Build for production         |
| start    | next start             | Start production server      |
| lint     | eslint                 | Run linter                   |

---

See [Architecture](architecture.md) for structural details.