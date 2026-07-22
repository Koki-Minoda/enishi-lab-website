# ENISHI-LAB Website Roadmap

Last verified: 2026-07-23

## Current production baseline — v0.1

Status: Deployed

Verified scope:

- Next.js renewal is the canonical implementation.
- Products, Journal, Live, About, Philosophy, Contact, and Privacy routes exist.
- Static export and VPS deployment are implemented.
- Contact form protection uses Cloudflare Turnstile and a Cloudflare Worker.
- SEO baseline includes canonical URLs, OGP, manifest, sitemap, robots, and structured data.
- Next.js `15.5.18` security update is merged.
- Deploy run `29836322144` completed successfully from commit `612af7c`.

## Next release objective — v0.2 Reliability Baseline

Objective: make every production change independently verifiable before deployment and record the result as durable evidence.

### Done Conditions

- [ ] Pull requests run lint and static build as required checks before merge.
- [ ] Contact form success and failure paths have a documented production smoke procedure.
- [ ] Core production routes have an automated HTTP/content smoke check after deployment.
- [ ] Rollback is exercised once and the verified command/result is recorded.
- [ ] GA4, Search Console, and PageSpeed ownership and review cadence are recorded without storing credentials in Git.
- [ ] Completion evidence is linked from the release Issue or PR.

### Out of scope until CEO prioritization

- New products or new commercial offers
- Major visual redesign
- CMS replacement
- Paid analytics or monitoring investment

No ETA is assigned until the release is prioritized in the company task SSOT.
