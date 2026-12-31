# Documentation and architecture register

The Foundation website is a public information and tool-discovery surface; it does not establish the mathematical specification or product qualification of linked repositories.

- [src](../src): Application routes and components.
- [src/docs/AGENTS.md](../src/docs/AGENTS.md): Existing documentation-specific instructions.
- [motion](../motion): Existing model-owned motion definitions; generated output remains untouched.
- [scripts](../scripts): Site generation and publication tooling.
- [ipfs-host](../ipfs-host): Existing IPFS delivery worker.
- [package.json](../package.json): Package scripts and dependencies.
- [.github/workflows/ci.yml](../.github/workflows/ci.yml): Read-only PR verification.
- [.github/workflows/deploy.yml](../.github/workflows/deploy.yml): Main-only publication and operational verification.
- [Repository instructions](../AGENTS.md): existing product and governance guidance.
- [Governance](../GOVERNANCE.md), [security](../SECURITY.md) and [maintainer evidence](../MAINTAINERS.md): applicable authority, reporting and role records.
- [Verification](../VERIFICATION.md): actual PR and delivery boundaries.

## Repository implementation boundaries

- [Repository architecture and source boundaries](architecture/repository-boundaries.md).

## Embedded architecture registers

These are existing component entrypoints and retain their own local verification scope. They do not inherit root qualification.

- [holo/ARCHITECTURE_INDEX.md](../holo/ARCHITECTURE_INDEX.md)
- [motion/ARCHITECTURE_INDEX.md](../motion/ARCHITECTURE_INDEX.md)
