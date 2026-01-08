<!--
═══════════════════════════════════════════════════════════════════════════════
SYNC IMPACT REPORT
═══════════════════════════════════════════════════════════════════════════════

VERSION CHANGE: UNVERSIONED → 1.0.0
BUMP RATIONALE: Initial constitution creation with three core principles aligned 
                to project requirements: code quality, UX smoothness, retro styling.

MODIFIED PRINCIPLES:
  - Created: I. Code Quality First
  - Created: II. Smooth User Experience
  - Created: III. Retro Aesthetic Consistency

ADDED SECTIONS:
  - Core Principles (3 principles)
  - Quality Standards
  - Development Workflow
  - Governance

REMOVED SECTIONS:
  - None (initial creation)

TEMPLATE SYNC STATUS:
  ✅ plan-template.md - Constitution Check section aligns with new principles
  ✅ spec-template.md - User story format supports UX smoothness testing
  ✅ tasks-template.md - Task structure supports quality gates and parallel work
  ⚠ Commands/agent files - Generic guidance maintained (no agent-specific names)

FOLLOW-UP TODOs:
  - None - all placeholders filled with concrete values
  - Future: Consider adding performance benchmarks for UX smoothness metrics
  - Future: Consider creating retro style guide document as reference

NEXT STEPS:
  - Review constitution with team
  - Create retro design system documentation (colors, typography, animations)
  - Establish baseline metrics for UX smoothness (frame rates, response times)

═══════════════════════════════════════════════════════════════════════════════
-->

# Tea Brewing Monitor Constitution

## Core Principles

### I. Code Quality First

Code quality is non-negotiable and takes precedence over velocity. Every piece of code MUST be clean, maintainable, and testable.

**Non-Negotiable Rules:**

- **Readability**: Code MUST be self-documenting with clear variable/function names. Comments explain *why*, not *what*.
- **Modularity**: Functions MUST do one thing well. Maximum function length: 50 lines. Maximum file length: 300 lines.
- **Type Safety**: All functions MUST have explicit type annotations/declarations. No implicit `any` or dynamic types without justification.
- **Error Handling**: All error paths MUST be explicitly handled. No silent failures. All errors MUST provide actionable context.
- **Testing**: All business logic MUST have unit tests with >80% coverage. All user-facing features MUST have integration tests.
- **Code Review**: No code merged without peer review. Reviewers MUST verify principle compliance.

**Rationale**: The tea brewing experience depends on reliability. Poor code quality leads to bugs that disrupt the user's peaceful brewing ritual. Clean code enables rapid iteration on UX improvements without breaking existing functionality.

### II. Smooth User Experience

User interactions MUST feel instantaneous and effortless. The application MUST never interrupt the user's flow or create friction.

**Non-Negotiable Rules:**

- **Performance Targets**:
  - UI interactions MUST respond within 100ms (perceived instant)
  - Animations MUST run at 60fps minimum (16.67ms per frame)
  - Data updates MUST appear within 300ms
  - Page/screen transitions MUST complete within 200ms
- **Predictability**: UI behavior MUST be consistent. Same input always produces same output. No surprising state changes.
- **Feedback**: All user actions MUST receive immediate visual/audio feedback. Loading states required for any operation >100ms.
- **Error Recovery**: Errors MUST be gracefully handled with clear recovery paths. No dead ends or cryptic error messages.
- **Accessibility**: All interactive elements MUST be keyboard accessible and screen-reader compatible.
- **Offline Resilience**: Core timing functionality MUST work offline. Graceful degradation required for network-dependent features.

**Rationale**: Tea brewing is a meditative practice. Laggy, confusing, or unreliable software breaks the user's zen state. Smoothness builds trust and makes the tool disappear, allowing focus on the tea itself. Performance benchmarks ensure we maintain quality as features grow.

### III. Retro Aesthetic Consistency

The visual and interaction design MUST evoke nostalgia through consistent retro styling while remaining functional and accessible.

**Non-Negotiable Rules:**

- **Design System**: All UI components MUST follow the established retro design system:
  - Color palette: Earth tones, warm browns, muted greens, sepia/amber accents
  - Typography: Monospace fonts for data, serif for headings (reminiscent of 70s-90s design)
  - Visual elements: Pixel-art icons, skeuomorphic textures, subtle gradients
  - Layout: Grid-based, balanced, with generous whitespace
