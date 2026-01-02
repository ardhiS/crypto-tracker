import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import Header from './components/Header';
import Navigation from './components/Navigation';
import MarketStats from './components/MarketStats';
import Controls from './components/Controls';
import Charts from './components/Charts';
import { fetchMarkets } from './services/api';
import { formatPrice, formatLargeNumber } from './utils/format';

function App() {
  const navigate = useNavigate();
  const [cryptos, setCryptos] = useState([]);
  const [filteredCryptos, setFilteredCryptos] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('markets');
  const [sortBy, setSortBy] = useState('rank');
  const [filterBy, setFilterBy] = useState('all');
  const [view, setView] = useState('grid');
  const [watchlist, setWatchlist] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());

  useEffect(() => {
    loadMarkets();
  }, []);

  useEffect(() => {
    applyFiltersAndSort();
  }, [cryptos, searchQuery, sortBy, filterBy, watchlist]);

  async function loadMarkets() {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchMarkets();
      setCryptos(data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function applyFiltersAndSort() {
    let result = [...cryptos];

    // Search filter
    if (searchQuery) {
      result = result.filter(
        (crypto) =>
          crypto.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          crypto.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Category filter
    if (filterBy === 'gainers') {
      result = result.filter((c) => c.price_change_percentage_24h > 0);
    } else if (filterBy === 'losers') {
      result = result.filter((c) => c.price_change_percentage_24h < 0);
    } else if (filterBy === 'watchlist') {
      result = result.filter((c) => watchlist.includes(c.id));
    }

    // Sorting
    result.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return b.current_price - a.current_price;
        case 'change':
          return b.price_change_percentage_24h - a.price_change_percentage_24h;
        case 'marketCap':
          return b.market_cap - a.market_cap;
        case 'volume':
          return b.total_volume - a.total_volume;
        default: // rank
          return a.market_cap_rank - b.market_cap_rank;
      }
    });

    setFilteredCryptos(result);
  }

  function toggleWatchlist(id) {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  const totalMarketCap = cryptos.reduce(
    (sum, c) => sum + (c.market_cap || 0),
    0
  );
  const totalVolume = cryptos.reduce(
    (sum, c) => sum + (c.total_volume || 0),
    0
  );

  if (loading) {
    return (
      <div className='app'>
        <div className='loading'>Loading crypto data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className='app'>
        <div className='error'>
          <p>Error: {error}</p>
          <button onClick={loadMarkets}>Try Again</button>
        </div>
      </div>
    );
  }

  return (
    <div className='app'>
      <Header
        onSearch={setSearchQuery}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      <MarketStats
        totalMarketCap={totalMarketCap}
        totalVolume={totalVolume}
        watchlistCount={watchlist.length}
        lastUpdated={lastUpdated}
        onSortByMarketCap={() => setSortBy('marketCap')}
        onSortByVolume={() => setSortBy('volume')}
        onShowWatchlist={() => setFilterBy('watchlist')}
        onRefresh={loadMarkets}
      />

      {activeTab === 'charts' ? (
        <Charts
          cryptos={cryptos}
          watchlist={watchlist}
          onToggleWatchlist={toggleWatchlist}
        />
      ) : (
        <>
          <Controls
            sort={sortBy}
            filter={filterBy}
            view={view}
            onSort={setSortBy}
            onFilter={setFilterBy}
            onViewToggle={setView}
            onRefresh={loadMarkets}
          />
          <div className={`crypto-container ${view}`}>
            {filteredCryptos.map((crypto) => (
              <div
                key={crypto.id}
                className='crypto-card clickable'
                onClick={() => navigate(`/coin/${crypto.id}`)}
              >
                <div className='crypto-header'>
                  <img
                    src={crypto.image}
                    alt={crypto.name}
                    className='crypto-icon'
                  />
                  <div className='crypto-title'>
                    <h3>{crypto.name}</h3>
                    <span className='crypto-symbol'>
                      {crypto.symbol.toUpperCase()}
                    </span>
                  </div>
                  <button
                    className={`watchlist-btn ${
                      watchlist.includes(crypto.id) ? 'active' : ''
                    }`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWatchlist(crypto.id);
                    }}
                  >
                    {watchlist.includes(crypto.id) ? '⭐' : '☆'}
                  </button>
                </div>
                <div className='crypto-price'>
                  {formatPrice(crypto.current_price)}
                </div>
                <div
                  className={`crypto-change ${
                    crypto.price_change_percentage_24h >= 0
                      ? 'positive'
                      : 'negative'
                  }`}
                >
                  {crypto.price_change_percentage_24h >= 0 ? '▲' : '▼'}
                  {Math.abs(crypto.price_change_percentage_24h).toFixed(2)}%
                </div>
                <div className='crypto-details'>
                  <div className='detail-row'>
                    <span>Market Cap</span>
                    <span>{formatLargeNumber(crypto.market_cap)}</span>
                  </div>
                  <div className='detail-row'>
                    <span>Volume (24h)</span>
                    <span>{formatLargeNumber(crypto.total_volume)}</span>
                  </div>
                  <div className='detail-row'>
                    <span>Rank</span>
                    <span>#{crypto.market_cap_rank}</span>
                  </div>
                </div>
                <div className='view-details-hint'>Click for details →</div>
              </div>
            ))}
          </div>
          {filteredCryptos.length === 0 && (
            <div className='no-results'>
              {filterBy === 'watchlist' && watchlist.length === 0 ? (
                <>
                  <p>Your watchlist is empty</p>
                  <p className='no-results-hint'>
                    Click the ☆ icon on any crypto to add it to your watchlist
                  </p>
                  <button
                    onClick={() => setFilterBy('all')}
                    className='show-all-btn'
                  >
                    Show All Cryptos
                  </button>
                </>
              ) : (
                <p>No cryptocurrencies found</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
