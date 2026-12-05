# SAYOD 111 Radar for n8n

Read company records, regulatory filings and feed timestamps from the SAYOD 111 API. The node returns the API's JSON response, including source metadata and any result limits.

## First workflow

In a self-hosted n8n instance with this node installed, connect Manual Trigger to **Sayod 111 Radar**. Select **Feed → Get Feed Freshness** and execute the node. Inspect the `feeds` array for the network, row count and last synchronization time. This request uses public data and needs no API key. To process the entries individually, add **Split Out** and select `feeds`.

| Resource | Operation | Access and result |
| --- | --- | --- |
| Feed | Get Feed Freshness | Public timestamps and counts in `feeds`. |
| Company | Get Cached Domain Record | Enter a business hostname and choose a mode. Returns existing indexed observations. An uncached domain can return HTTP 404. |
| Public Filing | Search SEC Form ADV RIAs | Enter a firm-name prefix. Matching rows appear in `data` within the server's public preview cap. |
| Public Filing | Get SEC Form D Startup Filings | Indexed operating-company filing rows in `data`. |
| Public Filing | Get Federal Recompete Records | Indexed federal contract records in `data`. |
| Feed | Get Authenticated Radar Feed | Select a vertical covered by your direct subscription. The optional change filter limits the result to changes reported by the feed. |

## Credentials

Public operations work with the credential field empty. For an entitled Radar feed, select an existing **Sayod 111 Radar API** credential and enter the direct API key issued for your subscription. The credential test calls `GET /v1/me` over HTTPS. HTTP 401 means authentication failed, 403 means the operation is unavailable for the plan, and 429 indicates an applicable quota or rate limit. A pricing-page visit does not issue a direct key.

Customers can use marketplace billing for the corresponding marketplace products. Each platform manages its own account, keys and results. A marketplace subscription does not activate direct Radar feeds.

- [Customer-authorized Shopify or WooCommerce catalog task on Apify](https://apify.com/sayod111/shopify-catalog-pricing-scraper/examples/authorized-store-catalog-ten-products)
- [SEC adviser records on Apify](https://apify.com/sayod111/sec-ria-wealthpulse)
- [CommercePulse plans on RapidAPI](https://rapidapi.com/sayod111/api/commercepulse-pro-shopify-woocommerce-salla-zid/pricing)

## Installation from source

Clone this public repository and run `npm ci`, `npm run build` and `npm test`. Use the compiled package with your self-hosted n8n custom-node installation. [n8n private node installation](https://docs.n8n.io/integrations/creating-nodes/deploy/install-private-nodes/)

## Public resources

[API specification](https://sayod111.com/openapi.json) · [Institutional data room](https://sayod111.com/data-room) · [SEC adviser lookup](https://sayod111.com/sec-lookup) · [Federal recompete finder](https://sayod111.com/recompete-finder) · [Batch lookup](https://sayod111.com/batch-audit) · [MCP endpoint](https://mcp.sayod111.com/mcp)
