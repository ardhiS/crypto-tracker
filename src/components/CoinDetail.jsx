import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import { fetchCoinDetails, fetchCoinChart } from '../services/api';
import { formatPrice, formatLargeNumber } from '../utils/format';
import ThemeToggle from './ThemeToggle';

// Interactive Chart Component
function PriceChart({ data, color, height = 300 }) {
  const [hoveredPoint, setHoveredPoint] = useState(null);

  if (!data || data.length === 0)
    return <div className='chart-empty'>No chart data available</div>;

  const prices = data.map((d) => d[1]);
  const timestamps = data.map((d) => d[0]);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min || 1;

  const width = 800;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const chartHeight = height - padding * 2;

  const points = prices.map((price, index) => {
    const x = padding + (index / (prices.length - 1)) * chartWidth;
    const y = padding + chartHeight - ((price - min) / range) * chartHeight;
    return { x, y, price, timestamp: timestamps[index] };
  });

  const pathD = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`)
    .join(' ');
  const areaD = `${pathD} L ${points[points.length - 1].x} ${
    height - padding
  } L ${padding} ${height - padding} Z`;

  // Y-axis labels
  const yLabels = [
    min,
    min + range * 0.25,
    min + range * 0.5,
    min + range * 0.75,
    max,
  ];

  return (
    <div className='price-chart-container'>
      <svg
        width='100%'
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className='price-chart-svg'
        onMouseLeave={() => setHoveredPoint(null)}
      >
        <defs>
          <linearGradient id='chartGradient' x1='0%' y1='0%' x2='0%' y2='100%'>
            <stop offset='0%' stopColor={color} stopOpacity='0.3' />
            <stop offset='100%' stopColor={color} stopOpacity='0.02' />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio, i) => (
          <line
            key={i}
            x1={padding}
            y1={padding + chartHeight * (1 - ratio)}
            x2={width - padding}
            y2={padding + chartHeight * (1 - ratio)}
            stroke='#e0e0e0'
            strokeDasharray='4'
          />
        ))}

        {/* Y-axis labels */}
        {yLabels.map((val, i) => (
          <text
            key={i}
            x={padding - 8}
            y={padding + chartHeight - (i / 4) * chartHeight}
            textAnchor='end'
            fontSize='10'
            fill='#888'
          >
            {formatPrice(val)}
          </text>
        ))}

        {/* Area fill */}
        <path d={areaD} fill='url(#chartGradient)' />

        {/* Line */}
        <path d={pathD} fill='none' stroke={color} strokeWidth='2.5' />

        {/* Hover detection areas */}
        {points.map((point, i) => (
          <circle
            key={i}
            cx={point.x}
            cy={point.y}
            r='8'
            fill='transparent'
            onMouseEnter={() => setHoveredPoint(point)}
          />
        ))}

        {/* Hover point */}
        {hoveredPoint && (
          <>
            <line
              x1={hoveredPoint.x}
              y1={padding}
              x2={hoveredPoint.x}
              y2={height - padding}
              stroke={color}
              strokeDasharray='4'
              opacity='0.5'
            />
            <circle
              cx={hoveredPoint.x}
              cy={hoveredPoint.y}
              r='6'
              fill={color}
            />
            <circle
              cx={hoveredPoint.x}
              cy={hoveredPoint.y}
              r='4'
              fill='white'
            />
          </>
        )}
      </svg>

      {hoveredPoint && (
        <div
          className='chart-tooltip'
          style={{ left: `${(hoveredPoint.x / width) * 100}%` }}
        >
          <div className='tooltip-price'>{formatPrice(hoveredPoint.price)}</div>
          <div className='tooltip-date'>
            {new Date(hoveredPoint.timestamp).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        </div>
      )}
    </div>
  );
}

PriceChart.propTypes = {
  data: PropTypes.array,
  color: PropTypes.string.isRequired,
  height: PropTypes.number,
};

// Volume Chart Component
function VolumeChart({ data, height = 100 }) {
  if (!data || data.length === 0) return null;

  const volumes = data.map((d) => d[1]);
  const max = Math.max(...volumes);
  const width = 800;
  const padding = 40;
  const chartWidth = width - padding * 2;
  const barWidth = chartWidth / volumes.length;

  return (
    <svg
      width='100%'
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className='volume-chart-svg'
    >
      {volumes.map((vol, i) => {
        const barHeight = (vol / max) * (height - 20);
        return (
          <rect
            key={i}
            x={padding + i * barWidth}
            y={height - barHeight - 10}
            width={barWidth - 1}
            height={barHeight}
            fill='#667eea'
            opacity='0.6'
          />
        );
      })}
    </svg>
  );
}

VolumeChart.propTypes = {
  data: PropTypes.array,
  height: PropTypes.number,
};

// Main CoinDetail Component
export default function CoinDetail() {
  const { coinId } = useParams();
  const navigate = useNavigate();
  const [coin, setCoin] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('7');
  const [isWatchlisted, setIsWatchlisted] = useState(false);

  useEffect(() => {
    loadCoinData();
  }, [coinId, timeRange]);

  useEffect(() => {
    const savedWatchlist = JSON.parse(
      localStorage.getItem('watchlist') || '[]'
    );
    setIsWatchlisted(savedWatchlist.includes(coinId));
  }, [coinId]);

  async function loadCoinData() {
    try {
      setLoading(true);
      setError(null);
      const [details, chart] = await Promise.all([
        fetchCoinDetails(coinId),
        fetchCoinChart(coinId, timeRange),
      ]);
      setCoin(details);
      setChartData(chart);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function toggleWatchlist() {
    const savedWatchlist = JSON.parse(
      localStorage.getItem('watchlist') || '[]'
    );
    let newWatchlist;
    if (savedWatchlist.includes(coinId)) {
      newWatchlist = savedWatchlist.filter((id) => id !== coinId);
    } else {
      newWatchlist = [...savedWatchlist, coinId];
    }
    localStorage.setItem('watchlist', JSON.stringify(newWatchlist));
    setIsWatchlisted(!isWatchlisted);
  }

  if (loading) {
    return (
      <div className='coin-detail-page'>
        <div className='loading'>Loading coin data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='coin-detail-page'>
        <div className='error'>
          <p>Error: {error}</p>
          <button onClick={loadCoinData}>Try Again</button>
        </div>
      </div>
    );
  }

  if (!coin) return null;

  const priceChange24h = coin.market_data?.price_change_percentage_24h || 0;
  const priceChange7d = coin.market_data?.price_change_percentage_7d || 0;
  const priceChange30d = coin.market_data?.price_change_percentage_30d || 0;
  const priceChange1y = coin.market_data?.price_change_percentage_1y || 0;
  const isPositive = priceChange24h >= 0;
  const chartColor = isPositive ? '#22c55e' : '#ef4444';

  return (
    <div className='coin-detail-page'>
      {/* Header */}
      <div className='detail-header'>
        <button className='back-btn' onClick={() => navigate('/')}>
          ← Back to Markets
        </button>
        <div className='detail-header-right'>
          <ThemeToggle />
          <button
            className={`watchlist-detail-btn ${isWatchlisted ? 'active' : ''}`}
            onClick={toggleWatchlist}
          >
            {isWatchlisted ? '⭐ In Watchlist' : '☆ Add to Watchlist'}
          </button>
        </div>
      </div>

      {/* Coin Info */}
      <div className='coin-info-card'>
        <div className='coin-main-info'>
          <img
            src={coin.image?.large}
            alt={coin.name}
            className='coin-large-icon'
          />
          <div className='coin-name-section'>
            <div className='coin-name-row'>
              <h1>{coin.name}</h1>
              <span className='coin-symbol-badge'>
                {coin.symbol?.toUpperCase()}
              </span>
              <span className='coin-rank-badge'>
                Rank #{coin.market_cap_rank}
              </span>
            </div>
            <div className='coin-links'>
              {coin.links?.homepage?.[0] && (
                <a
                  href={coin.links.homepage[0]}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  🌐 Website
                </a>
              )}
              {coin.links?.blockchain_site?.[0] && (
                <a
                  href={coin.links.blockchain_site[0]}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  🔗 Explorer
                </a>
              )}
              {coin.links?.twitter_screen_name && (
                <a
                  href={`https://twitter.com/${coin.links.twitter_screen_name}`}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  🐦 Twitter
                </a>
              )}
              {coin.links?.subreddit_url && (
                <a
                  href={coin.links.subreddit_url}
                  target='_blank'
                  rel='noopener noreferrer'
                >
                  📱 Reddit
                </a>
              )}
            </div>
          </div>
        </div>

        <div className='coin-price-section'>
          <div className='current-price-large'>
            {formatPrice(coin.market_data?.current_price?.usd)}
          </div>
          <div
            className={`price-change-large ${
              isPositive ? 'positive' : 'negative'
            }`}
          >
            {isPositive ? '▲' : '▼'} {Math.abs(priceChange24h).toFixed(2)}%
            (24h)
          </div>
        </div>
      </div>

      {/* Price Changes Grid */}
      <div className='price-changes-grid'>
        <div
          className={`change-card ${
            priceChange24h >= 0 ? 'positive' : 'negative'
          }`}
        >
          <span className='change-label'>24h Change</span>
          <span className='change-value'>
            {priceChange24h >= 0 ? '▲' : '▼'}{' '}
            {Math.abs(priceChange24h).toFixed(2)}%
          </span>
        </div>
        <div
          className={`change-card ${
            priceChange7d >= 0 ? 'positive' : 'negative'
          }`}
        >
          <span className='change-label'>7d Change</span>
          <span className='change-value'>
            {priceChange7d >= 0 ? '▲' : '▼'}{' '}
            {Math.abs(priceChange7d).toFixed(2)}%
          </span>
        </div>
        <div
          className={`change-card ${
            priceChange30d >= 0 ? 'positive' : 'negative'
          }`}
        >
          <span className='change-label'>30d Change</span>
          <span className='change-value'>
            {priceChange30d >= 0 ? '▲' : '▼'}{' '}
            {Math.abs(priceChange30d).toFixed(2)}%
          </span>
        </div>
        <div
          className={`change-card ${
            priceChange1y >= 0 ? 'positive' : 'negative'
          }`}
        >
          <span className='change-label'>1y Change</span>
          <span className='change-value'>
            {priceChange1y >= 0 ? '▲' : '▼'}{' '}
            {Math.abs(priceChange1y).toFixed(2)}%
          </span>
        </div>
      </div>

      {/* Chart Section */}
      <div className='chart-section'>
        <div className='chart-header'>
          <h2>📈 Price Chart</h2>
          <div className='time-range-selector'>
            {['1', '7', '30', '90', '365', 'max'].map((range) => (
              <button
                key={range}
                className={`time-btn ${timeRange === range ? 'active' : ''}`}
                onClick={() => setTimeRange(range)}
              >
                {range === '1'
                  ? '24h'
                  : range === '7'
                  ? '7d'
                  : range === '30'
                  ? '30d'
                  : range === '90'
                  ? '90d'
                  : range === '365'
                  ? '1y'
                  : 'All'}
              </button>
            ))}
          </div>
        </div>
        <PriceChart data={chartData?.prices} color={chartColor} height={350} />

        <div className='volume-section'>
          <h3>📊 Volume</h3>
          <VolumeChart data={chartData?.total_volumes} height={80} />
        </div>
      </div>

      {/* Market Data */}
      <div className='market-data-section'>
        <h2>📋 Market Data</h2>
        <div className='market-data-grid'>
          <div className='data-card'>
            <span className='data-label'>Market Cap</span>
            <span className='data-value'>
              {formatLargeNumber(coin.market_data?.market_cap?.usd)}
            </span>
          </div>
          <div className='data-card'>
            <span className='data-label'>24h Volume</span>
            <span className='data-value'>
              {formatLargeNumber(coin.market_data?.total_volume?.usd)}
            </span>
          </div>
          <div className='data-card'>
            <span className='data-label'>Fully Diluted Valuation</span>
            <span className='data-value'>
              {formatLargeNumber(
                coin.market_data?.fully_diluted_valuation?.usd
              )}
            </span>
          </div>
          <div className='data-card'>
            <span className='data-label'>Circulating Supply</span>
            <span className='data-value'>
              {formatLargeNumber(coin.market_data?.circulating_supply)}{' '}
              {coin.symbol?.toUpperCase()}
            </span>
          </div>
          <div className='data-card'>
            <span className='data-label'>Total Supply</span>
            <span className='data-value'>
              {coin.market_data?.total_supply
                ? formatLargeNumber(coin.market_data.total_supply)
                : '∞'}{' '}
              {coin.symbol?.toUpperCase()}
            </span>
          </div>
          <div className='data-card'>
            <span className='data-label'>Max Supply</span>
            <span className='data-value'>
              {coin.market_data?.max_supply
                ? formatLargeNumber(coin.market_data.max_supply)
                : '∞'}{' '}
              {coin.symbol?.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* ATH & ATL */}
      <div className='ath-atl-section'>
        <div className='ath-card'>
          <h3>🏆 All Time High</h3>
          <div className='ath-price'>
            {formatPrice(coin.market_data?.ath?.usd)}
          </div>
          <div className='ath-change negative'>
            {(
              ((coin.market_data?.current_price?.usd -
                coin.market_data?.ath?.usd) /
                coin.market_data?.ath?.usd) *
              100
            ).toFixed(2)}
            % from ATH
          </div>
          <div className='ath-date'>
            {new Date(coin.market_data?.ath_date?.usd).toLocaleDateString(
              'id-ID',
              {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }
            )}
          </div>
        </div>
        <div className='atl-card'>
          <h3>📉 All Time Low</h3>
          <div className='atl-price'>
            {formatPrice(coin.market_data?.atl?.usd)}
          </div>
          <div className='atl-change positive'>
            +
            {(
              ((coin.market_data?.current_price?.usd -
                coin.market_data?.atl?.usd) /
                coin.market_data?.atl?.usd) *
              100
            ).toFixed(2)}
            % from ATL
          </div>
          <div className='atl-date'>
            {new Date(coin.market_data?.atl_date?.usd).toLocaleDateString(
              'id-ID',
              {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              }
            )}
          </div>
        </div>
      </div>

      {/* Description */}
      {coin.description?.en && (
        <div className='description-section'>
          <h2>📖 About {coin.name}</h2>
          <div
            className='description-content'
            dangerouslySetInnerHTML={{
              __html:
                coin.description.en.split('. ').slice(0, 5).join('. ') + '.',
            }}
          />
        </div>
      )}

      {/* Community Stats */}
      {(coin.community_data?.twitter_followers ||
        coin.community_data?.reddit_subscribers) && (
        <div className='community-section'>
          <h2>👥 Community</h2>
          <div className='community-grid'>
            {coin.community_data?.twitter_followers > 0 && (
              <div className='community-card'>
                <span className='community-icon'>🐦</span>
                <span className='community-label'>Twitter Followers</span>
                <span className='community-value'>
                  {formatLargeNumber(coin.community_data.twitter_followers)}
                </span>
              </div>
            )}
            {coin.community_data?.reddit_subscribers > 0 && (
              <div className='community-card'>
                <span className='community-icon'>📱</span>
                <span className='community-label'>Reddit Subscribers</span>
                <span className='community-value'>
                  {formatLargeNumber(coin.community_data.reddit_subscribers)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
