import PropTypes from 'prop-types';
import ThemeToggle from './ThemeToggle';

export default function Header({ onSearch, activeTab, onTabChange }) {
  return (
    <>
      <header className='header'>
        <div className='header-top'>
          <div className='header-left'>
            <h1 className='logo'>
              <span className='logo-icon'>🚀</span>
              Crypto Tracker
            </h1>
            <p className='subtitle'>
              Real-time cryptocurrency prices and market data
            </p>
          </div>
          <ThemeToggle />
        </div>
        <div className='search-container'>
          <input
            type='text'
            className='search-input'
            placeholder='Search cryptos...'
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      </header>
      <nav className='nav-tabs'>
        <button
          className={`nav-tab ${activeTab === 'markets' ? 'active' : ''}`}
          onClick={() => onTabChange('markets')}
        >
          Markets
        </button>
        <button
          className={`nav-tab ${activeTab === 'charts' ? 'active' : ''}`}
          onClick={() => onTabChange('charts')}
        >
          Charts
        </button>
      </nav>
    </>
  );
}

Header.propTypes = {
  onSearch: PropTypes.func.isRequired,
  activeTab: PropTypes.oneOf(['markets', 'charts']).isRequired,
  onTabChange: PropTypes.func.isRequired,
};
