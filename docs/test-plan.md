# Test Plan — Gift Card QA Storefront (MVP Scope Lock)

## In-Scope Core User Flows
1. **Browse / filter gift cards:** View catalog, search by name, filter by category/denomination, show empty state when nothing matches.
2. **Add / update / remove cart items:** Add card, update quantity (including boundary checks), remove item, and recalculate subtotal/badge.
3. **Apply valid / invalid promo codes:** Valid code (e.g., `SAVE10`) applies discount once without double-stacking; blank, expired, or ineligible codes show inline errors.
4. **Simulate checkout outcomes:** Validate required fields (email) and trigger deterministic outcomes — **Approved** (order ID + clear cart), **Declined** (keep cart + retry), **Timeout** (recoverable error + retry).
5. **View order history (`localStorage`):** Persist completed orders across refreshes with date, items, promo/total paid, and status, plus an empty-history state.

## Out of Scope for MVP
- Real payment gateways, backend authentication/databases, and multi-currency FX.
