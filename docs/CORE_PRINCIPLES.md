# Core Principles

These principles are non-negotiable for Arjun Automation Studio. They apply to product decisions and, as the product matures, to engineering practice.

## Product Principles

### P1. Clarity before cleverness

Prefer designs that make behavior understandable over designs that appear powerful but opaque. If a capability cannot be explained to a responsible owner, it is not ready.

### P2. Ownership is mandatory

Every meaningful automation asset must have clear human ownership. Systems without owners become liabilities. The product should reinforce ownership, not allow anonymous sprawl.

### P3. Safe change is a first-class concern

Enterprise automation fails most often at change boundaries. Reviewability, intentional change, and recoverable mistakes are core product requirements—not optional polish.

### P4. Observability without theater

Status and health information must reflect operational reality. Decorative dashboards that do not support decision-making are rejected.

### P5. Progressive complexity

Advanced enterprise controls should be available without forcing every user through enterprise ceremony on first use. Depth is earned by need.

### P6. Interoperability with respect for boundaries

The studio will eventually coexist with existing enterprise systems. Integration should be deliberate, secure, and bounded—not unbounded coupling.

### P7. Evidence over anecdote

Product and engineering decisions should be grounded in user evidence, operational feedback, and measurable outcomes as those become available.

## Engineering Principles (Foundation Direction)

These principles will govern future implementation phases:

### E1. Foundations before features

Architecture, standards, and quality practices precede feature volume. Speed without structure creates product debt that enterprises cannot trust.

### E2. Explicit contracts

Interfaces, data boundaries, and behavioral expectations should be explicit. Hidden coupling is treated as a defect.

### E3. Security and tenancy by design

Enterprise trust requirements are not deferred cosmetics. Security, isolation, and least privilege must shape design from the start of implementation phases.

### E4. Testability is non-optional

Critical behavior must be verifiable. Untestable design is incomplete design.

### E5. Documentation is part of the product

Shared understanding across product, engineering, and stakeholders is a delivery requirement. Undocumented systems are unfinished systems.

### E6. No silent breaking change

Changes that alter behavior for users or operators must be intentional, communicated, and controllable.

## Decision Test

When evaluating a proposal, ask:

1. Does this increase clarity for builders, operators, or governors?
2. Does this strengthen ownership and accountability?
3. Does this make change safer or riskier?
4. Does this create durable foundation value or short-term novelty?

If the answers are weak, the proposal does not meet Arjun Automation Studio’s bar.
