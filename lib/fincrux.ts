import {
	DEFAULT_ROOT,
	PACKAGE_URL,
	ROUTES,
	VALID_FII_DATA_TYPES,
	VALID_INTERVALS,
	VALID_IPO_BOARDS,
	VALID_IPO_STATUSES,
	VALID_MARKET_INTERVALS,
	VALID_MUTUAL_FUND_ORDERS,
	VALID_MUTUAL_FUND_SORTS,
	VALID_STATEMENT_TYPES,
	VERSION,
} from '../constants';
import type {
	AllCompaniesResponse,
	ApiSuccessResponse,
	CompanyFilingsData,
	CompanyListItem,
	FIIActivityData,
	FIIDataType,
	FincruxParams,
	ForceUpdateOptions,
	GetCompanyFilingsResponse,
	GetCompanyFinancialsResponse,
	GetCompanyHistoricalsResponse,
	GetCompanyNewsResponse,
	GetHistoricalsOptions,
	HistoricalInterval,
	IPOCalendarOptions,
	IPOCalendarResponse,
	IPODetailResponse,
	IPOGmpOptions,
	IPOListOptions,
	IPOListResponse,
	IPOStatus,
	MarketActivityRow,
	MarketInterval,
	MarketQueryOptions,
	MutualFundAmcResponse,
	MutualFundCategoryResponse,
	MutualFundCompareResponse,
	MutualFundComparisonCardsResponse,
	MutualFundComparisonsResponse,
	MutualFundDetailResponse,
	MutualFundDirectoryResponse,
	MutualFundFiltersResponse,
	MutualFundListOptions,
	MutualFundNavOptions,
	MutualFundNavResponse,
	MutualFundOrder,
	MutualFundSearchResponse,
	MutualFundSort,
	NewsOptions,
	SearchCompanyResponse,
	SearchResult,
	StatementOptions,
	StatementType,
} from '../interfaces';
import { cleanParams, FincruxError, isSuccess, messageFromBody } from './utils';

/**
 * @classdesc API client for the Fincrux REST API.
 *
 * Getting started
 * ---------------
 * ~~~~
 * import { Fincrux } from 'fincrux';
 *
 * const fc = new Fincrux({ api_key: 'your_api_key' });
 *
 * async function init() {
 *   try {
 *     const companies = await fc.allCompanies();
 *     console.log(companies.slice(0, 5));
 *   } catch (err) {
 *     console.error(err);
 *   }
 * }
 * init();
 * ~~~~
 *
 * @constructor
 * @name Fincrux
 * @param {Object} params Init params.
 * @param {string} params.api_key API key issued to you.
 * @param {string} [params.root='https://api.fincrux.org'] API end point root.
 * @param {function} [params.fetch] Optional fetch implementation.
 */
export class Fincrux {
	api_key: string;
	root: string;
	private readonly _fetch: typeof globalThis.fetch;

	readonly VALID_INTERVALS = VALID_INTERVALS;
	readonly VALID_MARKET_INTERVALS = VALID_MARKET_INTERVALS;
	readonly VALID_STATEMENT_TYPES = VALID_STATEMENT_TYPES;
	readonly VALID_FII_DATA_TYPES = VALID_FII_DATA_TYPES;
	readonly VALID_IPO_STATUSES = VALID_IPO_STATUSES;
	readonly VALID_IPO_BOARDS = VALID_IPO_BOARDS;
	readonly VALID_MUTUAL_FUND_SORTS = VALID_MUTUAL_FUND_SORTS;
	readonly VALID_MUTUAL_FUND_ORDERS = VALID_MUTUAL_FUND_ORDERS;
	readonly VERSION = VERSION;
	readonly PACKAGE_URL = PACKAGE_URL;

	constructor(params: FincruxParams) {
		if (!params?.api_key) {
			throw new FincruxError('api_key is required');
		}
		this.api_key = params.api_key;
		this.root = (params.root ?? DEFAULT_ROOT).replace(/\/+$/, '');
		this._fetch = params.fetch ?? globalThis.fetch.bind(globalThis);
	}

