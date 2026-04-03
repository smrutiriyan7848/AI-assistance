# lib/ Module

## Purpose
- Utility functions, hooks, integrations, and type definitions

## Key Files
- **translations.ts:** Translation maps for multilingual support
- **use-translations.ts:** Hook for locale management and translation lookup
- **use-tts.ts:** Hook for text-to-speech, manages rate/pitch, locale mapping, localStorage keys
- **utils.ts:** Utility for merging class names (cn function)

## Subfolders
- **consultations/**
  - **api.ts:** Firebase database operations for consultations, medication normalization, entity ID generation
  - **pdf.ts:** Exports HTML elements to PDF using html2canvas and jsPDF
- **firebase/**
  - **client.ts:** Initializes Firebase app, auth, database using environment variables
- **types/**
  - **consultation.ts:** Type definitions for consultation flows, patient profile, questionnaire, prescription, etc.

---

See [public-module.md](public-module.md) for static assets.