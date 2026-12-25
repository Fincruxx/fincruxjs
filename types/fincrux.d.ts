export type HistoricalInterval =
	| '1minute'
	| '30minutes'
	| 'day'
	| 'week'
	| 'month';

export type MarketInterval = '1D' | '1M';

export type StatementType = 'standalone' | 'consolidated';

export type FIIDataType =
	| 'index_futures'
	| 'stock_futures'
	| 'index_options'
	| 'stock_options'
	| 'cash';

export type SuccessFlag = 'true' | 'false' | boolean;

export interface FincruxParams {
	api_key: string;
	root?: string;
	fetch?: typeof globalThis.fetch;
}

export interface CompanyListItem {
	name: string;
	trading_symbol: string;
}

export interface SearchResult {
	name: string;
	trading_symbol: string;
}

export type FinancialTable = string[][];

export interface TopRatios {
	ROE: string;
	ROCE: string;
	'Stock P/E': string;
	'Book Value': string;
	'Face Value': string;
	'High / Low': string;
	'Market Cap': string;
	'Current Price': string;
	'Dividend Yield': string;
}

export interface CompanyFinancialData {
	statement_type: StatementType;
	about: string;
	top_ratios: TopRatios;
	quaterly_results: FinancialTable;
	profit_and_loss: FinancialTable;
	balance_sheet: FinancialTable;
	cash_flows: FinancialTable;
	ratios: FinancialTable;
	shareholding_quarterly: FinancialTable;
	shareholding_yearly: FinancialTable;
	last_updated_at: string;
}

export interface GetCompanyFinancialsResponse {
	success: SuccessFlag;
	company: string;
	trading_symbol: string;
	data: CompanyFinancialData;
	message?: string;
}

export interface HistoricalCandle {
	time: string;
	open: number | string;
	high: number | string;
	low: number | string;
	close: number | string;
	volume: number | string;
}

export interface GetCompanyHistoricalsResponse {
	success: SuccessFlag;
	company?: string;
	data?: HistoricalCandle[];
	message?: string;
}

export interface MarketActivityRow {
	time_stamp: number;
	buy_amount: number;
	sell_amount: number;
	buy_contracts: number;
	sell_contracts: number;
	oi_contracts: number;
	oi_amount: number;
	total_long_contracts: number;
	total_short_contracts: number;
	total_call_long_contracts: number;
	total_put_long_contracts: number;
	total_call_short_contracts: number;
	total_put_short_contracts: number;
}

export type FIIActivityData = Partial<Record<FIIDataType, MarketActivityRow[]>>;

export interface GetHistoricalsOptions {
	interval?: HistoricalInterval;
	from_date?: string;
	to_date?: string;
}

export interface ForceUpdateOptions {
	force_update?: boolean;
}

export interface StatementOptions {
	statement_type?: StatementType;
}

export interface CompanyFilingAnnouncement {
	title: string;
	category: string | null;
	url: string;
	published_at: string | null;
	summary: string | null;
	is_revised: boolean;
}

export interface CompanyAnnualReport {
	title: string;
	year: string | null;
	url: string;
}

export interface CompanyFilingsData {
	announcements: CompanyFilingAnnouncement[];
	annual_reports: CompanyAnnualReport[];
	fetched_at: string;
}

export interface GetCompanyFilingsResponse {
	success: SuccessFlag;
	company: string;
	trading_symbol: string;
	data: CompanyFilingsData;
	message?: string;
}

export interface NewsArticle {
	heading: string;
	summary: string;
	thumbnail: string;
	article_link: string;
	published_time: number;
}

export interface NewsPageMetadata {
	page: {
		page_number: number;
		page_size: number;
		total_records: number;
		total_pages: number;
	};
}

export interface GetCompanyNewsResponse {
	company: string;
	trading_symbol: string;
	instrument_key: string | null;
	data: NewsArticle[];
	metadata: NewsPageMetadata;
	fetched_at: string | null;
	message?: string;
}

export interface NewsOptions {
	page_number?: number;
	page_size?: number;
}

export interface MarketQueryOptions {
	interval?: MarketInterval;
	from_date?: string;
	force_update?: boolean;
}

export type IPOStatus = 'upcoming' | 'open' | 'closed' | 'listed';

export type IPOBoard = 'mainboard' | 'sme';

export type IPOTrend = 'up' | 'down' | 'flat' | 'unknown';

export interface IPOGmpSnapshot {
	gmp_price: string | null;
	gmp_percent: string | null;
	estimated_listing_price: string | null;
	trend: IPOTrend;
	observed_at: string | null;
	is_disputed: boolean;
}

