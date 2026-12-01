# Frida Viquez | Software Engineering Portfolio

Computer Science & Innovation, Leadership, and Engineering Entrepreneurship (iLEE) student at the University of Illinois Urbana-Champaign. Expected graduation: **December 2027**.

I build software that makes complex information more usable—from AI-assisted sustainability tools to full-stack web applications and C++ data structures. This repository brings my projects and their documentation together.

**Explore the projects below or open a live demo.** Some demos are prototypes, and external services may require setup or may not be available at all times.

## Featured projects

| Project | Focus | Code | Demo |
| --- | --- | --- | --- |
| **EnviroTrap Nexus** | Sustainability analytics, waste-data attribution, interactive interface | [Source & technical notes](envirotrap-nexus/README.md) | [Open demo](https://tjppppppppp.github.io/projects/envirotrap-nexus/) |
| **C++ Job Scheduler** | Heap-backed priority queue, scheduling simulation, C++17 | [Standalone repository](https://github.com/fridaviquez-cpu/cpp-job-scheduler) | [Run locally](https://github.com/fridaviquez-cpu/cpp-job-scheduler#how-to-run) |
| **PortfolioIQ** | Portfolio tracking, data imports, full-stack app development | [Source & setup](portfolio-iq/README.md) | [Open demo](https://portfolio-iq-1.replit.app) |
| **Orvyn** | Career development workspace, resume tools, API-backed application | [Project overview](projects/orvyn.md) | [Open demo](https://orvyn-guest-access.replit.app/) |

## Additional work

- [C++ Algorithms & Data Structures](cpp-portfolio/README.md): stacks, queues, recursion, trees, hashing, graph algorithms, and parallel merge sort.
- [BECE Bridge](projects/bece-bridge.md): educational support experience.
- [Vacancy](projects/vacancy.md): interactive campus desk-finder concept.
- [EnviroWaste](projects/envirowaste.md): environmental impact tracking.
- [More application demos and project notes](projects/).

## Skills demonstrated

**Languages:** Python, C++, Java, SQL, JavaScript.  
**Engineering practices:** REST API integration, debugging, testing, data modeling, collaboration, and prototyping.  
**Interests:** AI applications, software engineering, data analytics, and technology that improves everyday workflows.

## How to review this portfolio

1. Start with a featured project's **source and README** to see the problem and approach.
2. Visit its **demo** where available.
3. Review the project's setup instructions if you want to run code locally.

**Project status and attribution:** This portfolio includes coursework, collaborative projects, prototypes, and independent builds. A demo or proposed feature is not necessarily a production deployment. Where collaborators were involved, shared work is described as a team effort.

---

<details>
<summary><strong>Developer setup and implementation notes (expand)</strong></summary>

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
git clone https://github.com/fridaviquez-cpu/projects.git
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

</details>
