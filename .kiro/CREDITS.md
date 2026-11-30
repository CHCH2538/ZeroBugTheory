# Kiro skills and steering: sources

Prepared before the event as agent guidance (documents and specs). No application code or AI output is included.

| Path | Source |
|---|---|
| `skills/ui/SKILL.md`, `skills/ui/references/motion.md` | Written for this project. Two motion rules (no ease-in, keep fades under reduced motion) follow Emil Kowalski's `animate` skill. |
| `skills/ui/references/animate/` | The `animate` skill from `github.com/emilkowalski/skills`, by Emil Kowalski. Content unchanged; `SKILL.md` renamed to `GUIDE.md`. MIT License, see `LICENSE.txt` in that folder. Downloaded 30 November 2026. |
| `skills/backend/SKILL.md`, `skills/backend/references/ai-pipeline.md`, `skills/backend/references/supabase-pgvector.md` | Written for this project. |
| `skills/backend/references/vercel-deploy.md` | Written for this project. Platform facts summarised from Vercel's published platform guidance, dated October 2026. |
| `skills/backend/references/security.md` | Written for this project. Categories from the OWASP Top 10:2025 and the OWASP Top 10 for LLM Applications; the header policy follows the Next.js CSP guide; the rate-limit command follows the Vercel CLI's own help. |
| `skills/verify-before-done/` | Written for this project. |
| `skills/inclusive-design/`, `steering/inclusive-design.md` | Written for this project. Principles paraphrased, with links, from: W3C WCAG 2.2 and "What's new in WCAG 2.2"; W3C "Making Content Usable for People with Cognitive and Learning Disabilities"; the Principles of Universal Design (NC State Center for Universal Design, 1997); the IDRC (OCAD University) three dimensions of inclusive design; Microsoft Inclusive Design and the Guidelines for Human-AI Interaction (Amershi et al., CHI 2019); MDN on ARIA live regions; Thai Web Content Accessibility Guidelines 2022 (ONDE); UNFPA Thailand and ILO population figures. Read 30 November 2026. `scripts/contrast.mjs` implements the WCAG 2.x contrast formula. |
| `steering/ponytail.md` | The Kiro steering file from `github.com/DietrichGebert/ponytail` (`.kiro/steering/ponytail.md`), unchanged. MIT License, see `licenses/ponytail.LICENSE.txt`. Downloaded 30 November 2026. |
| `steering/project.md`, `steering/ui.md`, `steering/secrets.md` | Written for this project. |
| `steering/architecture.md` | Written for this project, following the Next.js 16 docs bundled in `node_modules/next/dist/docs/` and Vercel's published React best-practice rules. |
| `../design/tokens.css`, `../design/DESIGN.md` | Token values adapted from the "Quantum Systems" DESIGN.md, a Neuform featured template by Meng To. Derived values are marked in the file. Check the template's licence terms before publishing. |
| `../design/motion.css` | Written for this project. |
| `../src/components/pipeline/icon.tsx` | SVG paths for six icons (mic, square, arrow-right, flag, id-card, shield-alert) copied from Lucide (lucide.dev), ISC License. |
