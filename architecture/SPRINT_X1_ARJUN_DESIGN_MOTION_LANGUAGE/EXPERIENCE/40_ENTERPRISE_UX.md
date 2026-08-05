# EXPERIENCE-40 — Enterprise UX Standards

## Purpose

Agencies and enterprises need trust, density, auditability, and admin clarity—without a separate “enterprise skin” that breaks the Forge identity.

## Standards

### 1. Role-aware chrome
- UI reflects permissions (disable with reason, don’t hide mysteriously when discovery matters; hide only security-sensitive admin).
- Guest/reviewer layouts use Comfort + limited tools—same visual language.

### 2. Audit & accountability
- Show who/when on review, publish, and destructive admin actions.
- Correlation IDs on system errors (EXP-33).
- Activity feeds use Notification center patterns, not noisy toasts.

### 3. Policy clarity
- Licensed/feature-gated actions explain upgrade or admin contact—never silent no-op.
- Brand kit overrides follow ADL-09 constraints.

### 4. Scale & density
- Default Forge Compact for editors.
- Tables/lists virtualized; bulk actions explicit.
- 10k+ asset/clip realities acknowledged in empty/loading copy (“Showing windowed results”).

### 5. Admin surfaces
- Settings/admin use 12-col Comfort grid; still Ember primary, Rail neutrals.
- Dangerous admin: coral destructive + typed confirm for irreversible tenancy actions.

### 6. Collaboration trust
- Presence and comments are readable in HC theme.
- Approvals use jade; changes requested amber; rejected coral—always with labels.

### 7. Localization & global
- Layouts tolerate +30% strings; no text-in-icons for policy.
- Timezones explicit in review deadlines.

## Must not

- Invent a blue “enterprise theme” unrelated to Forge.
- Overwhelm editors with compliance banners every session—use dismissible policy notices with persistence.

## Compliance checklist

- [ ] Permission reasons
- [ ] Audit metadata visible where required
- [ ] Gates explained
- [ ] Same identity as creator surfaces
