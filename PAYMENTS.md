# Payment configuration

The payment endpoint is disabled until all required server-side settings are present.

Set these environment variables on the server (never in the React client):

- `STRIPE_SECRET_KEY`: the Stripe secret key for the account/environment.
- `CLIENT_ORIGIN`: the exact browser origin allowed to call this API, for example `https://your-store.example`.
- `PRODUCT_CATALOG_JSON`: a JSON object mapping each Firestore product document ID to its authoritative price in **integer US cents**.

Example format (replace the placeholder ID and price with the real catalogue values):

```json
{"your-firestore-product-document-id":2500}
```

The browser sends only product IDs and quantities. The server calculates the total using this catalogue and compares it with the checkout amount before creating a Stripe charge. Unknown products, invalid quantities, duplicate product IDs, and mismatched totals are rejected.

Do not copy prices from the browser into this server catalogue without verifying them against the actual Firestore catalogue. Update the server catalogue whenever product prices change. The existing Stripe integration charges in USD.

The included rate limiter is process-local. Deployments with multiple server instances should use a shared rate-limit store. Use HTTPS in production and configure Stripe's live secret key only in the deployment environment's secret manager.
