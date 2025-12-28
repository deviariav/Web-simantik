import React from 'react';

const SearchBar = ({ searchType, setSearchType, keyword, setKeyword, onSearch }) => {
  
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') onSearch();
  };

  return (
    <div className="search-panel">
      <div style={{color: '#000080', fontWeight: 'bold', marginBottom: '5px'}}>Select Search Filter:</div>
      
      {/* Radio Buttons */}
      <div className="search-options">
        <label className="radio-group">
          <input type="radio" value="all" checked={searchType === "all"} onChange={(e) => setSearchType(e.target.value)} />
          Search All
        </label>
        <label className="radio-group">
          <input type="radio" value="menu" checked={searchType === "menu"} onChange={(e) => setSearchType(e.target.value)} />
          By Menu
        </label>
        <label className="radio-group">
          <input type="radio" value="district" checked={searchType === "district"} onChange={(e) => setSearchType(e.target.value)} />
          By District
        </label>
        <label className="radio-group" style={{color: 'green'}}>
          <input type="radio" value="halal" checked={searchType === "halal"} onChange={(e) => setSearchType(e.target.value)} />
          By Menu (IsHalal)
        </label>
      </div>

      {/* Input Box & Button */}
      <div className="input-row">
        {searchType !== 'halal' && (
            <input 
              type="text" 
              className="retro-input"
              placeholder={searchType === 'district' ? "Contoh: Selatan..." : "Ketik disini..."}
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={handleKeyPress}
            />
        )}
        <button className="retro-btn" onClick={onSearch}>
           🔍 SEARCH
        </button>
      </div>
    </div>
  );
};

export default SearchBar;