- **Authenticity**: Retro elements MUST be authentic to their era, not caricatures. Research period-appropriate design patterns.
- **Consistency**: All screens/pages MUST use the same design language. No mixing modern flat design with retro elements.
- **Animation Style**: Animations MUST feel mechanical/analog (easing curves that mimic physical movement, not springy modern animations).
- **Sound Design** (if applicable): Audio cues MUST use warm, analog sounds (clicks, chimes, gentle beeps) not digital bleeps.
- **Documentation**: Design decisions MUST be documented with era references and rationale.

**Rationale**: The retro aesthetic differentiates this application and creates an emotional connection with users who appreciate analog-era design. Consistency ensures polish and professionalism. Authentic retro design paired with modern UX smoothness creates a unique, delightful experience that honors tea's timeless tradition while providing modern convenience.

## Quality Standards

### Code Quality Gates

All code MUST pass these gates before merge:

1. **Linting**: Zero linting errors (warnings allowed with inline justification)
2. **Type Checking**: 100% type coverage, no type errors
3. **Tests**: All tests pass, coverage >80% for new code
4. **Performance**: No regressions in performance benchmarks
5. **Bundle Size**: No significant increase without justification (<5% growth per PR)

### UX Quality Gates

All features MUST pass these gates before release:

1. **Performance Audit**: Lighthouse/WebPageTest score >90 on performance
2. **Accessibility Audit**: WCAG 2.1 AA compliance verified
3. **Browser/Device Testing**: Works on target platforms (define based on analytics)
4. **Retro Consistency Check**: Design review confirms adherence to design system
5. **User Testing**: At least 3 users complete primary user journey successfully

## Development Workflow

### Feature Development Process

1. **Specification**: Write spec with user stories, acceptance criteria, and UX requirements
2. **Design Review**: Verify retro design consistency before implementation
3. **Test-First**: Write failing tests for acceptance criteria
4. **Implementation**: Implement feature following code quality principles
5. **Performance Audit**: Verify UX smoothness targets met
6. **Peer Review**: Code review verifying all three principles
7. **User Validation**: Test with real users before merge
8. **Documentation**: Update user docs and technical docs

### Testing Strategy

- **Unit Tests**: All business logic, utils, state management
- **Integration Tests**: User journeys, API interactions, data persistence
- **Performance Tests**: Frame rate monitoring, interaction latency, bundle size
- **Visual Regression Tests**: Prevent unintended retro design changes
- **Accessibility Tests**: Automated WCAG compliance checks

### Complexity Management

Complexity MUST be justified. Before adding abstraction layers, design patterns, or external dependencies:

1. Document the problem being solved
2. Explain why simpler alternatives are insufficient
3. Estimate maintenance cost vs. benefit
4. Get approval from at least one other developer

**Default to simplicity**: Start with the simplest solution. Refactor to abstraction only when duplication pain exceeds abstraction cost.

## Governance

### Constitutional Authority

This constitution supersedes all other development practices, guidelines, and documentation. When conflicts arise, constitutional principles take precedence.

### Amendment Process

1. **Proposal**: Amendments MUST be proposed via written document explaining:
   - What is being changed (principle addition/modification/removal)
   - Why the change is needed
   - Impact analysis on existing codebase and workflow
   - Migration plan if existing code violates new principle

2. **Review**: Amendments require approval from majority of active contributors

3. **Version Bump**:
   - **MAJOR** (X.0.0): Removing principles, backward-incompatible governance changes
   - **MINOR** (x.Y.0): Adding new principles, materially expanding existing principles
   - **PATCH** (x.y.Z): Clarifications, wording improvements, non-semantic changes

4. **Propagation**: After amendment approval, all dependent templates and documentation MUST be updated within same commit

### Compliance Review

- **Pull Request Review**: Every PR MUST be checked for constitutional compliance
- **Quarterly Audit**: Review codebase quarterly for principle adherence
- **Metrics Tracking**: Track quality metrics (test coverage, performance scores, accessibility scores)

### Template Alignment

The following templates MUST remain aligned with this constitution:

- `.specify/templates/plan-template.md` - Constitution Check section references these principles
- `.specify/templates/spec-template.md` - User stories verify UX smoothness and design consistency
- `.specify/templates/tasks-template.md` - Tasks include quality gates and testing requirements

**Version**: 1.0.0 | **Ratified**: 2026-01-07 | **Last Amended**: 2026-01-07
