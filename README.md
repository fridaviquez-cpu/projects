# Projects

## C++ Algorithms & Data Structures

Explore the [C++ Algorithms & Data Structures portfolio](cpp-portfolio/README.md): interactive games, arrays, linked structures, trees, hashing, graph search, and multithreaded sorting. Each entry is titled by its implementation rather than an assignment number.

Apps I've built — most on Replit, a couple elsewhere. Click into any project
below for what it does and a link to the live demo.

| Project | What it is | Live demo |
| --- | --- | --- |
| [Orvyn](projects/orvyn.md) | Career strategy workspace — resume tailoring, interview coaching, Career DNA | [Launch →](https://orvyn-guest-access.replit.app/) |
| [PortfolioIQ](projects/portfolio-iq.md) | CSV-based investment portfolio importer and tracker | [Launch →](https://portfolio-iq-1.replit.app) |
| [Vacancy](projects/vacancy.md) | Desk-finder and focus companion for a campus library — built for TE 230 | [Launch →](https://vacancy-interactive-desk-experience.replit.app/) |
| [Tau Tactics](projects/tau-tactics.md) | Focus and study companion app | [Launch →](https://focus-tactics.replit.app) |
| [BECE Bridge](projects/bece-bridge.md) | Course-grounded study support for UIUC ECE students | [Launch →](https://guest-persistence-hub.replit.app/) |
| [EnviroWaste](projects/envirowaste.md) | Waste and environmental impact tracker | [Launch →](https://envirowaste.foundable.app/) |
| [StrideLab](projects/stridelab.md) | Running log, progress charts, workout planner, and AI training journal | [Launch →](https://stride-lab.replit.app/) |
| [EnviroTrap Nexus](projects/envirotrap-nexus.md) | UIUC waste intelligence platform | [Launch →](https://tjppppppppp.github.io/projects/envirotrap-nexus/) |
| [Life OS Prime](projects/life-os-prime.md) | Personal performance dashboard — not a Replit app | [Launch →](https://tjppppppppp.github.io/projects/life-os-prime/) |

---

## Developer notes: Orvyn & PortfolioIQ (source in this repo)

PortfolioIQ is a separate, self-contained project in
[`portfolio-iq/`](portfolio-iq/). It provides a no-login investing workspace with
holdings screenshot imports, receipt scanning, budgeting, learning, a thesis
journal, and optional personalization.

See its [setup instructions](portfolio-iq/README.md). It has its own pnpm workspace
and lockfile; run its commands from `portfolio-iq/`. The existing Orvyn application
below and its root workspace are unchanged.

Orvyn is a career workspace that does not require an account. It includes an
opportunities pipeline, an experience vault, resume editing and tailoring,
interview practice, Career DNA self-reflection, and career insights.

### Edit this project elsewhere

Clone the repository in your preferred editor:

```sh
git clone https://github.com/tjppppppppp/projects.git
cd projects
corepack enable
pnpm install --frozen-lockfile
```

Use Node.js 24 and pnpm 10. This is a pnpm workspace; keep the whole repository
together rather than copying only the frontend folder.

After editing, check the code and push your changes:

```sh
pnpm run typecheck
git add .
git commit -m "Describe your changes"
git push
```

Pull those changes into Replit before continuing work there. Changes pushed to
GitHub do not automatically publish the running website.

### Main folders

| Folder | Purpose |
| --- | --- |
| `artifacts/orvyn/src/pages` | Dashboard and all career tools |
| `artifacts/orvyn/src/components` | Shared interface components and navigation |
| `artifacts/orvyn/src/index.css` | Original Orvyn theme and typography |
| `artifacts/orvyn/src/lib` | Browser persistence, summaries, drafts, and AI adapters |
| `artifacts/api-server/src` | AI requests and temporary resume text extraction |
| `lib/api-spec/openapi.yaml` | API contract |
| `lib/api-client-react` | Generated frontend API client |
| `lib/api-zod` | Generated request and response validation |

After changing the API contract, regenerate the client and validation schemas:

```sh
pnpm --filter @workspace/api-spec run codegen
```

### Running the app

In Replit, start the existing **Orvyn web** and **API Server** workflows. They
provide the ports, routing, and AI configuration.

Outside Replit, run the frontend and API as separate services and configure a
reverse proxy to route `/api` to the API server and other paths to the frontend.
The frontend requires `PORT` and `BASE_PATH`; the API requires `PORT`. The AI
service also needs a valid OpenAI-compatible API configuration through
`AI_INTEGRATIONS_OPENAI_BASE_URL` and `AI_INTEGRATIONS_OPENAI_API_KEY`. Replit-managed
AI access does not transfer simply by cloning this repository. Keep credentials
in your hosting platform's secret manager, never in source control.

### Where user data lives

### Screenshot entry

People can upload screenshots instead of retyping job applications, work
evidence, resumes, goals, interview practice, and official strengths results.
Image reading uses the same AI service as the writing tools and starts
automatically when images are selected. For opportunities, experiences, and
goals, each screenshot becomes its own prefilled draft: five job screenshots
produce five opportunities, and four produce four. Users can review the
extracted information and save the ready drafts together without retyping it.
Reading an image never replaces an existing record. Manual entry stays optional.

The batch API reads images independently, returns a result for each source
image, and keeps successful drafts when another image cannot be read. Saving a
selected batch validates all of its records and uses a single browser-storage
write. Resume screenshots can still be combined as pages of the same resume.

Choose 1–5 PNG, JPG, or WebP images, at most 5 MB each and 10 MB combined. The app
does not retain the uploaded images; only the fields the user saves stay in
their browser. Screenshots are sent to the AI provider for reading, so users
should crop or redact information they do not want processed.

Check upload validation and the shared AI request budget with:

```sh
pnpm --filter @workspace/api-server run test:screenshots
```

### Saved records

Career records and resume drafts stay in the visitor's browser on that device,
not in this repository or the API server. Clearing site data removes them.
Settings provides JSON export and restore for saved records.

Resume imports temporarily send the file to the API for text extraction. AI
features send selected career information for processing; generated results are
then saved in the browser. Review generated content before using it.

Career DNA is an informal, transparently scored self-reflection, not a clinical
or official psychological assessment.
