import React from 'react';

// Tambahkan prop onMenuClick
const ResultsTable = ({ data, onRowClick, onMenuClick }) => {
  if (!data || data.length === 0) {
    return (
        <div style={{textAlign: 'center', padding: '20px', color: '#666', fontStyle: 'italic'}}>
            No data found. Try searching for "Sushi", "Rendang", or "Tebet".
        </div>
    );
  }

  const hasPriceData = data.some(item => {
      return item.price && item.price.value && item.price.value !== '-' && item.price.value !== '';
  });

  // --- HELPER RENDER LIST MENU (YANG BISA DIKLIK) ---
  const renderListCell = (textString, restaurantName) => {
    if (!textString) return <span>-</span>;

    // Jika tidak ada separator |, berarti cuma 1 menu
    let items = [textString];
    if (textString.includes('|')) {
        items = textString.split('|');
    }

    const displayItems = items.slice(0, 5); 
    const remaining = items.length - 5;

    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
            {displayItems.map((item, idx) => {
                const cleanItem = item.trim();
                return (
                    <div key={idx} style={{
                        borderBottom: idx !== items.length - 1 ? '1px dashed #ddd' : 'none',
                        paddingBottom: '2px',
                        whiteSpace: 'normal', 
                        wordWrap: 'break-word'
                    }}>
                        <span 
                            onClick={(e) => {
                                e.stopPropagation(); // Biar gak trigger onRowClick
                                // Panggil fungsi khusus klik menu
                                if (onMenuClick) onMenuClick(restaurantName, cleanItem);
                            }}
                            style={{
                                cursor: 'pointer', 
                                color: '#000080', 
                                textDecoration: 'underline',
                                fontWeight: 'bold' // Biar keliatan bisa diklik
                            }}
                            title="Click to see Menu Info"
                        >
                            • {cleanItem}
                        </span>
                    </div>
                )
            })}
            {remaining > 0 && (
                <div style={{fontSize: '0.7rem', color: '#888', fontStyle: 'italic'}}>
                    ...and {remaining} more
                </div>
            )}
        </div>
    );
  };

  const renderPriceCell = (textString) => {
    if (!textString) return <span>-</span>;
    let items = [textString];
    if (textString.includes('|')) {
        items = textString.split('|');
    }
    const displayItems = items.slice(0, 5); 

    return (
        <div style={{display: 'flex', flexDirection: 'column', gap: '4px'}}>
            {displayItems.map((item, idx) => (
                <div key={idx} style={{
                    borderBottom: idx !== items.length - 1 ? '1px dashed #ddd' : 'none',
                    paddingBottom: '2px',
                    fontFamily: 'monospace',
                    fontWeight: 'bold',
                    height: '1.2em' // Jaga tinggi biar sejajar
                }}>
                    {formatOnePrice(item.trim())}
                </div>
            ))}
        </div>
    );
  };

  const formatOnePrice = (val) => {
    if (!val || val === '-') return '-';
    if (val.startsWith('Rp')) return val;
    return `Rp ${parseInt(val).toLocaleString('id-ID')}`;
  };

  return (
    <table style={{width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem', tableLayout: 'fixed'}}>
      <thead style={{position: 'sticky', top: 0, background: '#c0c0c0', zIndex: 1}}>
        <tr>
          <th style={{...s.th, width: '20%'}}>RESTAURANT NAME</th>
          <th style={{...s.th, width: '15%'}}>DISTRICT</th>
          <th style={{...s.th, width: hasPriceData ? '35%' : '50%'}}>CUISINE / MENU FOUND</th>
          {hasPriceData && <th style={{...s.th, width: '15%'}}>PRICE</th>} 
          <th style={{...s.th, width: '15%'}}>STATUS</th>
        </tr>
      </thead>
      <tbody>
        {data.map((item, idx) => {
            const name = item.name ? item.name.value : (item.restoName ? item.restoName.value : 'Unknown');
            const district = item.district ? item.district.value : '-';
            
            let cuisineOrMenu = '-';
            if (item.cuisine) cuisineOrMenu = item.cuisine.value;
            else if (item.menuName) cuisineOrMenu = item.menuName.value;

            let rawPrice = '-';
            if (item.price && item.price.value) rawPrice = item.price.value;

            let isHalal = true;
            if (item.isNonHalal && item.isNonHalal.value === 'true') isHalal = false;
            if (item.isHalal && item.isHalal.value === 'false') isHalal = false;

            return (
                <tr 
                    key={idx} 
                    style={{...(idx % 2 === 0 ? s.trEven : s.trOdd), cursor: 'pointer', verticalAlign: 'top'}} 
                    className="hover-row"
                    onClick={() => onRowClick(name)} // Klik baris buka detail resto biasa
                    title="Click row for Restaurant Detail"
                >
                    <td style={{...s.td, fontWeight: 'bold', color: '#000080', whiteSpace: 'normal', wordWrap: 'break-word'}}>
                        {name}
                    </td>
                    
                    <td style={s.td}>{district}</td>
                    
                    {/* Oper 'name' (Nama Resto) ke fungsi render biar bisa dikirim saat klik menu */}
                    <td style={{...s.td, fontStyle: 'italic', color: '#444'}}>
                        {renderListCell(cuisineOrMenu, name)}
                    </td>

                    {hasPriceData && (
                        <td style={{...s.td}}>
                            {renderPriceCell(rawPrice)}
                        </td>
                    )}

                    <td style={{...s.td, textAlign: 'center'}}>
                        {isHalal ? (
                            <span style={{color: 'green', border: '1px solid green', padding: '1px 4px', fontSize: '0.7rem'}}>HALAL</span>
                        ) : (
                            <span style={{color: 'red', border: '1px solid red', padding: '1px 4px', fontSize: '0.7rem'}}>NON-HALAL</span>
                        )}
                    </td>
                </tr>
            );
        })}
      </tbody>
    </table>
  );
};

const s = {
    th: { border: '1px outset #fff', padding: '8px', textAlign: 'left', background: '#c0c0c0', cursor: 'default', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
    td: { border: '1px dotted #ccc', padding: '8px 8px', wordWrap: 'break-word' }, 
    trEven: { background: '#fff' },
    trOdd: { background: '#f0f0f0' },
};

export default ResultsTable;