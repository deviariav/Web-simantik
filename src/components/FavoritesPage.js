import React, { useState, useEffect } from 'react';

const FavoritesPage = ({ onDetailClick }) => {
    const [favorites, setFavorites] = useState([]);

    // Load data dari LocalStorage setiap kali halaman dibuka
    useEffect(() => {
        const loadFavorites = () => {
            const savedList = JSON.parse(localStorage.getItem('my_fav_restos') || '[]');
            setFavorites(savedList);
        };
        loadFavorites();
    }, []);

    // Hapus dari list
    const removeFavorite = (name) => {
        const newList = favorites.filter(item => item.name !== name);
        setFavorites(newList);
        localStorage.setItem('my_fav_restos', JSON.stringify(newList));
    };

    return (
        <div style={{height: '100%', display: 'flex', flexDirection: 'column'}}>
            
            {/* Folder Header */}
            <div style={{background: '#000080', color: 'white', padding: '5px 10px', fontWeight: 'bold', border: '2px outset #fff', display: 'flex', alignItems: 'center', gap: '10px'}}>
                <span>📁 C:\USER\MY_FAVORITES\</span>
            </div>

            <div style={{flex: 1, background: '#fff', border: '2px inset #888', padding: '15px', overflowY: 'auto'}}>
                
                {favorites.length === 0 ? (
                    <div style={{color: '#666', textAlign: 'center', marginTop: '50px'}}>
                        <div style={{fontSize: '3rem'}}>📂</div>
                        <p>This folder is empty.</p>
                        <p style={{fontSize: '0.8rem'}}>Go to Home Search and click "Save to Favorites" on any restaurant.</p>
                    </div>
                ) : (
                    <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px'}}>
                        {favorites.map((item, idx) => (
                            <div key={idx} style={{
                                border: '1px dotted #000', 
                                padding: '10px', 
                                textAlign: 'center', 
                                cursor: 'pointer',
                                boxShadow: '2px 2px 5px rgba(0,0,0,0.1)',
                                background: '#f0f0f0',
                                display: 'flex', flexDirection: 'column', alignItems: 'center'
                            }}>
                                {/* Ikon Folder/File */}
                                <div 
                                    style={{fontSize: '2.5rem', marginBottom: '5px'}}
                                    onClick={() => onDetailClick(item.name)}
                                >
                                    🏢
                                </div>
                                
                                {/* Nama Resto */}
                                <div 
                                    style={{fontWeight: 'bold', fontSize: '0.9rem', marginBottom: '5px', color: '#000080', textDecoration: 'underline'}}
                                    onClick={() => onDetailClick(item.name)}
                                >
                                    {item.name}
                                </div>
                                
                                {/* Info Kecil */}
                                <div style={{fontSize: '0.7rem', color: '#555', marginBottom: '10px'}}>
                                    {item.district} | ⭐ {item.rating}
                                </div>

                                {/* Tombol Hapus */}
                                <button 
                                    className="retro-btn"
                                    style={{fontSize: '0.7rem', padding: '2px 5px', color: 'red'}}
                                    onClick={(e) => {
                                        e.stopPropagation(); // Biar gak kebuka modalnya pas klik hapus
                                        removeFavorite(item.name);
                                    }}
                                >
                                    Delete Shortcut
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            
            <div style={{marginTop: '5px', fontSize: '0.8rem', color: '#444'}}>
                {favorites.length} object(s) in this folder.
            </div>
        </div>
    );
};

export default FavoritesPage;