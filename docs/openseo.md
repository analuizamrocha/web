# OpenSEO Workflow

[OpenSEO](https://app.openseo.so) is the SEO research tool for this site. It reads the site's Google
Search Console property, buys keyword, SERP and Maps data with credits, and keeps a shared
**project context**. Claude Code, other MCP clients and OpenSEO's own agent read that context
before they work and write back what they learn.

This document covers how we use OpenSEO. The data itself stays in OpenSEO.

## Where things live

| What                                                     | Where                                               |
| -------------------------------------------------------- | --------------------------------------------------- |
| Business facts, current goal, positioning, writing rules | OpenSEO project context                             |
| Competitors, key pages and their roles, research log     | OpenSEO project context                             |
| Search Console and GA4 data                              | OpenSEO (connected property) or the Google consoles |
| Audit, clustering, keyword and local SEO reports         | OpenSEO Reports                                     |
| Code, content, schema, specs and compliance rules        | This repository                                     |

This repository is public. Do not copy business decisions, Search Console or Analytics numbers,
Google Business Profile identifiers or competitor notes from OpenSEO into files, commits or PR
descriptions unless the owner approves. Describe the finding a change responds to and point to the
OpenSEO report by name.

## Setup

1. Install the OpenSEO plugin for Claude Code. It provides the `openseo:*` skills and the MCP tools.
2. Authorize the OpenSEO MCP server with `/mcp`.
3. Find the project with `list_projects`. It is named after the doctor.

Search Console is already connected to the project. Check it with `list_search_console_sites`
before assuming otherwise.

## Working loop

1. **Read the context first.** Call `get_project_context`. Check the research log before buying
   data that someone has already bought.
2. **Pick the workflow.**

   | Skill                         | Use it when                                                       |
   | ----------------------------- | ----------------------------------------------------------------- |
   | `openseo:seo-project-setup`   | The context is missing, stale or wrong                            |
   | `openseo:seo-audit`           | You need the next one to three moves for the whole site           |
   | `openseo:keyword-research`    | You need demand for a topic, or striking-distance queries         |
   | `openseo:keyword-clustering`  | You need to map queries to pages or find cannibalization          |
   | `openseo:local-seo`           | You are working on Google Business Profile, Maps grids or reviews |
   | `openseo:competitor-analysis` | You are studying one named competitor                             |
   | `openseo:seo-report`          | You are measuring the effect of shipped changes                   |
   | `openseo:ai-visibility-audit` | You are checking how AI answers cite the doctor                   |

3. **Mind the credits.** Context reads and writes, Search Console reads and Analytics reads are
   free. Research tools spend credits. Ask before a planned batch above 2,000 credits. Log every
   paid research run in the research log.
4. **Turn findings into a PR here.** Follow [AGENTS.md](../AGENTS.md), the
   [blog content playbook](./blog-content-playbook.md) and the
   [CFM guidelines](./cfm-compliance-guidelines.md). Write a spec in `docs/specs/` when a change
   touches several pages. Clinical text waits for the doctor's review.
5. **Write back after merge.** Update the key page notes and add a research log entry: what
   shipped, in which PR, and when to measure.
6. **Measure, don't churn.** Wait about four weeks after a title, content or link change before
   judging it. Leave the page alone in that window. Use `openseo:seo-report` to compare against the
   logged baseline.

## Guardrails

- Store only facts the owner confirmed. Mark anything inferred as inferred.
- OpenSEO suggestions never override CFM rules or the protections in AGENTS.md, such as keeping the
  title, slug and canonical of pages that already rank in the top three.
- Agents do not change Google Business Profile, Search Console, Analytics or Vercel settings
  without the owner's explicit approval. OpenSEO only records what needs to change.
- Several sessions write to the same context. Re-read it right before you write. Writing a section
  replaces it, so merge new facts into the existing text.
