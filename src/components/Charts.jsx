import PropTypes from 'prop-types';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { formatPrice, formatLargeNumber } from '../utils/format';

// Simple sparkline chart component
function SparklineChart({ data, color, width = 120, height = 40 }) {
  if (!data || data.length === 0) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;

  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  // Create gradient area
  const areaPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <svg width={width} height={height} className='sparkline-svg'>
      <defs>
        <linearGradient
          id={`gradient-${color.replace('#', '')}`}
          x1='0%'
          y1='0%'
          x2='0%'
          y2='100%'
        >
          <stop offset='0%' stopColor={color} stopOpacity='0.3' />
          <stop offset='100%' stopColor={color} stopOpacity='0.05' />
        </linearGradient>
      </defs>
      <polygon
        fill={`url(#gradient-${color.replace('#', '')})`}
        points={areaPoints}
      />
      <polyline fill='none' stroke={color} strokeWidth='2' points={points} />
    </svg>
  );
}

SparklineChart.propTypes = {
  data: PropTypes.array,
  color: PropTypes.string.isRequired,
  width: PropTypes.number,
  height: PropTypes.number,
};

// Price change badge component
function PriceChangeBadge({ value, label }) {
  const isPositive = value >= 0;
  return (
    <div className={`price-badge ${isPositive ? 'positive' : 'negative'}`}>
      <span className='price-badge-label'>{label}</span>
      <span className='price-badge-value'>
        {isPositive ? '▲' : '▼'} {Math.abs(value || 0).toFixed(2)}%
      </span>
    </div>
  );
}

PriceChangeBadge.propTypes = {
  value: PropTypes.number,
  label: PropTypes.string.isRequired,
};

