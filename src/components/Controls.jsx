import PropTypes from 'prop-types';

export default function Controls({
  sort,
  filter,
  view,
  onSort,
  onFilter,
  onViewToggle,
  onRefresh,
}) {
  return (
    <div className='controls'>
      <div className='controls-left'>
        <div className='sort-container'>
          <label htmlFor='sortSelect'>Sort by:</label>
          <select
            id='sortSelect'
            className='sort-select'
            value={sort}
            onChange={(e) => onSort(e.target.value)}
          >
            <option value='rank'>Rank</option>
            <option value='price'>Price</option>
            <option value='change'>24h Change</option>
            <option value='marketCap'>Market Cap</option>
            <option value='volume'>Volume</option>
          </select>
        </div>
        <div className='filter-container'>
          <label htmlFor='filterSelect'>Filter:</label>
          <select
            id='filterSelect'
            className='filter-select'
            value={filter}
            onChange={(e) => onFilter(e.target.value)}
          >
            <option value='all'>All</option>
            <option value='gainers'>Gainers</option>
            <option value='losers'>Losers</option>
            <option value='watchlist'>Watchlist</option>
          </select>
        </div>
      </div>
      <div className='controls-right'>
        <button id='refreshBtn' className='refresh-btn' onClick={onRefresh}>
          🔄 Refresh
        </button>
        <div className='view-toggle'>
          <button
            id='gridViewBtn'
            className={`view-btn ${view === 'grid' ? 'active' : ''}`}
            onClick={() => onViewToggle('grid')}
          >
            Grid
          </button>
          <button
            id='listViewBtn'
            className={`view-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => onViewToggle('list')}
          >
            List
          </button>
        </div>
      </div>
    </div>
  );
}

Controls.propTypes = {
  sort: PropTypes.string.isRequired,
  filter: PropTypes.string.isRequired,
  view: PropTypes.oneOf(['grid', 'list']).isRequired,
  onSort: PropTypes.func.isRequired,
  onFilter: PropTypes.func.isRequired,
  onViewToggle: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};
