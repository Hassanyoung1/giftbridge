# UI Component Library & Guidelines

## Purpose
Provide consistent, accessible, and testable UI primitives.

## Patterns
- Small, composable components: Button, Input, Modal, ProductCard, OrderTracker.
- Use shadcn/ui when possible; wrap it for consistent props.
- Storybook recommended for complex components.

## Component structure
``	ext
/components/ui/<component-name>/
  index.tsx
  styles.module.css (if needed)
  README.md
  <component-name>.test.tsx
  <component-name>.story.tsx (optional)
``
## Example: Button.tsx
- Props: `label: string; onClick?: () => void; disabled?: boolean;`
- Accessibility: native button element, supports aria-label.
- Tests: renders, disabled state, click handler.

## Accessibility checklist
- Semantic HTML
- Keyboard navigation
- Color contrast WCAG AA
- Aria attributes for dynamic content
