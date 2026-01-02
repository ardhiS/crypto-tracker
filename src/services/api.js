const API_URL =
  'https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=true&price_change_percentage=1h,24h,7d,30d';

export async function fetchMarkets() {
  const res = await fetch(API_URL);
  if (!res.ok) throw new Error('Failed to fetch market data');
  return res.json();
}

// Fetch detailed coin data
export async function fetchCoinDetails(coinId) {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${coinId}?localization=false&tickers=false&community_data=true&developer_data=false`
  );
  if (!res.ok) throw new Error('Failed to fetch coin details');
  return res.json();
}

// Fetch historical chart data
export async function fetchCoinChart(coinId, days = 7) {
  const res = await fetch(
    `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart?vs_currency=usd&days=${days}`
  );
  if (!res.ok) throw new Error('Failed to fetch chart data');
  return res.json();
}

// Fetch trending coins
export async function fetchTrending() {
  const res = await fetch('https://api.coingecko.com/api/v3/search/trending');
  if (!res.ok) throw new Error('Failed to fetch trending');
  return res.json();
}

// Fetch global market data
export async function fetchGlobalData() {
  const res = await fetch('https://api.coingecko.com/api/v3/global');
  if (!res.ok) throw new Error('Failed to fetch global data');
  return res.json();
}
