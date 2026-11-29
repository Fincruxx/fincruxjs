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

export interface ApiSuccessResponse<T> {
	success: SuccessFlag;
	message?: string;
	data?: T;
}

export interface AllCompaniesResponse {
	success: SuccessFlag;
	results_count?: number;
	data?: CompanyListItem[];
	message?: string;
}

export interface SearchCompanyResponse {
	success: SuccessFlag;
	query?: string;
	results_count?: number;
	search_results?: SearchResult[];
	message?: string;
}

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
