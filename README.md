![UOR Foundation website: Foundation information](assets/readme-banner.webp)

[PNG banner fallback](assets/readme-banner.png)

# UOR Foundation website

[![Deploy to IPFS](https://github.com/UOR-Foundation/website/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/UOR-Foundation/website/actions/workflows/deploy.yml)

**Explore UOR, learn how its tools fit together, and find their source and evidence.**

[Explore projects](#what-you-can-explore) · [Develop](#develop-locally) ·
[Build and test](#build-and-test) · [Deployment](#deployment-and-documentation-updates)

## Why this site exists

The UOR Foundation works on shared ways to describe and identify digital objects.
That work spans several repositories, libraries, experiments, and technical
documents. New visitors need one place to understand the ideas, explore the
projects, and find out what is available without reading the source first.

This website is that starting point. It explains the framework and provides
project information, learning materials, and links to the tools. Each project's
repository remains the place to check implementation status and test evidence.

**[Visit the website](https://uor.foundation/)**

## Contents

- [Why this site exists](#why-this-site-exists)
- [What you can explore](#what-you-can-explore)
- [Develop locally](#develop-locally)
- [Build and test](#build-and-test)
- [Deployment and documentation updates](#deployment-and-documentation-updates)
- [Machine-readable entry points](#machine-readable-entry-points)
- [Repository navigation](#repository-navigation)

## What you can explore

- [Framework explainer](https://uor.foundation/framework/): a reader-facing
  introduction to UOR's ideas.
- [Blog](https://uor.foundation/blog/): updates and longer explanations.
- [Prism source](https://github.com/UOR-Foundation/prism) and
  [PrismPM source](https://github.com/UOR-Foundation/prismpm): technical
  implementations and their own verification records.
- [UOR Foundation organization](https://github.com/UOR-Foundation):
  the complete repository list and governance resources.

This repository is the **website**, not the UOR mathematical specification
or a release of the tools it describes. Presence on a page is not evidence
that a product is production-ready.

## Develop locally

This is a React, Vite, and Tailwind project. The repository uses Bun for
development tasks. Use Git and Bun 1.3.3, the version selected by the
repository's PR verification workflow. From a source checkout:

```sh
git clone https://github.com/UOR-Foundation/website.git
cd website
bun install --frozen-lockfile
bun run dev
```

Open the local address Vite prints to preview changes. These commands are
declared in the repository; they were not executed during this README uplift.

## Build and test

```sh
bun run test
bun run lint
bun run build
```

The build runs Vite and then `scripts/emit-pages.mjs` to write the static
route files. The current test runner is Vitest; linting uses ESLint. See
[`package.json`](package.json) for the exact scripts and dependency versions.

## Deployment and documentation updates

A pull request runs the read-only [site verification workflow](.github/workflows/ci.yml),
including locked installation, tests and build. It does not publish the site.
A merge to `main` triggers production publication even for a README-only change.

The production publishing workflow is
[`deploy.yml`](.github/workflows/deploy.yml). On pushes to `main`, it runs
the site's tests, builds the static output, adds it to IPFS, pins it on
Filebase, and points the Cloudflare Worker in [`ipfs-host/`](ipfs-host/) at
the new content ID. The Worker serves
[uor.foundation](https://uor.foundation/) and www.uor.foundation from IPFS.
It then checks the published agent-skill digest. The publish step is
[`scripts/publish-ipfs.sh`](scripts/publish-ipfs.sh), which runs the same way
from any machine with kubo, the AWS CLI and Node, so a deploy does not need
GitHub.

The site is also reachable without uor.foundation's servers or DNS, through
any IPFS gateway or client, by its IPNS name:
`/ipns/k51qzi5uqu5djc9o6rb3kwvh3dloxiezkiq5rni2cmqu06wv2dcf1y3ilel5p6`
(for example `https://ipfs.filebase.io/ipns/k51qzi5uqu5djc9o6rb3kwvh3dloxiezkiq5rni2cmqu06wv2dcf1y3ilel5p6/`).
IPFS-aware browsers also resolve `ipns://uor.foundation` through its DNSLink
record. A workflow's existence alone is not proof
that the latest deployment succeeded.

The scheduled [Prism docs sync](.github/workflows/sync-prism-docs.yml)
checks the PrismPM docs-site branch every six hours. When the generated
documentation changes, it opens or updates a pull request for review. It never
pushes to `main`, so nothing deploys until that pull request is merged.

Deep links use route-specific `index.html` files plus a `404.html` fallback
emitted by [`scripts/emit-pages.mjs`](scripts/emit-pages.mjs).

## Machine-readable entry points

The site publishes [`/llms.txt`](https://uor.foundation/llms.txt),
[`/agents.md`](https://uor.foundation/agents.md), and
[`/sitemap.xml`](https://uor.foundation/sitemap.xml). Pages also have
Markdown versions for readers and automated tools. These are discovery
resources, not separate sources of implementation authority.

## Repository navigation

- [Project-specific development notes](AGENTS.md)
- [Website source](src/)
- [Static assets](public/)
- [Build and deployment scripts](scripts/)
- [GitHub Actions workflows](.github/workflows/)

Contributions should preserve working routes, links, generated Markdown
counterparts, and the accuracy of the public documentation.
