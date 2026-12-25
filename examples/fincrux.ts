import { Fincrux } from '../lib';

const apiKey = 'your_api_key';

const fc = new Fincrux({ api_key: apiKey });

async function init() {
	try {
		await search();
		await financials();
		await filings();
		await news();
		await historicals();
		await ipos();
		await mutualFunds();
		await fii();
		await dii();
	} catch (err) {
		console.error(err);
	}
}

async function search() {
	const results = await fc.searchCompany('reliance');
	console.log('Search:', results.slice(0, 5));
}

async function financials() {
	const data = await fc.getCompanyFinancials('RELIANCE');
	console.log('Company:', data.company);
	console.log('Top ratios:', data.data?.top_ratios);

	const consolidated = await fc.getCompanyFinancials('RELIANCE', {
		statement_type: 'consolidated',
	});
	console.log('Consolidated:', consolidated.data?.statement_type);
}

async function filings() {
	const data = await fc.getCompanyFilings('RELIANCE');
	console.log('Announcements:', data.announcements.slice(0, 2));
	console.log('Annual reports:', data.annual_reports.slice(0, 2));
}

async function news() {
	const data = await fc.getCompanyNews('RELIANCE', { page_size: 10 });
	console.log('News:', data.data.slice(0, 3));
}

async function historicals() {
	const candles = await fc.getCompanyHistoricals('RELIANCE', {
		interval: 'day',
		from_date: '2024-01-01',
		to_date: '2024-01-31',
	});
	console.log('Historicals:', candles?.slice(0, 3));
}

async function ipos() {
	const list = await fc.getIPOs({
		status: ['open', 'upcoming'],
		board: 'mainboard',
		limit: 20,
	});
	console.log('IPOs:', list.count, list.data.slice(0, 3));

	if (list.data[0]) {
		const detail = await fc.getIPO(list.data[0].slug);
		console.log('IPO detail:', detail.data.name);
	}

	const gmp = await fc.getIPOGmp({ status: 'open,upcoming' });
	console.log('IPO GMP:', gmp.data.slice(0, 3));

	const calendar = await fc.getIPOCalendar({
		from_date: '2026-12-01',
		to_date: '2026-12-31',
	});
	console.log('IPO calendar:', calendar.data.slice(0, 3));
}

async function mutualFunds() {
	const list = await fc.getMutualFunds({
		category: 'flexi-cap-fund',
		sort: 'return_3y',
		order: 'desc',
		page_size: 10,
	});
	console.log('Mutual funds:', list.data.results.slice(0, 3));

	if (list.data.results[0]) {
		const detail = await fc.getMutualFund(list.data.results[0].slug);
		console.log('Fund detail:', detail.data.name, detail.data.returns);

		const nav = await fc.getMutualFundNav(list.data.results[0].slug, {
			years: 1,
		});
		console.log('NAV points:', nav.data.points.slice(-3));
	}

	const filters = await fc.getMutualFundFilters();
	console.log('Fund filters:', filters.data.categories.slice(0, 3));

	const matches = await fc.searchMutualFunds('parag');
	console.log('Fund search:', matches.data.results);

	const category = await fc.getMutualFundCategory('flexi-cap-fund');
	console.log('Category stats:', category.data.stats);

	const amc = await fc.getMutualFundAmc('ppfas-mutual-fund');
	console.log('AMC funds:', amc.data.funds.slice(0, 3));

	const comparison = await fc.compareMutualFunds([
		'parag-parikh-flexi-cap-fund',
		'hdfc-flexi-cap-fund',
	]);
	console.log('Comparison:', comparison.data.funds);

	const pairs = await fc.getMutualFundComparisons();
	console.log('Curated pairs:', pairs.data.pairs.slice(0, 3));

	const cards = await fc.getMutualFundComparisonCards();
	console.log('Comparison cards:', cards.data.cards.slice(0, 2));
}

async function fii() {
	const activity = await fc.getFII(['cash', 'index_futures'], {
		interval: '1D',
	});
	console.log('FII:', activity);
}

async function dii() {
	const activity = await fc.getDII({ interval: '1D' });
	console.log('DII:', activity.slice(0, 3));
}

init();
