🤖 AI Agent Rules – External Gift Catalog APIs
1. General Guidelines

All external API integrations must live inside backend/src/services/.

Use class-based service modules (one class per provider). Example:

GiftBasketsOverseasService.js

InterfloraService.js

One800FlowersService.js

AmazonPAService.js

Never mix provider logic inside controllers → controllers only call the unified GiftService.

Always return results in a normalized schema (see Section 3).

Use environment variables for API keys (process.env.*), not hardcoded secrets.

2. API Handling Rules

Use axios (or fetch) for HTTP requests.

Implement retry logic (3 attempts max with exponential backoff) for unstable APIs.

Always log provider errors → but return a graceful fallback response to the frontend.

If provider supports pagination, normalize it to platform pagination.

For caching:

Cache frequently used catalog data in Redis.

TTL = 24h for static catalog, 5m for live search.

3. Normalized Schema

Every provider’s response must be transformed into this standard JSON schema before returning to frontend:

{
  "id": "string",
  "name": "Chocolate Basket",
  "description": "Premium Belgian chocolates in a gift basket",
  "price": {
    "amount": 59.99,
    "currency": "USD"
  },
  "category": "Food & Hampers",
  "images": ["https://..."],
  "deliveryRegions": ["US", "UK", "CA", "NG"],
  "provider": "GiftBasketsOverseas"
}

4. Unified Gift Service

Create GiftService.js which imports all provider classes.

Responsibilities:

Decide which provider to query (based on region/category).

Merge results into a single response.

Apply sorting/filtering before sending to frontend.

Example method signatures:

class GiftService {
  static async fetchCatalog(region, category) {}
  static async searchGifts(query, region) {}
  static async placeOrder(provider, giftId, recipientData) {}
}

5. Provider Rules
GiftBasketsOverseas API

Used as primary fallback when others don’t support a region.

Always attach deliveryRegions from their catalog response.

Interflora API

Preferred for flowers in Europe/UK.

Always enrich product data with delivery timeframe if available.

1-800-Flowers API

Preferred for North American flowers, chocolates, gourmet baskets.

Always normalize product categories (map “Gourmet Food” → “Food & Hampers”).

Amazon PA-API

Preferred for gadgets, books, toys, homeware.

Must include asin as part of product id.

Always attach Amazon region (US, UK, DE, etc.).

6. Order Placement Rules

For physical gifts: always store provider order ID + tracking ID in DB.

For digital gifts: store redemption code / URL.

Always update OrderService after placing order with provider.

7. Testing Rules

Use Jest for unit tests.

Mock provider APIs using nock (no real API calls in tests).

Write integration tests for GiftService covering:

Successful catalog fetch

Provider fallback logic

Normalization correctness

8. Security & Performance

API keys → .env only, never committed.

Always verify provider response signatures (if supported).

Limit concurrent requests per provider (rate limiting).

Prefetch catalog daily into cache to reduce external API calls.

With these rules, the AI agent will know:

Where to place code (services layer, not controllers).

How to normalize provider responses.

When to fallback between APIs.

How to test integrations.