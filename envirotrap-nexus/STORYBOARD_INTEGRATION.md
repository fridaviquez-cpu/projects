# EnviroTrap Nexus — Campus Storyboard (UIUC Blue + Orange)

## Status
**Design preview / review branch only.** This change is in `fridaviquez-cpu/projects` on `design-refresh`. It does not modify TJ's live `main` branch or publish the production site.

## What changed
- The existing Illinois/UIUC interactive Campus Map remains the first page.
- A six-chapter educational storyboard appears directly under the map.
- Story chapters: A choice on campus; At the bin; Collection day; The data gap; AI with a human in the loop; From evidence to action.
- Visitors may choose an example item, select a student/staff/researcher perspective, move through chapters, and use a link to Ask Nexus.
- Selecting a historical campus site updates the storyboard's location context.
- A separate stylesheet applies Illinois Navy `#13294B` and Orange `#FF5F05` to the dashboard and educational feature.

## Implementation
The change deliberately leaves `app.jsx`, `compiled.js`, and the AI Scanner API unchanged.
- `campus-storyboard.js` inserts a public-facing educational section when the existing React Campus Map renders.
- `nexus-refresh.css` adds responsive layout and style overrides.
- `index.html` loads the two new assets.

## Data integrity
- Story situations are fictional teaching examples, not interviews or factual disposal guidance.
- Map markers correspond to historical research centroids, **not** live truck routes, bins or current collections.
- Explanations distinguish known findings, unknowns, and AI suggestions.
- AI material similarity is **not** recyclability, probability, or official disposal advice.
- Site-specific disposal decisions require validated campus guidance.
- This change does not fix the existing AI backend's potential ephemeral observation/photo storage. Test saving separately.

## Review checklist
- [ ] Open `envirotrap-nexus/index.html` locally via a web server or Chrome and confirm UIUC map navigation.
- [ ] Confirm storyboard appears **below** the map and all six chapters navigate correctly.
- [ ] Change an item and perspective; test back, next, and restart.
- [ ] Select a historical building; confirm the storyboard context updates.
- [ ] Click **Ask Nexus** from the storyboard.
- [ ] Test Collection Log, AI Scanner, Building Dashboard, Waste Explorer, Research Insights, Waste Audits, and Reports.
- [ ] Test 375px/mobile, tablet, and desktop widths.
- [ ] Review provenance language and accessibility before publication.
- [ ] Have TJ review the pull request before merging to the production repository.

## PR preparation
Compare TJ's `main` against the fork branch:
https://github.com/tjppppppppp/projects/compare/main...fridaviquez-cpu:projects:design-refresh?expand=1

This page can be used to create the PR manually if automation is not permitted by the upstream repository's integration access.
