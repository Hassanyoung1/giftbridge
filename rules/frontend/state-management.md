# State Management — Frontend

## Overview
Use **Zustand** for global app state (cart, auth cache). Use local component state for UI interactions.

## Store pattern
- Create a typed store under /apps/web/lib/store.ts
- Expose actions and selectors
- Example:
``	s
interface CartState {
  items: CartItem[];
  addItem: (i: CartItem) => void;
  removeItem: (id: string) => void;
}
``
## Server sync
- Sync orders with server after successful payment.
- Use optimistic updates for UX, reconcile on confirmation.

## Tests
- Unit test store actions + state transitions