	/**
	 * Fetches a list of all companies.
	 */
	async allCompanies(): Promise<CompanyListItem[]> {
		const response = await this._get<AllCompaniesResponse>('company.all');
		return response.data ?? [];
	}

	/**
	 * Searches for companies by name.
	 * @param query Company name or fragment to search for.
	 */
	async searchCompany(query: string): Promise<SearchResult[]> {
		const response = await this._get<SearchCompanyResponse>('company.search', {
			query,
		});
		return response.search_results ?? [];
	}

	/**
	 * Fetches financial statements and ratios for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Statement type (`standalone` by default).
	 */
	async getCompanyFinancials(
		company_trading_symbol: string,
		options: StatementOptions = {},
	): Promise<GetCompanyFinancialsResponse> {
		const statement_type: StatementType =
			options.statement_type ?? 'standalone';
		if (
			!(VALID_STATEMENT_TYPES as readonly string[]).includes(statement_type)
		) {
			throw new FincruxError(
				`Invalid statement_type. Choose from: ${VALID_STATEMENT_TYPES.join(', ')}`,
			);
		}

		return this._get<GetCompanyFinancialsResponse>(
			'company.financials',
			{ company_trading_symbol },
			{ statement_type },
		);
	}

	/**
	 * Fetches recent announcements and annual reports for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Optional force_update flag.
	 */
	async getCompanyFilings(
		company_trading_symbol: string,
		options: ForceUpdateOptions = {},
	): Promise<CompanyFilingsData> {
		const response = await this._get<GetCompanyFilingsResponse>(
			'company.filings',
			{ company_trading_symbol },
			{ force_update: options.force_update ?? false },
		);

		if (isSuccess(response.success)) {
			return response.data;
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch filings'),
			{ body: response },
		);
	}

	/**
	 * Fetches recent news articles for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Page number and page size.
	 */
	async getCompanyNews(
		company_trading_symbol: string,
		options: NewsOptions = {},
	): Promise<GetCompanyNewsResponse> {
		const response = await this._get<GetCompanyNewsResponse>(
			'company.news',
			{ company_trading_symbol },
			{
				page_number: options.page_number ?? 1,
				page_size: options.page_size ?? 20,
			},
		);

		if (Array.isArray(response.data)) {
			return response;
		}
		throw new FincruxError(messageFromBody(response, 'Failed to fetch news'), {
			body: response,
		});
	}

	/**
	 * Fetches OHLC historical candles for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Candle interval and date range.
	 */
	async getCompanyHistoricals(
		company_trading_symbol: string,
		options: GetHistoricalsOptions = {},
	): Promise<GetCompanyHistoricalsResponse['data']> {
		const interval: HistoricalInterval = options.interval ?? 'day';
		if (!(VALID_INTERVALS as readonly string[]).includes(interval)) {
			throw new FincruxError(
				`Invalid interval. Choose from: ${VALID_INTERVALS.join(', ')}`,
			);
		}

		const response = await this._get<GetCompanyHistoricalsResponse>(
			'company.historicals',
			{ company_trading_symbol },
			{
				interval,
				from_date: options.from_date,
				to_date: options.to_date,
			},
		);

		if (isSuccess(response.success)) {
			return response.data ?? [];
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch historicals'),
			{ body: response },
		);
	}

	/**
	 * Fetches corporate actions for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Optional force_update flag.
	 */
	async getCorporateActions(
		company_trading_symbol: string,
		options: ForceUpdateOptions = {},
	): Promise<unknown> {
		const response = await this._get<ApiSuccessResponse<unknown>>(
			'company.corporate_actions',
			{ company_trading_symbol },
			{ force_update: options.force_update ?? false },
		);

		if (isSuccess(response.success)) {
			return response.data ?? response;
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch corporate actions'),
			{ body: response },
		);
	}

	/**
	 * Fetches peer competitors for a company.
	 * @param company_trading_symbol NSE trading symbol.
	 * @param options Optional force_update flag.
	 */
	async getCompetitors(
		company_trading_symbol: string,
		options: ForceUpdateOptions = {},
	): Promise<unknown> {
		const response = await this._get<ApiSuccessResponse<unknown>>(
			'company.competitors',
			{ company_trading_symbol },
			{ force_update: options.force_update ?? false },
		);

		if (isSuccess(response.success)) {
			return response.data ?? response;
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch competitors'),
			{ body: response },
		);
	}

