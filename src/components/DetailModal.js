import React, { useState, useEffect } from 'react';

const DetailModal = ({ show, onClose, data, restaurantName, targetMenu }) => {
  const [selectedMenu, setSelectedMenu] = useState(null);
  const [isSaved, setIsSaved] = useState(false);

  // --- 1. LOGIKA AUTO-OPEN MENU (DEEP LINKING) ---
  // Efek ini jalan pas modal dibuka. Kalau ada "targetMenu" (menu yang diklik di tabel),
  // dia langsung cari datanya dan buka pop-up nutrisi.
  useEffect(() => {
    if (show && targetMenu && data.length > 0) {
        // Cari menu yang namanya COCOK dengan yang diklik user (Case Insensitive)
        const foundMenu = data.find(item => 
            item.menuName && item.menuName.value.toLowerCase() === targetMenu.toLowerCase()
        );

        if (foundMenu) {
            setSelectedMenu(foundMenu);
        }
    } else if (!show) {
        // Kalau modal ditutup, reset pilihan menu
        setSelectedMenu(null);
    }
  }, [show, targetMenu, data]);

  // --- 2. LOGIKA FAVORITES ---
  // Cek apakah restoran ini sudah ada di Favorites saat modal dibuka
  useEffect(() => {
    if (show && restaurantName) {
        const savedList = JSON.parse(localStorage.getItem('my_fav_restos') || '[]');
        const exists = savedList.some(item => item.name === restaurantName);
        setIsSaved(exists);
    }
  }, [show, restaurantName]);

  // Fungsi Simpan/Hapus Favorit
  const toggleFavorite = () => {
    let savedList = JSON.parse(localStorage.getItem('my_fav_restos') || '[]');
    
    if (isSaved) {
        // Hapus
        savedList = savedList.filter(item => item.name !== restaurantName);
    } else {
        // Simpan (Simpan info basic biar list favorit gak perlu fetch ulang)
        const meta = data.length > 0 ? data[0] : {};
        const district = meta.district ? meta.district.value : 'JAKARTA';
        const rating = meta.rating ? meta.rating.value : '0.0'; 
        
        savedList.push({
            name: restaurantName,
            district: district,
            rating: rating,
            dateAdded: new Date().toLocaleDateString()
        });
    }

    localStorage.setItem('my_fav_restos', JSON.stringify(savedList));
    setIsSaved(!isSaved);
  };

  if (!show) return null;

  // --- 3. PENGOLAHAN DATA TAMPILAN ---
  const meta = data.length > 0 ? data[0] : {};
  const address = meta.address ? meta.address.value : '-';
  const phone = meta.phoneNumber ? meta.phoneNumber.value : '-';
  const openHours = meta.openingHours ? meta.openingHours.value : '-';
  const rating = meta.rating ? meta.rating.value : '0.0'; 
  const district = meta.district ? meta.district.value : 'JAKARTA'; 

  const isReservation = meta.isReservation && meta.isReservation.value === 'true';
  const isAllHalal = data.length > 0 && data.every(item => item.isHalal && item.isHalal.value === 'true');

  // Hitung rata-rata harga untuk menentukan Range (Low/Med/High)
  let avgPrice = 0;
  let validPriceCount = 0;
  if (data.length > 0) {
      const total = data.reduce((acc, curr) => {
          if (curr.price) {
            validPriceCount++;
            return acc + parseFloat(curr.price.value);
          }
          return acc;
      }, 0);
      avgPrice = validPriceCount > 0 ? total / validPriceCount : 0;
  }
  const priceRange = avgPrice < 50000 ? 'low' : (avgPrice <= 150000 ? 'medium' : 'high');

  const formatRupiah = (val) => {
    if (!val) return 'Ask Server';
    const number = parseInt(val.replace(/[^0-9]/g, '')); 
    return isNaN(number) ? val : `Rp ${number.toLocaleString('id-ID')}`;
  };

  return (
    <div style={s.overlay}>
      <div className="retro-window" style={s.window}>
        
        {/* --- HEADER --- */}
        <div style={s.header}>
            <div style={{display:'flex', gap:'10px', alignItems:'center'}}>
                <button onClick={onClose} style={s.backBtn}>← Back</button>
                
                {/* TOMBOL FAVORITE */}
                <button 
                    onClick={toggleFavorite} 
                    style={{
                        ...s.backBtn, 
                        background: isSaved ? '#ffcccc' : '#d0d0d0',
                        color: isSaved ? 'red' : 'black',
                        borderColor: isSaved ? 'red' : 'white'
                    }}
                >
                    {isSaved ? '♥ SAVED' : '♡ SAVE TO FAVORITES'}
                </button>
            </div>
            
            <div style={s.headerContent}>
                <div style={s.titleGroup}>
                    <h1 style={s.title}>{restaurantName}</h1>
                    <div style={s.districtTag}>{district.toUpperCase()}</div> 
                </div>
                
                <div style={s.ratingBox}>
                    <div style={{fontSize: '11px', fontWeight: 'bold', color: '#555', marginBottom:'2px', textTransform:'uppercase'}}>
                        RATING
                    </div>
                    <div style={{color: '#d4a017', fontSize: '24px', letterSpacing: '2px', lineHeight: '1'}}>★★★★</div>
                    <div style={{fontWeight: 'bold', fontSize: '18px', marginTop: '5px'}}>{rating}/5.0</div>
                </div>
            </div>
        </div>

        {/* --- MAIN GRID CONTENT --- */}
        <div style={s.gridContainer}>
            
            {/* SIDEBAR KIRI (Info Resto) */}
            <aside style={{display: 'flex', flexDirection: 'column', gap: '10px', minWidth: 0, overflowY: 'auto'}}>
                <fieldset style={s.fieldset}>
                    <legend style={s.legend}>Contact & Location</legend>
                    <div style={s.contactRow}><span style={s.icon}>📍</span> <div><strong>ADDRESS</strong><br/>{address}</div></div>
                    <div style={s.contactRow}><span style={s.icon}>📞</span> <div><strong>PHONE</strong><br/>{phone}</div></div>
                    <div style={s.contactRow}><span style={s.icon}>🕒</span> <div><strong>OPENING HOURS</strong><br/>{openHours}</div></div>
                </fieldset>

                <fieldset style={s.fieldset}>
                    <legend style={s.legend}>Reservation Status</legend>
                    <div style={!isReservation ? {...s.statusBtn, ...s.statusActive} : s.statusBtn}>
                        <span style={!isReservation ? {...s.checkBox, ...s.checked} : s.checkBox}></span> Non-Reservation
                    </div>
                    <div style={isReservation ? {...s.statusBtn, ...s.statusActive} : s.statusBtn}>
                        <span style={isReservation ? {...s.checkBox, ...s.checked} : s.checkBox}></span> Reservation
                    </div>
                </fieldset>

                <fieldset style={s.fieldset}>
                    <legend style={s.legend}>Halal Status</legend>
                    <div style={!isAllHalal ? {...s.statusBtn, ...s.statusActive} : s.statusBtn}>
                        <span style={!isAllHalal ? {...s.checkBox, ...s.checked} : s.checkBox}></span> Non-Halal
                    </div>
                    <div style={isAllHalal ? {...s.statusBtn, ...s.statusActive} : s.statusBtn}>
                        <span style={isAllHalal ? {...s.checkBox, ...s.checked} : s.checkBox}></span> Halal
                    </div>
                </fieldset>

                <fieldset style={s.fieldset}>
                    <legend style={s.legend}>PRICE RANGE (IDR)</legend>
                    <div style={priceRange === 'low' ? {...s.priceBtn, ...s.priceSelected} : s.priceBtn}>&lt; 50K</div>
                    <div style={priceRange === 'medium' ? {...s.priceBtn, ...s.priceSelected} : s.priceBtn}>50k - 150k</div>
                    <div style={priceRange === 'high' ? {...s.priceBtn, ...s.priceSelected} : s.priceBtn}>&gt; 150K</div>
                </fieldset>
            </aside>

            {/* CONTENT KANAN (List Menu) */}
            <section style={{display: 'flex', flexDirection: 'column', height: '100%', minWidth: 0, overflow: 'hidden'}}>
                <fieldset style={{...s.fieldset, flex: 1, display: 'flex', flexDirection: 'column', padding: '10px', overflow: 'hidden'}}>
                    
                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:'5px', borderBottom:'1px solid #999', paddingBottom:'5px', flexShrink: 0}}>
                        <legend style={{...s.legend, border:0, padding:0, margin:0}}>Menu List (Click for Details)</legend>
                        <span style={{fontSize:'0.8rem', fontWeight:'bold', background:'#000080', color:'white', padding:'2px 6px'}}>
                            Total: {data.length} Items
                        </span>
                    </div>

                    <div style={s.menuList}>
                        <ul style={{padding: 0, margin: 0, listStyleType: 'none'}}>
                            {data.map((item, idx) => (
                                <li key={idx} 
                                    style={s.menuItem} 
                                    onClick={() => setSelectedMenu(item)}
                                    title="Click to view Description & Nutrition"
                                >
                                    <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                                        <div style={{display:'flex', alignItems:'center', overflow:'hidden'}}>
                                            <span style={{marginRight:'8px', color:'#000080', flexShrink:0}}>▪</span>
                                            <strong style={{whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:'280px'}}>
                                                {item.menuName.value}
                                            </strong>
                                        </div>
                                        <span style={{fontFamily:'monospace', fontSize:'0.9rem', flexShrink:0, marginLeft:'10px'}}>
                                            {formatRupiah(item.price ? item.price.value : null)}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        {data.length === 0 && (
                            <div style={{textAlign:'center', padding:'20px', color:'#666', fontStyle:'italic'}}>
                                No menu data available for this restaurant.
                            </div>
                        )}
                        <div style={{height:'10px'}}></div>
                    </div>
                </fieldset>
            </section>
        </div>

        {/* --- POP-UP DETAIL MENU (Nutrisi & Deskripsi) --- */}
        {selectedMenu && (
            <div style={s.nutritionOverlay}>
                <div className="retro-window" style={s.nutritionWindow}>
                    <div style={s.nutritionTitleBar}>
                        <span>MENU_INFO.EXE</span> 
                        <button onClick={() => setSelectedMenu(null)} style={s.closeBtn}>X</button>
                    </div>
                    <div style={{padding: '15px', textAlign: 'center'}}>
                        <h3 style={{marginTop: 0, marginBottom: '5px', textDecoration:'underline'}}>{selectedMenu.menuName.value}</h3>
                        
                        <div style={{marginBottom: '10px'}}>
                            {selectedMenu.isHalal && selectedMenu.isHalal.value === 'true' ? (
                                <span style={{border: '2px solid green', color: 'green', padding: '2px 8px', fontWeight: 'bold', fontSize: '0.8rem', background: '#eaffea'}}>✓ HALAL</span>
                            ) : (
                                <span style={{border: '2px solid red', color: 'red', padding: '2px 8px', fontWeight: 'bold', fontSize: '0.8rem', background: '#ffeaea'}}>X NON-HALAL</span>
                            )}
                        </div>

                        <div style={{background: '#fff', border: '1px inset #ccc', padding: '10px', fontStyle: 'normal', fontSize: '0.9rem', color: '#000', marginBottom: '15px', minHeight: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                            {selectedMenu.description ? selectedMenu.description.value : 'No description available.'}
                        </div>

                        <div style={{fontWeight:'bold', fontSize:'0.8rem', textAlign:'left', marginBottom:'5px'}}>Nutrition Facts:</div>
                        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px'}}>
                            <div style={s.nutriBox}><span style={{fontSize:'0.8rem'}}>Calories</span><strong style={{fontSize:'1.2rem', display:'block'}}>{selectedMenu.calories ? selectedMenu.calories.value : '-'}</strong><span style={{fontSize:'0.7rem'}}>kcal</span></div>
                            <div style={s.nutriBox}><span style={{fontSize:'0.8rem'}}>Total Fat</span><strong style={{fontSize:'1.2rem', display:'block'}}>{selectedMenu.fat ? selectedMenu.fat.value : '-'}</strong><span style={{fontSize:'0.7rem'}}>g</span></div>
                            <div style={s.nutriBox}><span style={{fontSize:'0.8rem'}}>Carbs</span><strong style={{fontSize:'1.2rem', display:'block'}}>{selectedMenu.carbs ? selectedMenu.carbs.value : '-'}</strong><span style={{fontSize:'0.7rem'}}>g</span></div>
                            <div style={s.nutriBox}><span style={{fontSize:'0.8rem'}}>Sodium</span><strong style={{fontSize:'1.2rem', display:'block'}}>{selectedMenu.sodium ? selectedMenu.sodium.value : '-'}</strong><span style={{fontSize:'0.7rem'}}>mg</span></div>
                        </div>
                        <button className="retro-btn" onClick={() => setSelectedMenu(null)} style={{marginTop: '15px', width: '100%', cursor:'pointer'}}>CLOSE</button>
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

const s = {
    overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' },
    window: { width: '1000px', height: '700px', backgroundColor: '#dcdcdc', padding: '20px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', position: 'relative', boxShadow: '5px 5px 15px rgba(0,0,0,0.5)' },
    
    backBtn: { background: '#d0d0d0', border: '2px outset #fff', padding: '5px 15px', fontWeight: 'bold', cursor: 'pointer', marginBottom: '15px', width: 'fit-content' },
    headerContent: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px groove #fff', paddingBottom: '10px', marginBottom: '15px' },
    titleGroup: { display: 'flex', flexDirection: 'column', gap: '5px' },
    title: { fontFamily: '"Times New Roman", serif', fontStyle: 'italic', fontSize: '2.5rem', margin: 0, color: '#000080' },
    districtTag: { background: '#fff', border: '1px solid #000', padding: '2px 10px', fontWeight: 'bold', display: 'inline-block', width: 'fit-content', boxShadow: '3px 3px 0px #999' },
    ratingBox: { background: '#e6e2bf', border: '1px solid #aaa', padding: '5px 10px', textAlign: 'center', minWidth: '100px', display: 'flex', flexDirection: 'column', justifyContent: 'center' },

    gridContainer: { display: 'grid', gridTemplateColumns: '300px 1fr', gap: '20px', flex: 1, overflow: 'hidden' },
    
    fieldset: { border: '2px groove #fff', background: '#d6d6d6', padding: '10px', borderRadius: '4px', boxSizing: 'border-box' },
    legend: { fontWeight: 'bold', fontSize: '0.9rem', padding: '0 5px' },
    contactRow: { display: 'flex', alignItems: 'center', marginBottom: '12px', fontSize: '0.8rem' },
    icon: { fontSize: '18px', marginRight: '10px', width: '20px', textAlign: 'center' },

    statusBtn: { display: 'flex', alignItems: 'center', width: '100%', boxSizing: 'border-box', padding: '6px', marginBottom: '4px', border: '2px outset #fff', background: '#e0e0e0', color: '#666', fontWeight: 'bold', fontSize: '0.8rem' },
    statusActive: { backgroundColor: '#a9cfa9', color: '#006400', border: '2px inset #fff' },
    checkBox: { display: 'inline-block', width: '14px', height: '14px', border: '1px solid #555', marginRight: '8px', background: '#fff' },
    checked: { backgroundColor: '#444' },

    priceBtn: { display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%', boxSizing: 'border-box', padding: '8px 4px', marginBottom: '4px', background: '#ccc', border: '2px outset #fff', fontWeight: 'bold', fontSize: '0.9rem', color: '#444' },
    priceSelected: { background: '#fff', border: '2px inset #000', color: '#000' },

    menuList: { 
        background: '#fff', 
        flex: 1,              
        minHeight: 0,         
        overflowY: 'auto',    
        border: '2px inset #ccc', 
        padding: '5px',       
        boxShadow: 'inset 2px 2px 5px #ccc',
        marginTop: '10px'
    },
    menuItem: { padding: '8px', borderBottom: '1px dotted #ccc', cursor: 'pointer', transition: 'background 0.2s', display: 'block' },

    nutritionOverlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(2px)', zIndex: 2000 },
    nutritionWindow: { width: '350px', background: '#c0c0c0', border: '2px outset #fff', boxShadow: '10px 10px 20px rgba(0,0,0,0.5)' },
    nutritionTitleBar: { background: '#000080', color: 'white', padding: '2px 5px', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.8rem' },
    closeBtn: { background: '#c0c0c0', border: '1px outset #fff', fontWeight: 'bold', cursor: 'pointer', height: '18px', lineHeight: '14px' },
    nutriBox: { background: '#fff', border: '2px inset #ccc', padding: '5px', textAlign: 'center' }
};

export default DetailModal;