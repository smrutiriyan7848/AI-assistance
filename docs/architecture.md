# Architecture

## Folder Structure
```
app/
  ├─ layout.tsx
  ├─ page.tsx
  ├─ providers.tsx
  ├─ globals.css
  ├─ doctors/
  │    └─ page.tsx
  │    └─ [consultationId]/page.tsx
  ├─ history/
       └─ page.tsx
       └─ [consultationId]/page.tsx
components/
  ├─ app-header.tsx
  ├─ ... (UI modules)
  └─ ui/
lib/
  ├─ translations.ts
  ├─ use-translations.ts
  ├─ use-tts.ts
  ├─ utils.ts
  └─ consultations/
  └─ firebase/
  └─ types/
public/
  └─ manifest.json
```

## Architectural Layers
| Layer         | Responsibility                          |
|--------------|------------------------------------------|
| Presentation  | UI, routing, user interaction           |
| Domain        | Business logic, AI triage, prescriptions|
| Data          | Firebase integration, API, persistence  |

## Routing Flow
```mermaid
graph TD
A[Home /] --> B[Chat]
A --> C[History]
A --> D[Doctors]
B --> E[Consultation]
C --> F[History Details]
D --> G[Doctor Queue]
```

## Component Hierarchy
- AppHeader
- ChatMessage
- InteractiveBodyMap
- DiagnosticPossibilities
- RecoveryPlan
- PrescriptionCard
- ThemeToggle
- LanguagePicker

## API Integration
- Next.js API routes for backend logic
- Firebase for authentication and real-time data

## Security & Privacy
- Authentication via Firebase
- Data stored securely in Firebase
- Environment variables for sensitive keys

---

See [Features](features.md) for functional details.