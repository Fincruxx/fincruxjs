# Changelog


## [0.4.0] - 2026-12-26

### Added

- `getMutualFunds(options?)` for the paginated direct-growth mutual fund directory with search, category, fund house, sort and pagination filters
- `getMutualFundFilters()` for categories and fund houses with scheme counts
- `searchMutualFunds(query)` for fund and fund house search
- `getMutualFund(slug)` for fund details, plans, returns, risk, SIP outcomes, benchmark comparison, facts and peers
- `getMutualFundNav(slug, options?)` for daily NAV history with a 1-20 year range
- `getMutualFundCategory(slug)` and `getMutualFundAmc(slug)` for category and fund-house listings
- `compareMutualFunds(slugs)` for comparing two to four funds on the same dates
- `getMutualFundComparisons()` and `getMutualFundComparisonCards()` for curated category comparisons
- Full TypeScript types for mutual fund responses and options
- `VALID_MUTUAL_FUND_SORTS` and `VALID_MUTUAL_FUND_ORDERS` exports

## [0.3.0] - 2026-11-30

### Added

- `getIPOs(options?)` for the IPO list with status, board, limit and offset
- `getIPO(slug)` for IPO details, GMP history and subscription distribution
- `getIPOGmp(options?)` for current GMP snapshots
- `getIPOCalendar(options?)` for bidding, allotment, refund and listing dates
- IPO response types and `VALID_IPO_STATUSES` / `VALID_IPO_BOARDS` exports

## [0.2.0] - 2026-11-14

### Added

- `getCompanyFilings(symbol, options?)` for recent announcements and annual reports, including original filing links, publication timestamps, and a title-derived `is_revised` flag
- `getCompanyNews(symbol, options?)` for paginated company news
- `statement_type` option on `getCompanyFinancials` (`standalone` by default, or `consolidated`)
- `VALID_STATEMENT_TYPES` export

### Changed

- `getCompanyFinancials` now accepts an optional second argument

## [0.1.0] - 2026-09-21

### Added

- Initial TypeScript/JavaScript client for the Fincrux API
- Company list, search, financials, historicals, corporate actions, and competitors
- `getFII` and `getDII` market activity methods
- Biome for linting and formatting