	/**
	 * Fetches FII activity for NSE cash and F&amp;O segments.
	 * @param data_type One or more of index_futures, stock_futures,
	 *   index_options, stock_options, cash.
	 * @param options Interval, from_date, and force_update.
	 */
	async getFII(
		data_type: FIIDataType | FIIDataType[] | string,
		options: MarketQueryOptions = {},
	): Promise<FIIActivityData> {
		const interval: MarketInterval = options.interval ?? '1D';
		if (!(VALID_MARKET_INTERVALS as readonly string[]).includes(interval)) {
			throw new FincruxError(
				`Invalid interval. Choose from: ${VALID_MARKET_INTERVALS.join(', ')}`,
			);
		}

		const types = this._normalizeFIIDataTypes(data_type);
		for (const item of types) {
			if (!(VALID_FII_DATA_TYPES as readonly string[]).includes(item)) {
				throw new FincruxError(
					`Invalid data_type "${item}". Choose from: ${VALID_FII_DATA_TYPES.join(', ')}`,
				);
			}
		}

		const response = await this._get<ApiSuccessResponse<FIIActivityData>>(
			'market.fii',
			undefined,
			{
				data_type: types.join(','),
				interval,
				from: options.from_date,
				force_update: options.force_update ?? false,
			},
		);

		if (isSuccess(response.success)) {
			return response.data ?? {};
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch FII activity'),
			{ body: response },
		);
	}

	/**
	 * Fetches DII activity for NSE cash segment.
	 * @param options Interval, from_date, and force_update.
	 */
	async getDII(options: MarketQueryOptions = {}): Promise<MarketActivityRow[]> {
		const interval: MarketInterval = options.interval ?? '1D';
		if (!(VALID_MARKET_INTERVALS as readonly string[]).includes(interval)) {
			throw new FincruxError(
				`Invalid interval. Choose from: ${VALID_MARKET_INTERVALS.join(', ')}`,
			);
		}

		const response = await this._get<ApiSuccessResponse<MarketActivityRow[]>>(
			'market.dii',
			undefined,
			{
				interval,
				from: options.from_date,
				force_update: options.force_update ?? false,
			},
		);

		if (isSuccess(response.success)) {
			return response.data ?? [];
		}
		throw new FincruxError(
			messageFromBody(response, 'Failed to fetch DII activity'),
			{ body: response },
		);
	}

	/**
	 * Fetches IPOs, optionally filtered by status and board.
	 * @param options Status, board, limit and offset.
	 */
	async getIPOs(options: IPOListOptions = {}): Promise<IPOListResponse> {
		const status = this._normalizeIPOStatuses(options.status);
		const board = this._validateIPOBoard(options.board);
		const limit = this._validateIPOLimit(options.limit);
		const offset = this._validateIPOOffset(options.offset);

		return this._get<IPOListResponse>('ipo.list', undefined, {
			status,
			board,
			limit,
			offset,
		});
	}

	/**
	 * Fetches one IPO with GMP history and subscription distribution.
	 * @param slug Stable IPO slug from getIPOs().
	 */
	async getIPO(slug: string): Promise<IPODetailResponse> {
		const value = String(slug ?? '').trim();
		if (!value) {
			throw new FincruxError('slug is required');
		}
		return this._get<IPODetailResponse>('ipo.detail', { slug: value });
	}

	/**
	 * Fetches current GMP snapshots for IPOs.
	 * @param options Status and board filters.
	 */
	async getIPOGmp(options: IPOGmpOptions = {}): Promise<IPOListResponse> {
		const status = this._normalizeIPOStatuses(options.status);
		const board = this._validateIPOBoard(options.board);

		return this._get<IPOListResponse>('ipo.gmp', undefined, {
			status,
			board,
		});
	}

