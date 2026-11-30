# EnviroTrap Nexus

**From collection to characterization to action.**

A waste intelligence platform built for the University of Illinois Urbana-Champaign (UIUC), developed by EnviroTrap as part of the IBM AI for Good Challenge.

---

## 🏆 IBM AI for Good Challenge Submission

> **📊 Official Presentation:** [https://canva.link/ss40dss05yba4jo](https://canva.link/ss40dss05yba4jo)
>
> **🌐 Live Product Demo:** [https://tjppppppppp.github.io/projects/envirotrap-nexus/](https://tjppppppppp.github.io/projects/envirotrap-nexus/)

### Problem Statement

Campus waste information at UIUC is fragmented across multiple systems — K2/LoadMan collection records, WTS weight tickets, GFL invoices, Rego waste audits, and driver route sheets. No single platform connects these sources, making it difficult to understand waste quantity, origin, composition, or opportunities for improvement.

UIUC's LoadMan truck-weight system captured 79,533 pickup records since 2019, but only 9,989 (12.6%) can be attributed to a specific building. The RFID readers on both collection trucks peaked at 88.3% detection in April 2021, then failed completely by August 2022. Every pickup since has a weight but no building identity.

### Solution

**EnviroTrap Nexus** brings campus waste data sources together in one platform, clearly distinguishing what is known, estimated, and unknown. It serves two audiences:

- **Students** — interactive campus map, educational waste storyboard, composition insights, and Ask Nexus
- **F&S Operations** — collection log, buildings and routes, waste audits, operational analytics, and reports

### Target Users

| Audience | Use Case |
|---|---|
| Students | Understand where campus waste goes; explore collection records and sustainability insights |
| F&S Personnel | Log collections, track routes and containers, manage waste audits, access analytics |
| Researchers / Stakeholders | Analyze LoadMan records, review attribution model performance, query data |

### Community Impact

Connecting fragmented waste data enables UIUC to move from "we collected X tons" to "building Y generates Z lbs of landfill waste per week — here is the evidence." This supports targeted education, operational improvements, and verifiable sustainability outcomes for a campus community of 50,000+ people.

### AI Capabilities

| Capability | What It Does | Limitation |
|---|---|---|
| **Ask Nexus** | Natural language Q&A grounded in LoadMan statistics | Deterministic — not an LLM; answers only what the data supports |
| **Attribution Engine** | RFID lookup (100% when present) + GPS nearest-centroid (84.8% top-1) | GPS accuracy from held-out test on historical data only |
| **AI Scanner** | CLIP ViT-B/32 similarity scoring for photo-based material classification | Scores indicate visual similarity — not recyclability |
| **RFID/GPS Engine** | Three-tier: RFID → GPS centroid → abstain | Will not assign attribution without sufficient evidence |

### How We Used IBM Bob — Frida + Tajuan

**IBM Bob was our primary AI-assisted development tool through much of the prototype build.** Both team members used Bob for substantive implementation and iteration, while retaining responsibility for project decisions, reviewing outputs, testing and integration.

**Tajuan Pickett-Pinex (TJ) — core Nexus platform and waste-data intelligence**
- Used Bob to prototype and iterate on the React/JavaScript single-page application, dashboards, navigation and student/operations workflows.
- Bob-assisted development included the Collection Log, building dashboard, waste-audit workflow, data-quality safeguards, provenance labels and deterministic Ask Nexus.
- Used Bob during historical LoadMan data analysis, the RFID failure investigation, and development and evaluation of the GPS nearest-centroid building-attribution approach.
- Continued coordinating integration and the final product experience.

**Frida Viquez — AI waste scanner and integration**
- Used Bob to develop an initial Python/Streamlit waste-scanning prototype with photo upload, a UIUC building selector, CLIP ViT-B/32 material suggestions, human correction and SQLite observation storage.
- Used Bob-assisted development to adapt the scanner into a Python/FastAPI backend and integrate the AI Scanner into the team's React Nexus interface.
- Contributed the UIUC interactive campus map, six-scene educational storyboard and Illinois blue/orange visual refresh during the later project phase.

**What happened when Bob credits ran out**
- We used our available Bob credits heavily during development and ultimately exhausted them.
- The team continued code review, testing, integration, UI improvements and documentation after that point using our own engineering work and other available tools.
- Reaching the credit limit is a **development constraint we experienced**, not evidence that Bob wrote the entire finished project. Our takeaway is that IBM Bob helped two students develop a more ambitious working prototype, while human judgment and verification remained important.

**Evidence and limitations:** The repository contains the Nexus frontend and related features; Frida's scanner backend is maintained separately. Specific Bob prompts or session screenshots should be shown if available in the final narrated demo. Bob is a **development assistant**, not the runtime vision model: the photo scanner uses pretrained CLIP, and Ask Nexus is deterministic rather than an LLM. The platform is a research prototype, not a live or officially deployed UIUC waste system.

### Current Limitations

- Route-level collection weights cannot be reliably assigned to individual buildings without uniquely identified containers (e.g. dedicated compactor with confirmed RFID)
- RFID detection has been 0% since August 2022; cause not established from data alone
- Contamination and diversion rates cannot be calculated without verified stream weights
- Driver route sheets, WTS weight tickets, and GFL financial data are not yet integrated
- Demo audits are separate from operational records; contamination rates from demo data are not operational metrics

### Proposed Illini Union Pilot *(Pending F&S Approval)*

The Illini Union compactor may provide a uniquely identifiable waste source for a building-level analysis pilot — connecting a confirmed container ID, K2 collection weights, and a targeted Rego waste audit. No measurements or results have been fabricated. This represents a proposed pathway to building-level analysis pending F&S data access confirmation.

### Workspace Switcher — Not Authentication

The Student / F&S Operations toggle in the navigation sidebar is a **presentation-level distinction only**. It filters which nav items are shown by default. It is not authentication, access control, or a permissions system. All features remain accessible from both workspaces.

---

## Live Site

**https://tjppppppppp.github.io/projects/envirotrap-nexus/**

---

## What It Is

EnviroTrap Nexus is a research and operations platform that connects fragmented campus waste data into one place — helping researchers, Facilities & Services (F&S) staff, and sustainability stakeholders understand where waste comes from, how it moves, and where the information gaps are.

---

## Three Levels of Waste Analysis

Nexus explicitly distinguishes:

- **Building Level** — identifiable sources with supporting evidence (dedicated compactor, confirmed RFID, or verified audit). Weights attributed to a specific building.
- **Route Level** — shared collection routes where individual building weights cannot be reliably separated without additional data.
- **Campus Level** — aggregate generation, composition, and sustainability trends across all sites.

Route-level weights are never assigned to individual buildings without supporting evidence.

---

## Data Sources

| Source | Status | Description |
|---|---|---|
| K2 / LoadMan | ✓ Available | 79,533 historical records; 9,989 fully usable with RFID attribution |
| Waste Audits (Rego) | ✓ Available | Manual composition audits; demo records included |
| Computer Vision | ✓ Available | AI Scanner CLIP similarity scoring |
| Driver Route Sheets | ⬦ Planned | Building/route/container assignments |
| WTS Weight Tickets | ⬦ Planned | Vehicle, material, location, weight |
| GFL Invoices & Rebates | ⬦ Planned | Financial records |

---

## Architecture

EnviroTrap Nexus is a fully static single-page application. No server, no database, no API keys.

```
index.html          Single deployable file — full app inline
app.jsx             JSX source
compiled.js         Pre-compiled JS (synced with index.html inline script)
campus-storyboard.js  Six-scene educational waste storyboard (Frida Viquez)
nexus-refresh.css   UIUC navy/orange design refresh (Frida Viquez)
model_data.json     Attribution model: 179 RFIDs, 123 GPS centroids, monthly trend
lib/
  react.js          React 18 UMD
  react-dom.js      ReactDOM 18 UMD
  recharts.js       Recharts 2.12 UMD
```

### How to Run Locally

```bash
git clone https://github.com/tjppppppppp/projects
cd projects/envirotrap-nexus
open index.html
```

No install required.

---

## Data Transparency

All statistics come from `UIUC_LoadMan_Consolidated_Dataset.xlsx` — a 79,533-row export provided by Betsy Ruckman, Zero Waste Coordinator, UIUC Facilities & Services. The raw dataset is not included in this repository. The application embeds only derived summary statistics (counts, rates, centroids, RFID mappings).

Demo data is always labeled: **DEMO DATA — NOT ACTUAL UIUC OPERATIONAL RECORDS**.

---

## Project Status

| Version | What Was Built |
|---|---|
| v0.1.0 | Full SPA, demo data, initial deployment |
| v0.2.0 | Ask Nexus, smart Collection Log, Overview improvements |
| v0.3.0 | Real attribution engine, verified LoadMan statistics, GPS model |
| Final | Workspace switcher, NexusHome, Illini Union pilot, Frida's campus map + storyboard, UIUC branding |

---

## Team

**EnviroTrap** — Student-led research initiative, University of Illinois Urbana-Champaign

- Frida Viquez — campus map, educational storyboard, UIUC design refresh
- Data source: UIUC Facilities & Services, LoadMan truck-weight system
- Stakeholder: Betsy Ruckman, Zero Waste Coordinator, F&S

---

## What This Is Not

- Not an officially deployed UIUC system
- Not integrated with live LoadMan hardware or university IT infrastructure
- Not an authentication or access-control system
- Not fabricating attribution predictions — the engine abstains when evidence is insufficient
- Not using an LLM — Ask Nexus is deterministic, grounded in fixed statistics

---

## License

Research prototype. The LoadMan dataset is property of UIUC Facilities & Services and is not included in this repository.
