import React, { useState, useEffect } from 'react';
import { searchAllRestaurants } from '../api/culinaryService';

const RandomizerPage = ({ onDetailClick }) => {
    const [allRestos, setAllRestos] = useState([]);
    const [displayData, setDisplayData] = useState(null); 
    const [loading, setLoading] = useState(false);
    
    // PERBAIKAN: Hapus spasi di nama variabel
    const [isSpinning, setIsSpinning] = useState(false);

    // 1. Ambil semua data restoran saat halaman dibuka
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                const res = await searchAllRestaurants(""); 
                setAllRestos(res.data);
            } catch (error) {
                console.error("Gagal load data gacha", error);
            }
            setLoading(false);
        };
        fetchData();
    }, []);

    // 2. Logika Gacha
    const handleSpin = () => {
        if (allRestos.length === 0) return;
        
        setIsSpinning(true);
        
        let counter = 0;
        const maxShuffles = 20; 
        
        // Efek "Kocok" Nama Restoran
        const interval = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * allRestos.length);
            const randomResto = allRestos[randomIndex];
            
            setDisplayData({
                name: randomResto.name ? randomResto.name.value : 'Unknown',
                cuisine: randomResto.cuisine ? randomResto.cuisine.value : '-',
                district: randomResto.district ? randomResto.district.value : '-'
            });

            counter++;
            if (counter > maxShuffles) {
                clearInterval(interval);
                setIsSpinning(false);
            }
        }, 100); 
    };

    return (
        <div style={{
            height: '100%', 
            display: 'flex', 
            flexDirection: 'column', 
            alignItems: 'center', 
            justifyContent: 'center',
            textAlign: 'center'
        }}>
            
            {/* JUDUL PROGRAM */}
            <div style={{
                background: '#000080', color: 'white', 
                padding: '5px 15px', fontWeight: 'bold', 
                marginBottom: '20px', border: '2px outset #fff'
            }}>
                🎰 GACHA_CULINARY_PICKER.EXE
            </div>

            {loading ? (
                <div>Reading Database... Please Wait...</div>
            ) : (
                <>
                    <p style={{marginBottom: '20px'}}>
                        Total Restaurants Loaded: <strong>{allRestos.length}</strong>
                    </p>

                    {/* KOTAK HASIL */}
                    <div className="retro-window" style={{
                        width: '400px', 
                        height: '200px', 
                        background: '#fff', 
                        border: '4px inset #ccc',
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'center', 
                        alignItems: 'center',
                        marginBottom: '20px', 
                        padding: '20px'
                    }}>
                        {displayData ? (
                            <>
                                <div style={{fontSize: '1.5rem', fontWeight: 'bold', color: '#000080', marginBottom: '5px'}}>
                                    {displayData.name}
                                </div>
                                <div style={{fontStyle: 'italic', color: '#555', marginBottom: '5px'}}>
                                    {displayData.cuisine} Cuisine
                                </div>
                                <div style={{background: '#eee', border: '1px solid #999', padding: '2px 8px', fontSize: '0.8rem'}}>
                                    📍 {displayData.district}
                                </div>

                                {/* Tombol Detail hanya muncul jika TIDAK sedang muter */}
                                {!isSpinning && (
                                    <button 
                                        className="retro-btn" 
                                        style={{marginTop: '20px', fontWeight: 'bold', fontSize: '0.9rem'}}
                                        onClick={() => onDetailClick(displayData.name)}
                                    >
                                        📄 VIEW MENU & DETAILS
                                    </button>
                                )}
                            </>
                        ) : (
                            <div style={{color: '#aaa', fontSize: '1.2rem'}}>
                                PRESS SPIN BUTTON TO START
                            </div>
                        )}
                    </div>

                    {/* TOMBOL SPIN */}
                    <button 
                        className="retro-btn" 
                        onClick={handleSpin} 
                        disabled={isSpinning || allRestos.length === 0}
                        style={{
                            padding: '10px 40px', 
                            fontWeight: 'bold', 
                            fontSize: '1.5rem',
                            cursor: isSpinning ? 'wait' : 'pointer',
                            background: isSpinning ? '#ccc' : '#e0e0e0'
                        }}
                    >
                        {isSpinning ? "ROLLING..." : "🔴 SPIN NOW!"}
                    </button>
                </>
            )}
        </div>
    );
};

export default RandomizerPage;