	/**
	 * Fetches IPO bidding, allotment, refund and listing dates.
	 * @param options Date range in YYYY-MM-DD format.
	 */
	async getIPOCalendar(
		options: IPOCalendarOptions = {},
	): Promise<IPOCalendarResponse> {
		const fromDate = this._validateISODate(options.from_date, 'from_date');
		const toDate = this._validateISODate(options.to_date, 'to_date');

		return this._get<IPOCalendarResponse>('ipo.calendar', undefined, {
			from: fromDate,
			to: toDate,
		});
	}

	/**
	 * Fetches the paginated direct-growth mutual fund directory.
	 * @param options Search, category, fund house, sort and pagination filters.
	 */
	async getMutualFunds(
		options: MutualFundListOptions = {},
	): Promise<MutualFundDirectoryResponse> {
		const q = this._cleanOptionalText(options.q);
		const category = this._normalizeSlug(options.category, 'category', false);
		const amc = this._normalizeAmcFilter(options.amc);
		const sort = this._validateMutualFundSort(options.sort);
		const order = this._validateMutualFundOrder(options.order);
		const page = this._validateIntegerInRange(options.page, 'page', 1, 1000);
		const page_size = this._validateIntegerInRange(
			options.page_size,
			'page_size',
			1,
			100,
		);

		return this._get<MutualFundDirectoryResponse>(
			'mutual_funds.directory',
			undefined,
			{ q, category, amc, sort, order, page, page_size },
		);
	}

	/**
	 * Fetches mutual fund categories and fund houses with scheme counts.
	 */
	async getMutualFundFilters(): Promise<MutualFundFiltersResponse> {
		return this._get<MutualFundFiltersResponse>('mutual_funds.filters');
	}

	/**
	 * Searches mutual fund families and fund houses by name.
	 * @param query Fund or fund house name.
	 */
	async searchMutualFunds(query: string): Promise<MutualFundSearchResponse> {
		const value = this._cleanOptionalText(query);
		if (!value) {
			throw new FincruxError('query is required');
		}
		return this._get<MutualFundSearchResponse>(
			'mutual_funds.search',
			undefined,
			{ q: value },
		);
	}

	/**
	 * Fetches one mutual fund family with plans, returns, cost and risk.
	 * @param slug Fund family slug.
	 */
	async getMutualFund(slug: string): Promise<MutualFundDetailResponse> {
		const fundSlug = this._normalizeSlug(slug, 'fund') as string;
		return this._get<MutualFundDetailResponse>('mutual_funds.detail', {
			slug: fundSlug,
		});
	}

	/**
	 * Fetches daily NAV history for a mutual fund family's direct plan.
	 * @param slug Fund family slug.
	 * @param options Number of years, 1-20 (default 10).
	 */
	async getMutualFundNav(
		slug: string,
		options: MutualFundNavOptions = {},
	): Promise<MutualFundNavResponse> {
		const fundSlug = this._normalizeSlug(slug, 'fund') as string;
		const years =
			this._validateIntegerInRange(options.years, 'years', 1, 20) ?? 10;
		return this._get<MutualFundNavResponse>(
			'mutual_funds.nav',
			{ slug: fundSlug },
			{ years },
		);
	}

	/**
	 * Fetches all eligible funds in one category with median statistics.
	 * @param slug Category slug.
	 */
	async getMutualFundCategory(
		slug: string,
	): Promise<MutualFundCategoryResponse> {
		const categorySlug = this._normalizeSlug(slug, 'category') as string;
		return this._get<MutualFundCategoryResponse>('mutual_funds.category', {
			slug: categorySlug,
		});
	}

	/**
	 * Fetches all eligible funds from one fund house.
	 * @param slug Fund house slug.
	 */
	async getMutualFundAmc(slug: string): Promise<MutualFundAmcResponse> {
		const amcSlug = this._normalizeSlug(slug, 'amc') as string;
		return this._get<MutualFundAmcResponse>('mutual_funds.amc', {
			slug: amcSlug,
		});
	}