export interface IPOListItem {
	slug: string;
	name: string;
	display_name: string;
	board: IPOBoard;
	status: IPOStatus;
	industry: string | null;
	price_min: string | null;
	price_max: string | null;
	issue_price: string | null;
	lot_size: number | null;
	issue_size_cr: string | null;
	open_date: string | null;
	close_date: string | null;
	listing_date: string | null;
	total_subscription: string | null;
	gmp: IPOGmpSnapshot | null;
}

export interface IPOSubscriptionCategory {
	key: string;
	label: string;
	times: string | null;
	shares_applied: number | null;
	shares_offered: number | null;
	amount_cr: string | null;
}

export interface IPOSubscription {
	total_subscription: string | null;
	observed_at: string | null;
	categories: IPOSubscriptionCategory[];
}

export interface IPODetail extends IPOListItem {
	isin: string | null;
	symbol: string | null;
	minimum_quantity: number | null;
	allotment_date: string | null;
	refund_date: string | null;
	exchange: string | null;
	registrar: string | null;
	rhp_url: string | null;
	drhp_url: string | null;
	about: string;
	strengths: string[];
	risks: string[];
	last_synced_at: string | null;
	subscription: IPOSubscription | null;
}

export interface IPOGmpHistoryPoint {
	observed_at: string | null;
	gmp_price: string | null;
	gmp_percent: string | null;
	trend: IPOTrend;
}

export interface IPOListResponse {
	success: SuccessFlag;
	count: number;
	data: IPOListItem[];
	disclaimer?: string;
	message?: string;
}

export interface IPODetailResponse {
	success: SuccessFlag;
	data: IPODetail;
	gmp_history: IPOGmpHistoryPoint[];
	disclaimer?: string;
	message?: string;
}

export interface IPOCalendarItem {
	slug: string;
	name: string;
	board: IPOBoard;
	status: IPOStatus;
	open_date: string | null;
	close_date: string | null;
	allotment_date: string | null;
	refund_date: string | null;
	listing_date: string | null;
}

export interface IPOCalendarResponse {
	success: SuccessFlag;
	count: number;
	data: IPOCalendarItem[];
	message?: string;
}

export interface IPOListOptions {
	status?: IPOStatus | IPOStatus[] | string;
	board?: IPOBoard;
	limit?: number;
	offset?: number;
}

export interface IPOGmpOptions {
	status?: IPOStatus | IPOStatus[] | string;
	board?: IPOBoard;
}

export interface IPOCalendarOptions {
	from_date?: string;
	to_date?: string;
}

export type MutualFundSort =
	| 'name'
	| 'return_1y'
	| 'return_3y'
	| 'return_5y'
	| 'return_10y'
	| 'ter'
	| 'aum'
	| 'nav';

export type MutualFundOrder = 'asc' | 'desc';

export interface MutualFundAmcRef {
	name: string;
	slug: string;
}

export interface MutualFundCategoryRef {
	name: string;
	group: string;
	slug: string;
}

export interface MutualFundReturns {
	'1y': number | null;
	'3y': number | null;
	'5y': number | null;
	'10y'?: number | null;
	inception?: number | null;
}

export interface MutualFundRank {
	'1y': number | null;
	'3y': number | null;
	'5y': number | null;
	peers_1y?: number | null;
	peers_3y?: number | null;
	peers_5y?: number | null;
}

export interface MutualFundPeerCounts {
	'1y': number | null;
	'3y': number | null;
	'5y': number | null;
}

export interface MutualFundCard {
	slug: string;
	scheme_code: number;
	name: string;
	amc: MutualFundAmcRef | null;
	category: MutualFundCategoryRef | null;
	plan: string;
	option: string;
	nav: number | null;
	nav_date: string | null;
	aum_cr: number | null;
	ter: number | null;
	returns: MutualFundReturns;
	rank: MutualFundRank;
	peers: MutualFundPeerCounts;
	risk: {
		volatility_3y: number | null;
		max_dd_5y: number | null;
	};
}

export interface MutualFundDirectoryData {
	results: MutualFundCard[];
	total: number;
	page: number;
	page_size: number;
	pages: number;
	as_of: string | null;
	sort: string;
	order: string;
}

export interface MutualFundDirectoryResponse {
	success: SuccessFlag;
	results_count: number;
	data: MutualFundDirectoryData;
	message?: string;
}

