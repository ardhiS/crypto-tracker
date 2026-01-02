import PropTypes from 'prop-types';
import { timeAgo, formatLargeNumber } from '../utils/format';

export default function MarketStats({
  totalMarketCap,
  totalVolume,
  watchlistCount,
  lastUpdated,
  onSortByMarketCap,
  onSortByVolume,
  onShowWatchlist,
  onRefresh,
}) {
  const stats = [
    {
      icon: '📊',
      label: 'Total Market Cap',
      value: formatLargeNumber(totalMarketCap),
      iconClass: 'stat-icon-blue',
      onClick: onSortByMarketCap,
      tooltip: 'Click to sort by Market Cap',
    },
    {
      icon: '📈',
      label: '24h Volume',
      value: formatLargeNumber(totalVolume),
      iconClass: 'stat-icon-green',
      onClick: onSortByVolume,
      tooltip: 'Click to sort by Volume',
    },
    {
      icon: '⭐',
      label: 'Watchlist',
      value: watchlistCount,
      iconClass: 'stat-icon-yellow',
      onClick: onShowWatchlist,
      tooltip: 'Click to show Watchlist',
    },
    {
      icon: '🔄',
      label: 'Last Updated',
      value: timeAgo(lastUpdated),
      iconClass: 'stat-icon-purple',
      onClick: onRefresh,
      tooltip: 'Click to refresh data',
    },
  ];

  return (
    <div className='market-stats'>
      {stats.map((stat, index) => (
        <button
          key={index}
          className='stat-card stat-card-btn'
          onClick={stat.onClick}
          title={stat.tooltip}
        >
          <div className={`stat-icon ${stat.iconClass}`}>{stat.icon}</div>
          <div className='stat-info'>
            <div className='stat-label'>{stat.label}</div>
            <div className='stat-value'>{stat.value}</div>
          </div>
        </button>
      ))}
    </div>
  );
}

MarketStats.propTypes = {
  totalMarketCap: PropTypes.number,
  totalVolume: PropTypes.number,
  watchlistCount: PropTypes.number.isRequired,
  lastUpdated: PropTypes.instanceOf(Date).isRequired,
  onSortByMarketCap: PropTypes.func.isRequired,
  onSortByVolume: PropTypes.func.isRequired,
  onShowWatchlist: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};