	/**
	 * Compares two to four mutual fund families on the same dates.
	 * @param slugs Fund family slugs as an array or comma-separated string.
	 */
	async compareMutualFunds(
		slugs: string[] | string,
	): Promise<MutualFundCompareResponse> {
		const values = this._normalizeComparisonSlugs(slugs);
		return this._get<MutualFundCompareResponse>(
			'mutual_funds.compare',
			undefined,
			{ slugs: values.join(',') },
		);
	}

	/**
	 * Fetches curated mutual fund comparison pairs for each category.
	 */
	async getMutualFundComparisons(): Promise<MutualFundComparisonsResponse> {
		return this._get<MutualFundComparisonsResponse>('mutual_funds.comparisons');
	}

	/**
	 * Fetches curated comparison pairs with fund summaries and sparklines.
	 */
	async getMutualFundComparisonCards(): Promise<MutualFundComparisonCardsResponse> {
		return this._get<MutualFundComparisonCardsResponse>(
			'mutual_funds.comparison_cards',
		);
	}

	private _cleanOptionalText(value: string | undefined): string | undefined {
		if (value === undefined || value === null) return undefined;
		const text = String(value).trim();
		return text || undefined;
	}

	private _normalizeSlug(
		value: string | undefined | null,
		name: string,
		required = true,
	): string | undefined {
		if (value === undefined || value === null || String(value).trim() === '') {
			if (required) {
				throw new FincruxError(`${name} slug is required`);
			}
			return undefined;
		}
		const slug = String(value).trim().toLowerCase();
		if (!/^[a-z0-9][a-z0-9-]{0,259}$/.test(slug)) {
			throw new FincruxError(`Invalid ${name} slug`);
		}
		return slug;
	}

	private _normalizeAmcFilter(
		amc: string | string[] | undefined,
	): string | undefined {
		if (amc === undefined || amc === null) return undefined;
		const raw = Array.isArray(amc) ? amc : String(amc).split(',');
		const values: string[] = [];
		for (const part of raw) {
			if (part === undefined || part === null || String(part).trim() === '') {
				continue;
			}
			const slug = this._normalizeSlug(String(part), 'amc') as string;
			if (!values.includes(slug)) values.push(slug);
		}
		return values.length ? values.join(',') : undefined;
	}

	private _validateMutualFundSort(
		sort: MutualFundSort | undefined,
	): MutualFundSort | undefined {
		const value = this._cleanOptionalText(sort);
		if (value === undefined) return undefined;
		const normalized = value.toLowerCase();
		if (!(VALID_MUTUAL_FUND_SORTS as readonly string[]).includes(normalized)) {
			throw new FincruxError(
				`Invalid sort. Choose from: ${VALID_MUTUAL_FUND_SORTS.join(', ')}`,
			);
		}
		return normalized as MutualFundSort;
	}

	private _validateMutualFundOrder(
		order: MutualFundOrder | undefined,
	): MutualFundOrder | undefined {
		const value = this._cleanOptionalText(order);
		if (value === undefined) return undefined;
		const normalized = value.toLowerCase();
		if (!(VALID_MUTUAL_FUND_ORDERS as readonly string[]).includes(normalized)) {
			throw new FincruxError(
				`Invalid order. Choose from: ${VALID_MUTUAL_FUND_ORDERS.join(', ')}`,
			);
		}
		return normalized as MutualFundOrder;
	}

	private _validateIntegerInRange(
		value: number | undefined,
		name: string,
		minimum: number,
		maximum: number,
	): number | undefined {
		if (value === undefined || value === null) return undefined;
		if (!Number.isInteger(value) || value < minimum || value > maximum) {
			throw new FincruxError(
				`${name} must be an integer between ${minimum} and ${maximum}`,
			);
		}
		return value;
	}

	private _normalizeComparisonSlugs(slugs: string[] | string): string[] {
		let raw: unknown[];
		if (Array.isArray(slugs)) {
			raw = slugs;
		} else if (typeof slugs === 'string') {
			raw = slugs.split(',');
		} else {
			throw new FincruxError(
				'slugs must be an array or comma-separated string',
			);
		}
		const values: string[] = [];
		for (const item of raw) {
			if (item === undefined || item === null || String(item).trim() === '') {
				continue;
			}
			const slug = this._normalizeSlug(String(item), 'fund') as string;
			if (!values.includes(slug)) values.push(slug);
		}
		if (values.length < 2 || values.length > 4) {
			throw new FincruxError('slugs must contain between 2 and 4 funds');
		}
		return values;
	}

