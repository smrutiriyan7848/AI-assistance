# Features

## Core Features
| Feature                        | Description                                                      |
|-------------------------------|------------------------------------------------------------------|
| Online Consultations           | Patients consult doctors remotely via chat and video             |
| AI Diagnostic Suggestions      | AI triage suggests possible diagnoses based on symptoms          |
| Editable Medication List       | Doctors/patients can edit, add, or remove medications            |
| Recovery Plan                  | Personalized recovery plans generated for each consultation      |
| Patient History Tracking       | All consultations and prescriptions are stored and viewable      |
| Multilingual Support           | UI and chat available in multiple languages                      |
| PDF Export                     | Prescriptions and plans can be exported as PDF                   |
| Secure Authentication          | Firebase Auth for login, privacy, and access control             |
| Real-Time Chat                 | Streaming text, instant responses, interactive chat UI           |
| Interactive Body Map           | Patients mark symptoms visually on a body map                    |
| Theming & Accessibility        | Light/dark mode, ARIA, keyboard navigation, TTS                  |

## Feature Flow Example
```mermaid
graph LR
A[Patient Enters Symptoms] --> B[AI Diagnostic]
B --> C[Doctor Review]
C --> D[Prescription]
D --> E[PDF Export]
E --> F[History Update]
```

## Accessibility & Usability
- Keyboard navigation for all UI
- ARIA labels for screen readers
- Text-to-speech for chat and instructions
- Responsive design for mobile and desktop

## Multilingual Support
| Language | Supported |
|----------|----------|
| English  | Yes      |
| Hindi    | Yes      |
| Odia     | Yes      |

## Example Screens
- Chat interface with AI suggestions
- Doctor queue and patient history
- Editable medication and recovery plan
- PDF export preview

---

See [Minute Log](minute-log.md) for development progress.