// Main chart card component
function ChartCard({ crypto, isWatchlisted, onToggleWatchlist, onCardClick }) {
  const priceChange1h = crypto.price_change_percentage_1h_in_currency || 0;
  const priceChange24h = crypto.price_change_percentage_24h || 0;
  const priceChange7d = crypto.price_change_percentage_7d_in_currency || 0;
  const priceChange30d = crypto.price_change_percentage_30d_in_currency || 0;
  const isPositive7d = priceChange7d >= 0;
  const chartColor = isPositive7d ? '#22c55e' : '#ef4444';

  // Calculate ATH distance
  const athDistance = crypto.ath
    ? ((crypto.current_price - crypto.ath) / crypto.ath) * 100
    : 0;

  // Calculate circulating supply percentage
  const supplyPercentage = crypto.max_supply
    ? ((crypto.circulating_supply / crypto.max_supply) * 100).toFixed(1)
    : null;

  return (
    <div
      className='chart-card clickable'
      onClick={() => onCardClick(crypto.id)}
    >
      <div className='chart-card-header'>
        <div className='chart-crypto-info'>
          <div className='chart-rank'>#{crypto.market_cap_rank}</div>
          <img
            src={crypto.image}
            alt={crypto.name}
            className='chart-crypto-icon'
          />
          <div className='chart-crypto-details'>
            <h3>{crypto.name}</h3>
            <span className='chart-crypto-symbol'>
              {crypto.symbol.toUpperCase()}
            </span>
          </div>
        </div>
        <button
          className={`watchlist-btn ${isWatchlisted ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(crypto.id);
          }}
        >
          {isWatchlisted ? '⭐' : '☆'}
        </button>
      </div>

      <div className='chart-price-section'>
        <div className='chart-current-price'>
          {formatPrice(crypto.current_price)}
        </div>
        <div className='chart-price-badges'>
          <PriceChangeBadge value={priceChange1h} label='1h' />
          <PriceChangeBadge value={priceChange24h} label='24h' />
          <PriceChangeBadge value={priceChange7d} label='7d' />
          <PriceChangeBadge value={priceChange30d} label='30d' />
        </div>
      </div>

      <div className='chart-graph-section'>
        <div className='chart-graph-label'>7 Day Price Chart</div>
        <div className='chart-graph'>
          <SparklineChart
            data={crypto.sparkline_in_7d?.price}
            color={chartColor}
            width={280}
            height={80}
          />
        </div>
      </div>

      <div className='chart-stats'>
        <div className='chart-stat'>
          <span className='chart-stat-label'>Market Cap</span>
          <span className='chart-stat-value'>
            {formatLargeNumber(crypto.market_cap)}
          </span>
        </div>
        <div className='chart-stat'>
          <span className='chart-stat-label'>Volume 24h</span>
          <span className='chart-stat-value'>
            {formatLargeNumber(crypto.total_volume)}
          </span>
        </div>
        <div className='chart-stat'>
          <span className='chart-stat-label'>High 24h</span>
          <span className='chart-stat-value positive'>
            {formatPrice(crypto.high_24h)}
          </span>
        </div>
        <div className='chart-stat'>
          <span className='chart-stat-label'>Low 24h</span>
          <span className='chart-stat-value negative'>
            {formatPrice(crypto.low_24h)}
          </span>
        </div>
        <div className='chart-stat'>
          <span className='chart-stat-label'>ATH</span>
          <span className='chart-stat-value'>
            {formatPrice(crypto.ath)}
            <span className='ath-distance'>({athDistance.toFixed(1)}%)</span>
          </span>
        </div>
        <div className='chart-stat'>
          <span className='chart-stat-label'>Circulating Supply</span>
          <span className='chart-stat-value'>
            {formatLargeNumber(crypto.circulating_supply)}{' '}
            {crypto.symbol.toUpperCase()}
            {supplyPercentage && (
              <span className='supply-percent'>({supplyPercentage}%)</span>
            )}
          </span>
        </div>
      </div>
      <div className='view-details-hint'>Click for full details →</div>
    </div>
  );
}

ChartCard.propTypes = {
  crypto: PropTypes.object.isRequired,
  isWatchlisted: PropTypes.bool.isRequired,
  onToggleWatchlist: PropTypes.func.isRequired,
  onCardClick: PropTypes.func.isRequired,
};

// Main Charts component
export default function Charts({ cryptos, watchlist, onToggleWatchlist }) {
  const navigate = useNavigate();
  const [chartFilter, setChartFilter] = useState('top10');
  const [displayCount, setDisplayCount] = useState(12);

  // Filter cryptos for chart view
  const getFilteredCryptos = () => {
    let result;
    switch (chartFilter) {
      case 'top10':
        result = cryptos.slice(0, displayCount);
        break;
      case 'top50':
        result = cryptos.slice(0, 50);
        break;
      case 'all':
        result = cryptos;
        break;
      case 'watchlist':
        result = cryptos.filter((c) => watchlist.includes(c.id));
        break;
      case 'gainers':
        result = [...cryptos]
          .sort(
            (a, b) =>
              b.price_change_percentage_24h - a.price_change_percentage_24h
          )
          .slice(0, 20);
        break;
      case 'losers':
        result = [...cryptos]
          .sort(
            (a, b) =>
              a.price_change_percentage_24h - b.price_change_percentage_24h
          )
          .slice(0, 20);
        break;
      case 'highVolume':
        result = [...cryptos]
          .sort((a, b) => b.total_volume - a.total_volume)
          .slice(0, 20);
        break;
      default:
        result = cryptos.slice(0, displayCount);
    }
    return result;
  };

  const displayCryptos = getFilteredCryptos();

  // Calculate summary stats
  const totalMarketCap = cryptos.reduce(
    (sum, c) => sum + (c.market_cap || 0),
    0
  );
  const totalVolume = cryptos.reduce(
    (sum, c) => sum + (c.total_volume || 0),
    0
  );
  const avgChange24h =
    cryptos.length > 0
      ? cryptos.reduce(
          (sum, c) => sum + (c.price_change_percentage_24h || 0),
          0
        ) / cryptos.length
      : 0;
  const gainersCount = cryptos.filter(
    (c) => c.price_change_percentage_24h > 0
  ).length;
  const losersCount = cryptos.filter(
    (c) => c.price_change_percentage_24h < 0
  ).length;

  return (
    <div className='charts-container'>
      {/* Summary Stats */}
      <div className='charts-summary'>
        <div className='summary-stat'>
          <span className='summary-icon'>🌐</span>
          <div className='summary-info'>
            <span className='summary-label'>Total Coins</span>
            <span className='summary-value'>{cryptos.length}</span>
          </div>
        </div>
        <div className='summary-stat'>
          <span className='summary-icon'>📊</span>
          <div className='summary-info'>
            <span className='summary-label'>Total Market Cap</span>
            <span className='summary-value'>
              {formatLargeNumber(totalMarketCap)}
            </span>
          </div>
        </div>
        <div className='summary-stat'>
          <span className='summary-icon'>💹</span>
          <div className='summary-info'>
            <span className='summary-label'>24h Volume</span>
            <span className='summary-value'>
              {formatLargeNumber(totalVolume)}
            </span>
          </div>
        </div>
        <div className='summary-stat'>
          <span className='summary-icon'>📈</span>
          <div className='summary-info'>
            <span className='summary-label'>Gainers/Losers</span>
            <span className='summary-value'>
              <span className='gainers'>{gainersCount}</span> /{' '}
              <span className='losers'>{losersCount}</span>
            </span>
          </div>
        </div>
      </div>

      <div className='charts-header'>
        <h2 className='charts-title'>📈 Price Charts</h2>
        <div className='charts-filter'>
          <select
            value={chartFilter}
            onChange={(e) => setChartFilter(e.target.value)}
            className='charts-filter-select'
          >
            <option value='top10'>Top 12</option>
            <option value='top50'>Top 50</option>
            <option value='all'>All ({cryptos.length})</option>
            <option value='watchlist'>Watchlist ({watchlist.length})</option>
            <option value='gainers'>🚀 Top Gainers</option>
            <option value='losers'>📉 Top Losers</option>
            <option value='highVolume'>💰 High Volume</option>
          </select>
        </div>
      </div>

      {chartFilter === 'watchlist' && watchlist.length === 0 ? (
        <div className='no-results'>
          <p>Your watchlist is empty</p>
          <p className='no-results-hint'>
            Add cryptos to your watchlist to see their charts here
          </p>
        </div>
      ) : (
        <div className='charts-grid'>
          {displayCryptos.map((crypto) => (
            <ChartCard
              key={crypto.id}
              crypto={crypto}
              isWatchlisted={watchlist.includes(crypto.id)}
              onToggleWatchlist={onToggleWatchlist}
              onCardClick={(coinId) => navigate(`/coin/${coinId}`)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

Charts.propTypes = {
  cryptos: PropTypes.array.isRequired,
  watchlist: PropTypes.array.isRequired,
  onToggleWatchlist: PropTypes.func.isRequired,
};