	private _normalizeFIIDataTypes(
		data_type: FIIDataType | FIIDataType[] | string,
	): string[] {
		if (Array.isArray(data_type)) {
			return data_type
				.map((item) => String(item).trim().toLowerCase())
				.filter(Boolean);
		}
		return String(data_type)
			.split(',')
			.map((part) => part.trim().toLowerCase())
			.filter(Boolean);
	}

	private _normalizeIPOStatuses(
		status: IPOStatus | IPOStatus[] | string | undefined,
	): string | undefined {
		if (status === undefined || status === null || status === '') {
			return undefined;
		}
		const values = (Array.isArray(status) ? status : String(status).split(','))
			.map((value) => String(value).trim().toLowerCase())
			.filter(Boolean);

		if (!values.length) {
			throw new FincruxError('At least one IPO status is required');
		}
		for (const value of values) {
			if (!(VALID_IPO_STATUSES as readonly string[]).includes(value)) {
				throw new FincruxError(
					`Invalid IPO status "${value}". Choose from: ${VALID_IPO_STATUSES.join(', ')}`,
				);
			}
		}
		return [...new Set(values)].join(',');
	}

	private _validateIPOBoard(board: string | undefined): string | undefined {
		if (board === undefined || board === null || board === '') {
			return undefined;
		}
		const value = String(board).trim().toLowerCase();
		if (!(VALID_IPO_BOARDS as readonly string[]).includes(value)) {
			throw new FincruxError(
				`Invalid board. Choose from: ${VALID_IPO_BOARDS.join(', ')}`,
			);
		}
		return value;
	}

	private _validateIPOLimit(limit: number | undefined): number | undefined {
		if (limit === undefined) return undefined;
		if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
			throw new FincruxError('limit must be an integer between 1 and 100');
		}
		return limit;
	}

	private _validateIPOOffset(offset: number | undefined): number | undefined {
		if (offset === undefined) return undefined;
		if (!Number.isInteger(offset) || offset < 0) {
			throw new FincruxError('offset must be an integer zero or greater');
		}
		return offset;
	}

	private _validateISODate(
		value: string | undefined,
		name: string,
	): string | undefined {
		if (value === undefined || value === null || value === '') {
			return undefined;
		}
		if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
			throw new FincruxError(`${name} must use YYYY-MM-DD`);
		}
		const parsed = new Date(`${value}T00:00:00Z`);
		if (
			Number.isNaN(parsed.getTime()) ||
			parsed.toISOString().slice(0, 10) !== value
		) {
			throw new FincruxError(`${name} is not a valid date`);
		}
		return value;
	}

	private async _get<T>(
		route: keyof typeof ROUTES,
		urlArgs?: Record<string, string>,
		params?: Record<string, string | number | boolean | null | undefined>,
	): Promise<T> {
		let path: string = ROUTES[route];
		if (urlArgs) {
			for (const [key, value] of Object.entries(urlArgs)) {
				path = path.replace(`{${key}}`, encodeURIComponent(value));
			}
		}

		const query = cleanParams({
			api_key: this.api_key,
			...params,
		});
		const url = new URL(`${this.root}${path}`);
		if (query) {
			for (const [key, value] of Object.entries(query)) {
				url.searchParams.set(key, value);
			}
		}

		const response = await this._fetch(url.toString(), {
			method: 'GET',
			headers: {
				Accept: 'application/json',
				'User-Agent': `fincruxjs/${VERSION}`,
			},
		});

		let body: unknown;
		const text = await response.text();
		try {
			body = text ? JSON.parse(text) : null;
		} catch {
			body = text;
		}

		if (!response.ok) {
			throw new FincruxError(
				messageFromBody(body, `HTTP ${response.status} ${response.statusText}`),
				{ status: response.status, body },
			);
		}

		return body as T;
	}
}