export interface MutualFundFilterCategory {
	name: string;
	group: string;
	slug: string;
	count: number;
}

export interface MutualFundFilterAmc {
	name: string;
	slug: string;
	count: number;
}

export interface MutualFundFiltersResponse {
	success: SuccessFlag;
	results_count: number;
	data: {
		categories: MutualFundFilterCategory[];
		amcs: MutualFundFilterAmc[];
	};
	message?: string;
}

export interface MutualFundRisk {
	volatility_1y: number | null;
	volatility_3y: number | null;
	sharpe_3y: number | null;
	sortino_3y: number | null;
	max_dd_3y: number | null;
	max_dd_5y: number | null;
	max_dd_10y: number | null;
	dd_peak_date: string | null;
	dd_trough_date: string | null;
	dd_recovery_date: string | null;
	beta_3y: number | null;
	tracking_error_1y: number | null;
	upside_capture: number | null;
	downside_capture: number | null;
	risk_free_rate: number;
	risk_free_as_of: string | null;
	nav_note: string;
}

export interface MutualFundChart {
	points: { date: string; value: number }[];
	note: string;
}

export interface MutualFundBenchmarkBlock {
	name: string;
	return_3y: number | null;
	index_return_3y: number | null;
	difference_3y: number | null;
	beta_3y: number | null;
	tracking_error_1y: number | null;
	upside_capture: number | null;
	downside_capture: number | null;
	series: MutualFundChart;
}

export interface MutualFundSipYear {
	sip: {
		monthly: number;
		invested: number | null;
		value: number | null;
		xirr: number | null;
		instalments: number;
	};
	lump_sum: {
		invested: number | null;
		value: number | null;
		xirr: number | null;
	};
}

export interface MutualFundPlan {
	plan: string;
	option: string;
	code: number;
	nav: number | null;
	nav_date: string | null;
	ter: number | null;
	returns: MutualFundReturns;
}

export interface MutualFundManager {
	name: string;
	role: string | null;
	since: string | null;
}

export interface MutualFundDetail {
	slug: string;
	name: string;
	scheme: {
		code: number;
		isin: string;
		name: string;
		plan: string;
		option: string;
	};
	amc: MutualFundAmcRef | null;
	category: MutualFundCategoryRef | null;
	benchmark_name: string;
	nav: {
		value: number | null;
		date: string | null;
		change_pct?: number | null;
	};
	aum_cr: number | null;
	aum_date: string | null;
	ter: {
		direct: number | null;
		regular: number | null;
		date: string | null;
		category_median_direct: number | null;
		category_median_peers: number;
	};
	returns: MutualFundReturns;
	risk: MutualFundRisk | null;
	rank: MutualFundRank;
	benchmark: MutualFundBenchmarkBlock | null;
	sip: Record<string, MutualFundSipYear>;
	calendar_returns: Record<string, number | null>;
	facts: {
		launch_date: string | null;
		maturity_date: string | null;
		riskometer: string;
		benchmark: string;
		objective: string;
		asset_allocation: string;
		exit_load: string;
		min_application: number | null;
		min_sip: number | null;
		terms_sip: string;
		terms_redemption: string;
		registrar: string;
		custodian: string;
		auditor: string;
		face_value: number | null;
		managers: MutualFundManager[];
	};
	plans: MutualFundPlan[];
	plan_comparison: {
		direct_code: number;
		regular_code: number;
		direct_ter: number | null;
		regular_ter: number | null;
		direct_value_5y: number | null;
		regular_value_5y: number | null;
		gap_5y: number | null;
		invested: number;
	} | null;
	chart: MutualFundChart;
	peers: MutualFundCard[];
	as_of: string | null;
	disclaimer: string;
}

export interface MutualFundDetailResponse {
	success: SuccessFlag;
	results_count: number;
	data: MutualFundDetail;
	message?: string;
}

export interface MutualFundNavPoint {
	date: string;
	nav: number;
}

export interface MutualFundNavData {
	slug: string;
	scheme_code: number;
	points: MutualFundNavPoint[];
	note: string;
}

export interface MutualFundNavResponse {
	success: SuccessFlag;
	results_count: number;
	data: MutualFundNavData;
	message?: string;
}

export interface MutualFundCategoryPage {
	category: MutualFundCategoryRef;
	benchmark: string;
	funds: MutualFundCard[];
	stats: {
		count: number;
		median_1y: number | null;
		median_3y: number | null;
		median_5y: number | null;
		median_ter: number | null;
	};
	as_of: string | null;
	disclaimer: string;
}

