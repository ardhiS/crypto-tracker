import PropTypes from 'prop-types';

export default function Navigation({ activeTab, onChange }) {
  return (
    <div className='nav-tabs'>
      <button
        className={`nav-tab ${activeTab === 'markets' ? 'active' : ''}`}
        onClick={() => onChange('markets')}
      >
        Markets
      </button>
      <button
        className={`nav-tab ${activeTab === 'charts' ? 'active' : ''}`}
        onClick={() => onChange('charts')}
      >
        Charts
      </button>
    </div>
  );
}

Navigation.propTypes = {
  activeTab: PropTypes.oneOf(['markets', 'charts']).isRequired,
  onChange: PropTypes.func.isRequired,
};
