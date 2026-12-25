export const DEFAULT_ROOT = 'https://api.fincrux.org';
export const PACKAGE_URL = 'https://fincrux.org';
export const VERSION = '0.4.0';

export const VALID_INTERVALS = [
	'1minute',
	'30minutes',
	'day',
	'week',
	'month',
] as const;

export const VALID_MARKET_INTERVALS = ['1D', '1M'] as const;

export const VALID_STATEMENT_TYPES = ['standalone', 'consolidated'] as const;

export const VALID_FII_DATA_TYPES = [
	'index_futures',
	'stock_futures',
	'index_options',
	'stock_options',
	'cash',
] as const;

export const VALID_IPO_STATUSES = [
	'upcoming',
	'open',
	'closed',
	'listed',
] as const;

export const VALID_IPO_BOARDS = ['mainboard', 'sme'] as const;

export const VALID_MUTUAL_FUND_SORTS = [
	'name',
	'return_1y',
	'return_3y',
	'return_5y',
	'return_10y',
	'ter',
	'aum',
	'nav',
] as const;

export const VALID_MUTUAL_FUND_ORDERS = ['asc', 'desc'] as const;

export const ROUTES = {
	'company.all': '/api/all_companies',
	'company.search': '/api/search/{query}',
	'company.financials': '/api/financials/{company_trading_symbol}',
	'company.filings': '/api/filings/{company_trading_symbol}',
	'company.news': '/api/news/{company_trading_symbol}',
	'company.historicals': '/api/historicals/{company_trading_symbol}',
	'company.corporate_actions':
		'/api/corporate-actions/{company_trading_symbol}',
	'company.competitors': '/api/competitors/{company_trading_symbol}',
	'market.fii': '/api/market/fii',
	'market.dii': '/api/market/dii',
	'ipo.list': '/api/ipos',
	'ipo.detail': '/api/ipos/{slug}',
	'ipo.gmp': '/api/ipos/gmp',
	'ipo.calendar': '/api/ipos/calendar',
	'mutual_funds.directory': '/api/mutual-funds/',
	'mutual_funds.filters': '/api/mutual-funds/filters',
	'mutual_funds.search': '/api/mutual-funds/search',
	'mutual_funds.detail': '/api/mutual-funds/{slug}',
	'mutual_funds.nav': '/api/mutual-funds/{slug}/nav',
	'mutual_funds.compare': '/api/mutual-funds/compare',
	'mutual_funds.comparisons': '/api/mutual-funds/comparisons',
	'mutual_funds.comparison_cards': '/api/mutual-funds/comparisons/cards',
	'mutual_funds.category': '/api/mutual-funds/category/{slug}',
	'mutual_funds.amc': '/api/mutual-funds/amc/{slug}',
} as const;