export interface MutualFundCategoryResponse {
	success: SuccessFlag;
	results_count: number;
	data: MutualFundCategoryPage;
	message?: string;
}

export interface MutualFundAmcPage {
	amc: MutualFundAmcRef;
	funds: MutualFundCard[];
	count: number;
	as_of: string | null;
	disclaimer: string;
}

export interface MutualFundAmcResponse {
	success: SuccessFlag;
	results_count: number;
	data: MutualFundAmcPage;
	message?: string;
}

export interface MutualFundCompareFund {
	slug: string;
	name: string;
	amc: MutualFundAmcRef | null;
	category: MutualFundCategoryRef | null;
	nav: {
		value: number | null;
		date: string | null;
		change_pct?: number | null;
	};
	aum_cr: number | null;
	ter: MutualFundDetail['ter'];
	returns: MutualFundReturns;
	risk: MutualFundRisk | null;
	rank: MutualFundRank;
	benchmark_name: string;
	min_sip: number | null;
	radar: { axis: string; value: number | null }[];
	chart: MutualFundChart;
}

export interface MutualFundCompareResponse {
	success: SuccessFlag;
	results_count: number;
	data: {
		funds: MutualFundCompareFund[];
		as_of: string | null;
		disclaimer: string;
	};
	message?: string;
}

export interface MutualFundSearchResult {
	slug: string;
	name: string;
	amc: MutualFundAmcRef | null;
	category: MutualFundCategoryRef | null;
}

export interface MutualFundSearchResponse {
	success: SuccessFlag;
	results_count: number;
	data: {
		results: MutualFundSearchResult[];
		query: string;
	};
	message?: string;
}

export interface MutualFundComparisonPair {
	a: string;
	b: string;
	a_name: string;
	b_name: string;
	category: string;
	category_slug: string;
}

export interface MutualFundComparisonsResponse {
	success: SuccessFlag;
	results_count: number;
	data: {
		pairs: MutualFundComparisonPair[];
	};
	message?: string;
}

export interface MutualFundComparisonCardFund {
	slug: string;
	name: string;
	amc: MutualFundAmcRef | null;
	return_3y: number | null;
	return_1y: number | null;
	ter: number | null;
	aum_cr: number | null;
	spark: { date: string; value: number }[];
}

export interface MutualFundComparisonCard {
	a: string;
	b: string;
	category: string;
	category_slug: string;
	funds: MutualFundComparisonCardFund[];
}

export interface MutualFundComparisonCardsResponse {
	success: SuccessFlag;
	results_count: number;
	data: {
		cards: MutualFundComparisonCard[];
	};
	message?: string;
}

export interface MutualFundListOptions {
	q?: string;
	category?: string;
	amc?: string | string[];
	sort?: MutualFundSort;
	order?: MutualFundOrder;
	page?: number;
	page_size?: number;
}

export interface MutualFundNavOptions {
	years?: number;
}

export declare class FincruxError extends Error {
	readonly status?: number;
	readonly body?: unknown;
	constructor(message: string, options?: { status?: number; body?: unknown });
}

export declare class Fincrux {
	api_key: string;
	root: string;
	readonly VALID_INTERVALS: readonly HistoricalInterval[];
	readonly VALID_MARKET_INTERVALS: readonly MarketInterval[];
	readonly VALID_STATEMENT_TYPES: readonly StatementType[];
	readonly VALID_FII_DATA_TYPES: readonly FIIDataType[];
	readonly VALID_IPO_STATUSES: readonly IPOStatus[];
	readonly VALID_IPO_BOARDS: readonly IPOBoard[];
	readonly VALID_MUTUAL_FUND_SORTS: readonly MutualFundSort[];
	readonly VALID_MUTUAL_FUND_ORDERS: readonly MutualFundOrder[];
	readonly VERSION: string;
	readonly PACKAGE_URL: string;

	constructor(params: FincruxParams);

