'use strict';

const assert = require('assert');
const {
	Fincrux,
	FincruxError,
	VALID_INTERVALS,
	VALID_MUTUAL_FUND_ORDERS,
	VALID_MUTUAL_FUND_SORTS,
} = require('../dist/lib');

describe('Fincrux', function () {
	it('requires api_key', function () {
		assert.throws(
			() => new Fincrux({}),
			(err) => err instanceof FincruxError,
		);
	});

	it('exposes valid intervals', function () {
		const fc = new Fincrux({ api_key: 'test' });
		assert.ok(fc.VALID_INTERVALS.includes('day'));
		assert.deepStrictEqual([...VALID_INTERVALS], [...fc.VALID_INTERVALS]);
	});

	it('rejects invalid historical interval', async function () {
		const fc = new Fincrux({ api_key: 'test' });
		await assert.rejects(
			() =>
				fc.getCompanyHistoricals('RELIANCE', {
					interval: 'invalid',
				}),
			(err) => err instanceof FincruxError,
		);
	});

	it('rejects invalid FII data_type', async function () {
		const fc = new Fincrux({ api_key: 'test' });
		await assert.rejects(
			() => fc.getFII('not_a_type'),
			(err) => err instanceof FincruxError,
		);
	});

	it('rejects invalid statement_type', async function () {
		const fc = new Fincrux({ api_key: 'test' });
		await assert.rejects(
			() =>
				fc.getCompanyFinancials('RELIANCE', {
					statement_type: 'invalid',
				}),
			(err) => err instanceof FincruxError,
		);
	});

	it('sends statement_type and reads filings/news routes', async function () {
		const calls = [];
		const fetchMock = async (url) => {
			calls.push(String(url));
			if (String(url).includes('/filings/')) {
				return {
					ok: true,
					status: 200,
					statusText: 'OK',
					text: async () =>
						JSON.stringify({
							success: 'true',
							data: {
								announcements: [],
								annual_reports: [],
								fetched_at: '2026-11-14T00:00:00',
							},
						}),
				};
			}
			if (String(url).includes('/news/')) {
				return {
					ok: true,
					status: 200,
					statusText: 'OK',
					text: async () =>
						JSON.stringify({
							company: 'Reliance',
							trading_symbol: 'RELIANCE',
							instrument_key: 'NSE_EQ|INE002A01018',
							data: [],
							metadata: {
								page: {
									page_number: 2,
									page_size: 10,
									total_records: 0,
									total_pages: 0,
								},
							},
							fetched_at: null,
						}),
				};
			}
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({
						success: 'true',
						company: 'Reliance',
						trading_symbol: 'RELIANCE',
						data: { statement_type: 'consolidated' },
					}),
			};
		};

		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });
		await fc.getCompanyFinancials('RELIANCE', {
			statement_type: 'consolidated',
		});
		await fc.getCompanyFilings('RELIANCE');
		const news = await fc.getCompanyNews('RELIANCE', {
			page_number: 2,
			page_size: 10,
		});

		assert.ok(calls[0].includes('statement_type=consolidated'));
		assert.ok(calls[1].includes('/api/filings/RELIANCE'));
		assert.ok(calls[2].includes('page_number=2'));
		assert.ok(calls[2].includes('page_size=10'));
		assert.strictEqual(news.metadata.page.page_number, 2);
	});

	it('builds IPO list filters and reads the response', async function () {
		let calledUrl = '';
		const fetchMock = async (url) => {
			calledUrl = String(url);
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({
						success: 'true',
						count: 1,
						data: [{ slug: 'test-ipo' }],
					}),
			};
		};

		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });
		const response = await fc.getIPOs({
			status: ['Open', 'upcoming'],
			board: 'sme',
			limit: 20,
			offset: 10,
		});

		assert.strictEqual(response.count, 1);
		assert.ok(calledUrl.includes('/api/ipos?'));
		assert.ok(calledUrl.includes('status=open%2Cupcoming'));
		assert.ok(calledUrl.includes('board=sme'));
		assert.ok(calledUrl.includes('limit=20'));
		assert.ok(calledUrl.includes('offset=10'));
	});

	it('fetches IPO detail by slug', async function () {
		let calledUrl = '';
		const fetchMock = async (url) => {
			calledUrl = String(url);
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({
						success: 'true',
						data: { slug: 'test-ipo' },
						gmp_history: [],
					}),
			};
		};

		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });
		const response = await fc.getIPO('test-ipo');

		assert.strictEqual(response.data.slug, 'test-ipo');
		assert.ok(calledUrl.includes('/api/ipos/test-ipo?'));
	});

	it('maps IPO calendar dates and validates filters', async function () {
		let calledUrl = '';
		const fetchMock = async (url) => {
			calledUrl = String(url);
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({ success: 'true', count: 0, data: [] }),
			};
		};

		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });
		await fc.getIPOCalendar({
			from_date: '2026-12-01',
			to_date: '2026-12-31',
		});

		assert.ok(calledUrl.includes('/api/ipos/calendar?'));
		assert.ok(calledUrl.includes('from=2026-12-01'));
		assert.ok(calledUrl.includes('to=2026-12-31'));

		await assert.rejects(() => fc.getIPOs({ status: 'soon' }), FincruxError);
		await assert.rejects(() => fc.getIPOs({ board: 'nasdaq' }), FincruxError);
		await assert.rejects(() => fc.getIPOs({ limit: 500 }), FincruxError);
		await assert.rejects(
			() => fc.getIPOCalendar({ from_date: '01-12-2026' }),
			FincruxError,
		);
	});

	it('exposes mutual fund sort and order constants', function () {
		const fc = new Fincrux({ api_key: 'test' });
		assert.ok(fc.VALID_MUTUAL_FUND_SORTS.includes('return_3y'));
		assert.ok(fc.VALID_MUTUAL_FUND_ORDERS.includes('asc'));
		assert.deepStrictEqual(
			[...VALID_MUTUAL_FUND_SORTS],
			[...fc.VALID_MUTUAL_FUND_SORTS],
		);
		assert.deepStrictEqual(
			[...VALID_MUTUAL_FUND_ORDERS],
			[...fc.VALID_MUTUAL_FUND_ORDERS],
		);
	});

	it('builds mutual fund directory filters and reads the response', async function () {
		let calledUrl = '';
		const fetchMock = async (url) => {
			calledUrl = String(url);
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({
						success: 'true',
						results_count: 1,
						data: { results: [{ slug: 'hdfc-flexi-cap-fund' }] },
					}),
			};
		};

		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });
		const response = await fc.getMutualFunds({
			q: ' hdfc ',
			category: 'Flexi-Cap-Fund',
			amc: ['ppfas-mutual-fund', 'hdfc-mutual-fund'],
			sort: 'Return_3Y',
			order: 'DESC',
			page: 2,
			page_size: 25,
		});

		assert.strictEqual(response.data.results[0].slug, 'hdfc-flexi-cap-fund');
		const url = new URL(calledUrl);
		assert.strictEqual(url.pathname, '/api/mutual-funds/');
		assert.strictEqual(url.searchParams.get('api_key'), 'test');
		assert.strictEqual(url.searchParams.get('q'), 'hdfc');
		assert.strictEqual(url.searchParams.get('category'), 'flexi-cap-fund');
		assert.strictEqual(
			url.searchParams.get('amc'),
			'ppfas-mutual-fund,hdfc-mutual-fund',
		);
		assert.strictEqual(url.searchParams.get('sort'), 'return_3y');
		assert.strictEqual(url.searchParams.get('order'), 'desc');
		assert.strictEqual(url.searchParams.get('page'), '2');
		assert.strictEqual(url.searchParams.get('page_size'), '25');

		await fc.getMutualFunds();
		const bareUrl = new URL(calledUrl);
		assert.strictEqual(bareUrl.pathname, '/api/mutual-funds/');
		assert.deepStrictEqual([...bareUrl.searchParams.keys()], ['api_key']);
	});

	it('validates mutual fund directory filters', async function () {
		const fc = new Fincrux({ api_key: 'test', fetch: async () => null });
		await assert.rejects(() => fc.getMutualFunds({ sort: 'sharpe' }), FincruxError);
		await assert.rejects(() => fc.getMutualFunds({ order: 'up' }), FincruxError);
		await assert.rejects(() => fc.getMutualFunds({ page: 0 }), FincruxError);
		await assert.rejects(
			() => fc.getMutualFunds({ page_size: 101 }),
			FincruxError,
		);
		await assert.rejects(
			() => fc.getMutualFunds({ category: 'not a slug' }),
			FincruxError,
		);
		await assert.rejects(
			() => fc.getMutualFunds({ amc: 'bad_slug' }),
			FincruxError,
		);
	});

	it('reads mutual fund filters, search, category and AMC routes', async function () {
		const calls = [];
		const fetchMock = async (url) => {
			calls.push(new URL(String(url)));
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({ success: 'true', data: {}, results_count: 0 }),
			};
		};
		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });

		await fc.getMutualFundFilters();
		await fc.searchMutualFunds(' parag ');
		await fc.getMutualFundCategory('Flexi-Cap-Fund');
		await fc.getMutualFundAmc('ppfas-mutual-fund');

		assert.strictEqual(calls[0].pathname, '/api/mutual-funds/filters');
		assert.deepStrictEqual([...calls[0].searchParams.keys()], ['api_key']);
		assert.strictEqual(calls[1].pathname, '/api/mutual-funds/search');
		assert.strictEqual(calls[1].searchParams.get('q'), 'parag');
		assert.strictEqual(
			calls[2].pathname,
			'/api/mutual-funds/category/flexi-cap-fund',
		);
		assert.strictEqual(
			calls[3].pathname,
			'/api/mutual-funds/amc/ppfas-mutual-fund',
		);

		await assert.rejects(() => fc.searchMutualFunds('  '), FincruxError);
		await assert.rejects(
			() => fc.getMutualFundCategory('bad_slug'),
			FincruxError,
		);
		await assert.rejects(() => fc.getMutualFundAmc(''), FincruxError);
	});

	it('fetches mutual fund detail and NAV with validation', async function () {
		const calls = [];
		const fetchMock = async (url) => {
			calls.push(new URL(String(url)));
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({ success: 'true', data: {}, results_count: 0 }),
			};
		};
		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });

		await fc.getMutualFund('Parag-Parikh-Flexi-Cap-Fund');
		await fc.getMutualFundNav('parag-parikh-flexi-cap-fund');
		await fc.getMutualFundNav('parag-parikh-flexi-cap-fund', { years: 1 });

		assert.strictEqual(
			calls[0].pathname,
			'/api/mutual-funds/parag-parikh-flexi-cap-fund',
		);
		assert.strictEqual(
			calls[1].pathname,
			'/api/mutual-funds/parag-parikh-flexi-cap-fund/nav',
		);
		assert.strictEqual(calls[1].searchParams.get('years'), '10');
		assert.strictEqual(calls[2].searchParams.get('years'), '1');

		await assert.rejects(() => fc.getMutualFund(''), FincruxError);
		await assert.rejects(() => fc.getMutualFund('bad slug'), FincruxError);
		await assert.rejects(
			() => fc.getMutualFundNav('parag-parikh-flexi-cap-fund', { years: 21 }),
			FincruxError,
		);
	});

	it('compares funds and reads curated comparison routes', async function () {
		const calls = [];
		const fetchMock = async (url) => {
			calls.push(new URL(String(url)));
			return {
				ok: true,
				status: 200,
				statusText: 'OK',
				text: async () =>
					JSON.stringify({ success: 'true', data: {}, results_count: 0 }),
			};
		};
		const fc = new Fincrux({ api_key: 'test', fetch: fetchMock });

		await fc.compareMutualFunds([
			'parag-parikh-flexi-cap-fund',
			'hdfc-flexi-cap-fund',
		]);
		assert.strictEqual(calls[0].pathname, '/api/mutual-funds/compare');
		assert.strictEqual(
			calls[0].searchParams.get('slugs'),
			'parag-parikh-flexi-cap-fund,hdfc-flexi-cap-fund',
		);

		await fc.compareMutualFunds(
			'PARAG-PARIKH-FLEXI-CAP-FUND, hdfc-flexi-cap-fund, icici-prudential-bluechip-fund',
		);
		assert.strictEqual(
			calls[1].searchParams.get('slugs'),
			'parag-parikh-flexi-cap-fund,hdfc-flexi-cap-fund,icici-prudential-bluechip-fund',
		);

		await fc.getMutualFundComparisons();
		await fc.getMutualFundComparisonCards();
		assert.strictEqual(calls[2].pathname, '/api/mutual-funds/comparisons');
		assert.strictEqual(
			calls[3].pathname,
			'/api/mutual-funds/comparisons/cards',
		);

		await assert.rejects(() => fc.compareMutualFunds([]), FincruxError);
		await assert.rejects(
			() => fc.compareMutualFunds(['one-fund']),
			FincruxError,
		);
		await assert.rejects(
			() =>
				fc.compareMutualFunds([
					'one-fund',
					'two-fund',
					'three-fund',
					'four-fund',
					'five-fund',
				]),
			FincruxError,
		);
		await assert.rejects(
			() => fc.compareMutualFunds(['one-fund', 'bad_slug']),
			FincruxError,
		);
	});
});
