import React, { useState } from 'react';
import './App.css'; 
import logoGambar from './logohead.jpeg'; 
import { searchAllRestaurants, searchByMenu, searchByDistrict, searchHalalFood, getRestaurantDetail } from './api/culinaryService';
import SearchBar from './components/SearchBar';
import ResultsTable from './components/ResultsTable';
import DetailModal from './components/DetailModal';
import RandomizerPage from './components/Randomizer'; 
import FavoritesPage from './components/FavoritesPage'; 

function App() {
  // STATE NAVIGASI: 'home', 'gacha', 'favorites'
  const [activePage, setActivePage] = useState('home');

  // STATE DATA & PENCARIAN
  const [results, setResults] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [searchType, setSearchType] = useState("all");
  const [loading, setLoading] = useState(false);
  const [sparqlLog, setSparqlLog] = useState("Ready to query...");

  // STATE MODAL DETAIL
  const [showModal, setShowModal] = useState(false);
  const [detailData, setDetailData] = useState([]);
  const [selectedResto, setSelectedResto] = useState("");
  
  // [BARU] State untuk menyimpan menu spesifik yang diklik user
  const [targetMenu, setTargetMenu] = useState(null);

  // FUNGSI 1: KLIK BARIS RESTORAN BIASA (Buka detail restoran saja)
  const handleRowClick = async (restoName) => {
    // Ambil data detail dari backend
    const result = await getRestaurantDetail(restoName);
    setDetailData(result.data);
    setSelectedResto(restoName);
    
    // Reset target menu (karena user cuma klik baris resto, bukan klik menu spesifik)
    setTargetMenu(null); 
    
    setShowModal(true);
  };

  // [BARU] FUNGSI 2: KLIK TEKS MENU SPESIFIK (Buka detail + Auto buka popup menu)
  const handleMenuClick = async (restoName, menuName) => {
    // 1. Ambil data detail restoran dulu
    const result = await getRestaurantDetail(restoName);
    setDetailData(result.data);
    setSelectedResto(restoName);
    
    // 2. Set target menu agar Modal tahu harus buka popup yang mana
    setTargetMenu(menuName); 
    
    // 3. Buka Modal
    setShowModal(true);
  };

  // FUNGSI SEARCH
  const handleSearch = async () => {
    setLoading(true);
    setResults([]);
    let result = { data: [], query: "" }; 

    try {
        if (searchType === "all") result = await searchAllRestaurants(keyword);
        else if (searchType === "menu") result = await searchByMenu(keyword);
        else if (searchType === "district") result = await searchByDistrict(keyword);
        else if (searchType === "halal") result = await searchHalalFood();

        setResults(result.data);
        setSparqlLog(result.query); 
    } catch (error) {
        console.error("Search error:", error);
        setSparqlLog("Error executing query check console.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="App">
      
      <div className="retro-window">
        {/* Title Bar Aplikasi */}
        <div className="title-bar">
          <span>JAKARTA_CULINARY_DIRECTORY_1995.EXE</span>
          <div style={{display: 'flex', gap: '2px'}}>
            <button className="win-btn">_</button>
            <button className="win-btn">□</button>
            <button className="win-btn" style={{background:'#c03'}}>X</button>
          </div>
        </div>

        {/* --- MENU BAR NAVIGASI (TAB) --- */}
        <div style={{background: '#c0c0c0', padding: '5px', borderBottom: '2px solid #888', display: 'flex', gap: '5px'}}>
            <button 
                className={`retro-btn ${activePage === 'home' ? 'active-tab' : ''}`} 
                onClick={() => setActivePage('home')}
                style={{fontWeight: activePage === 'home' ? 'bold' : 'normal', padding: '5px 15px'}}
            >
                🏠 Home Search
            </button>
            <button 
                className={`retro-btn ${activePage === 'gacha' ? 'active-tab' : ''}`} 
                onClick={() => setActivePage('gacha')}
                style={{fontWeight: activePage === 'gacha' ? 'bold' : 'normal', padding: '5px 15px'}}
            >
                🎰 Gacha Kuliner
            </button>
            <button 
                className={`retro-btn ${activePage === 'favorites' ? 'active-tab' : ''}`} 
                onClick={() => setActivePage('favorites')}
                style={{fontWeight: activePage === 'favorites' ? 'bold' : 'normal', padding: '5px 15px'}}
            >
                💾 My Favorites
            </button>
        </div>

        <div className="main-content">

            {/* --- HALAMAN 1: HOME SEARCH --- */}
            {activePage === 'home' && (
                <>
                    <div className="header-section">
                        <img src={logoGambar} alt="Logo" className="retro-logo" />
                        <div>
                            {/* --- BAGIAN JUDUL (SILAKAN UBAH TEKS DI BAWAH INI) --- */}
                            <h1 style={{margin: 0, fontFamily: '"Times New Roman", serif', fontStyle: 'italic', fontSize: '2rem'}}>
                                Kuliner Jakarta
                            </h1>
                            <div style={{fontSize: '0.8rem'}}>The Ultimate Guide to Jakarta's Best Food</div>
                        </div>
                    </div>

                    <hr className="retro-hr"/>

                    <SearchBar 
                        searchType={searchType} 
                        setSearchType={setSearchType}
                        keyword={keyword} 
                        setKeyword={setKeyword} 
                        onSearch={handleSearch} 
                    />

                    <div className="sparql-box">
                        <div className="sparql-label">SPARQL Query Log:</div>
                        <textarea readOnly value={sparqlLog} className="sparql-textarea" />
                    </div>

                    <div className="results-header">
                        <span>Search Results ({results.length})</span>
                        <span>Last updated: {new Date().toLocaleDateString()}</span>
                    </div>

                    {loading ? (
                        <div style={{textAlign: 'center', padding: '20px'}}>Reading Disk... (Loading)</div>
                    ) : (
                        <div style={{height: '300px', overflowY: 'auto', border: '2px inset #dfdfdf', background: 'white'}}>
                            {/* [BARU] Oper handleMenuClick ke tabel */}
                            <ResultsTable 
                                data={results} 
                                onRowClick={handleRowClick} 
                                onMenuClick={handleMenuClick} 
                            />
                        </div>
                    )}
                </>
            )}

            {/* --- HALAMAN 2: GACHA PAGE --- */}
            {activePage === 'gacha' && (
                <div style={{height: '520px', border: '2px inset #dfdfdf', background: '#dcdcdc', padding: '10px'}}>
                    <RandomizerPage onDetailClick={handleRowClick} />
                </div>
            )}

            {/* --- HALAMAN 3: FAVORITES PAGE --- */}
            {activePage === 'favorites' && (
                <div style={{height: '520px', border: '2px inset #dfdfdf', background: '#dcdcdc', padding: '10px'}}>
                    <FavoritesPage onDetailClick={handleRowClick} />
                </div>
            )}

            <div className="retro-footer">
                [Home] [About Us] [Contact] <br/>
                Copyright © 1999-2025 IniKahMyJakartaAppGweh. All rights reserved. <br/>
                Best viewed with Internet Explorer 5.0 at 800x600 resolution.
            </div>
        </div>
      </div>

      {/* --- MODAL DETAIL (GLOBAL) --- */}
      {/* [BARU] Kita kirim targetMenu ke sini */}
      <DetailModal 
          show={showModal} 
          onClose={() => setShowModal(false)} 
          data={detailData} 
          restaurantName={selectedResto} 
          targetMenu={targetMenu} 
      />
    
    </div>
  );
}

export default App;