	allCompanies(): Promise<CompanyListItem[]>;
	searchCompany(query: string): Promise<SearchResult[]>;
	getCompanyFinancials(
		company_trading_symbol: string,
		options?: StatementOptions,
	): Promise<GetCompanyFinancialsResponse>;
	getCompanyFilings(
		company_trading_symbol: string,
		options?: ForceUpdateOptions,
	): Promise<CompanyFilingsData>;
	getCompanyNews(
		company_trading_symbol: string,
		options?: NewsOptions,
	): Promise<GetCompanyNewsResponse>;
	getCompanyHistoricals(
		company_trading_symbol: string,
		options?: GetHistoricalsOptions,
	): Promise<HistoricalCandle[]>;
	getCorporateActions(
		company_trading_symbol: string,
		options?: ForceUpdateOptions,
	): Promise<unknown>;
	getCompetitors(
		company_trading_symbol: string,
		options?: ForceUpdateOptions,
	): Promise<unknown>;
	getFII(
		data_type: FIIDataType | FIIDataType[] | string,
		options?: MarketQueryOptions,
	): Promise<FIIActivityData>;
	getDII(options?: MarketQueryOptions): Promise<MarketActivityRow[]>;
	getIPOs(options?: IPOListOptions): Promise<IPOListResponse>;
	getIPO(slug: string): Promise<IPODetailResponse>;
	getIPOGmp(options?: IPOGmpOptions): Promise<IPOListResponse>;
	getIPOCalendar(options?: IPOCalendarOptions): Promise<IPOCalendarResponse>;
	getMutualFunds(
		options?: MutualFundListOptions,
	): Promise<MutualFundDirectoryResponse>;
	getMutualFundFilters(): Promise<MutualFundFiltersResponse>;
	searchMutualFunds(query: string): Promise<MutualFundSearchResponse>;
	getMutualFund(slug: string): Promise<MutualFundDetailResponse>;
	getMutualFundNav(
		slug: string,
		options?: MutualFundNavOptions,
	): Promise<MutualFundNavResponse>;
	compareMutualFunds(
		slugs: string[] | string,
	): Promise<MutualFundCompareResponse>;
	getMutualFundComparisons(): Promise<MutualFundComparisonsResponse>;
	getMutualFundComparisonCards(): Promise<MutualFundComparisonCardsResponse>;
	getMutualFundCategory(slug: string): Promise<MutualFundCategoryResponse>;
	getMutualFundAmc(slug: string): Promise<MutualFundAmcResponse>;
}

export declare const VERSION: string;
export declare const DEFAULT_ROOT: string;
export declare const PACKAGE_URL: string;
export declare const VALID_INTERVALS: readonly HistoricalInterval[];
export declare const VALID_MARKET_INTERVALS: readonly MarketInterval[];
export declare const VALID_STATEMENT_TYPES: readonly StatementType[];
export declare const VALID_FII_DATA_TYPES: readonly FIIDataType[];
export declare const VALID_IPO_STATUSES: readonly IPOStatus[];
export declare const VALID_IPO_BOARDS: readonly IPOBoard[];
export declare const VALID_MUTUAL_FUND_SORTS: readonly MutualFundSort[];
export declare const VALID_MUTUAL_FUND_ORDERS: readonly MutualFundOrder[];
export declare const ROUTES: {
	readonly 'company.all': '/api/all_companies';
	readonly 'company.search': '/api/search/{query}';
	readonly 'company.financials': '/api/financials/{company_trading_symbol}';
	readonly 'company.filings': '/api/filings/{company_trading_symbol}';
	readonly 'company.news': '/api/news/{company_trading_symbol}';
	readonly 'company.historicals': '/api/historicals/{company_trading_symbol}';
	readonly 'company.corporate_actions': '/api/corporate-actions/{company_trading_symbol}';
	readonly 'company.competitors': '/api/competitors/{company_trading_symbol}';
	readonly 'market.fii': '/api/market/fii';
	readonly 'market.dii': '/api/market/dii';
	readonly 'ipo.list': '/api/ipos';
	readonly 'ipo.detail': '/api/ipos/{slug}';
	readonly 'ipo.gmp': '/api/ipos/gmp';
	readonly 'ipo.calendar': '/api/ipos/calendar';
	readonly 'mutual_funds.directory': '/api/mutual-funds/';
	readonly 'mutual_funds.filters': '/api/mutual-funds/filters';
	readonly 'mutual_funds.search': '/api/mutual-funds/search';
	readonly 'mutual_funds.detail': '/api/mutual-funds/{slug}';
	readonly 'mutual_funds.nav': '/api/mutual-funds/{slug}/nav';
	readonly 'mutual_funds.compare': '/api/mutual-funds/compare';
	readonly 'mutual_funds.comparisons': '/api/mutual-funds/comparisons';
	readonly 'mutual_funds.comparison_cards': '/api/mutual-funds/comparisons/cards';
	readonly 'mutual_funds.category': '/api/mutual-funds/category/{slug}';
	readonly 'mutual_funds.amc': '/api/mutual-funds/amc/{slug}';
};
