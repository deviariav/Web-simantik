import axios from 'axios';

// Pastikan port ini sesuai dengan Fuseki Anda (biasanya 3030)
const FUSEKI_ENDPOINT = 'http://localhost:3030/JakartaCulinary_Populated(1)/query';

// Helper Fetch Basic
const fetchFromFuseki = async (query) => {
    try {
        const response = await axios.post(FUSEKI_ENDPOINT, new URLSearchParams({
            query: query,
            format: 'json'
        }));
        return response.data.results.bindings;
    } catch (error) {
        console.error("Error query:", error);
        return [];
    }
};

// =========================================================
// 1. SEARCH ALL (LIMIT DIJADIKAN 2000 AGAR SEMUA 116 RESTO MUNCUL)
// =========================================================
export const searchAllRestaurants = async (keyword = "") => {
    // 1. BERSIHKAN KEYWORD
    // Hapus spasi kiri kanan, dan ubah ke huruf kecil biar pencarian teks aman
    const rawKey = keyword.trim();
    const lowerKey = rawKey.toLowerCase();

    // 2. KOTAK KOSONG -> SIMPLE QUERY (Supaya Cepat & Bersih)
    if (!rawKey) {
        const simpleQuery = `
            PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
            PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
            SELECT DISTINCT ?name ?district ?isNonHalal (?realCuisine AS ?cuisine)
            WHERE {
                ?s a cul:CulinaryPlace ; cul:name ?name ; cul:cuisineType ?realCuisine .
                OPTIONAL { ?s cul:district ?district . }
                BIND (EXISTS { ?s cul:hasMenu ?menu . ?menu cul:isHalal "false"^^xsd:boolean . } AS ?isNonHalal)
            }
            ORDER BY ASC(?name) LIMIT 2000
        `;
        return { data: await fetchFromFuseki(simpleQuery), query: simpleQuery };
    }

    // 3. DETEKSI: APAKAH USER NGETIK ANGKA?
    // Cek apakah isinya CUMA angka (misal: "300000"). 
    const isNumber = /^\d+$/.test(rawKey);

    // 4. RACIK FILTER KHUSUS MENU (JAVA SCRIPT LOGIC)
    let menuFilter = "";

    if (isNumber) {
        // --- JIKA ANGKA (300000) ---
        // Kita cari yang harganya SAMA PERSIS dengan angka itu.
        // Kita pakai trik: ?rawPrice = 300000 (Integer Match) ATAU STR(?rawPrice) = "300000" (String Match)
        // Ditambah cari nama menu juga (siapa tau ada menu bernama "1945")
        menuFilter = `
            FILTER (
                (?rawPrice = ${rawKey}) || 
                (STR(?rawPrice) = "${rawKey}") ||
                CONTAINS(LCASE(?mName), "${lowerKey}")
            )
        `;
    } else {
        // --- JIKA TEKS BIASA (Sushi/Rendang) ---
        // HANYA cari nama menu. JANGAN SENTUH HARGA (Biar gak error "Type Mismatch")
        menuFilter = `FILTER (CONTAINS(LCASE(?mName), "${lowerKey}"))`;
    }

    // 5. QUERY UTAMA
    const complexQuery = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
        
        SELECT DISTINCT ?name ?district ?isNonHalal (?displayCuisine AS ?cuisine) (?displayPrice AS ?price)
        WHERE {
            ?s a cul:CulinaryPlace ; cul:name ?name ; cul:cuisineType ?realCuisine .
            OPTIONAL { ?s cul:district ?district . }
            BIND (EXISTS { ?s cul:hasMenu ?menu . ?menu cul:isHalal "false"^^xsd:boolean . } AS ?isNonHalal)
            
            # --- SUB-QUERY MENU ---
            OPTIONAL {
                SELECT ?s 
                       (GROUP_CONCAT(DISTINCT ?mName; separator=" | ") AS ?foundMenus)
                       (GROUP_CONCAT(DISTINCT ?formattedPrice; separator=" | ") AS ?foundPrices)
                WHERE {
                    ?s cul:hasMenu ?m .
                    ?m cul:name ?mName .
                    
                    # Ambil Harga (Optional)
                    OPTIONAL { ?m cul:price ?rawPrice . }
                    
                    # Format Tampilan Harga (Cuma buat ditampilkan, bukan buat di-filter)
                    BIND(IF(BOUND(?rawPrice), CONCAT("Rp ", STR(?rawPrice)), "-") AS ?formattedPrice)
                    
                    # --- INJECT FILTER DARI JAVASCRIPT ---
                    ${menuFilter}
                    
                } GROUP BY ?s
            }

            # Tampilan Akhir
            BIND(IF(BOUND(?foundMenus) && STRLEN(?foundMenus) > 0, ?foundMenus, ?realCuisine) AS ?displayCuisine)
            BIND(IF(BOUND(?foundPrices) && STRLEN(?foundPrices) > 0, ?foundPrices, "-") AS ?displayPrice)

            # FILTER GLOBAL (Resto Name / District / Cuisine / Menu Found)
            FILTER (
                CONTAINS(LCASE(?name), "${lowerKey}") || 
                CONTAINS(LCASE(?realCuisine), "${lowerKey}") ||
                CONTAINS(LCASE(STR(?district)), "${lowerKey}") ||
                (BOUND(?foundMenus) && STRLEN(?foundMenus) > 0)
            )
        } 
        ORDER BY ASC(?name) LIMIT 2000 
    `;
    return { data: await fetchFromFuseki(complexQuery), query: complexQuery };
};

// =========================================================
// 2. SEARCH LAINNYA
// =========================================================
export const searchByMenu = async (menuKeyword) => {
    const query = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        SELECT DISTINCT ?restoName ?menuName ?price ?district ?isHalal
        WHERE {
            ?resto a cul:CulinaryPlace ; cul:name ?restoName ; cul:hasMenu ?menuItem .
            OPTIONAL { ?resto cul:district ?district . }
            ?menuItem cul:name ?menuName .
            OPTIONAL { ?menuItem cul:price ?price . }
            OPTIONAL { ?menuItem cul:isHalal ?isHalal . }
            FILTER (CONTAINS(LCASE(?menuName), LCASE("${menuKeyword}")))
        } LIMIT 500
    `;
    return { data: await fetchFromFuseki(query), query };
};

export const searchByDistrict = async (districtName) => {
    const query = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
        SELECT DISTINCT ?name ?cuisine ?district ?isNonHalal
        WHERE {
            ?s a cul:CulinaryPlace ; cul:name ?name ; cul:cuisineType ?cuisine ; cul:district ?district .
            BIND (EXISTS { ?s cul:hasMenu ?menu . ?menu cul:isHalal "false"^^xsd:boolean . } AS ?isNonHalal)
            FILTER (CONTAINS(LCASE(?district), LCASE("${districtName}")))
        } LIMIT 1000
    `;
    return { data: await fetchFromFuseki(query), query };
};

export const searchHalalFood = async () => {
    const query = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
        SELECT DISTINCT ?restoName ?menuName ?price ?district ?isHalal
        WHERE {
            ?resto a cul:CulinaryPlace ; cul:name ?restoName ; cul:hasMenu ?menuItem .
            OPTIONAL { ?resto cul:district ?district . }
            ?menuItem cul:name ?menuName ; cul:price ?price ; cul:isHalal ?isHalal .
            FILTER (?isHalal = "true"^^xsd:boolean)
        } LIMIT 500
    `;
    return { data: await fetchFromFuseki(query), query };
};

// =========================================================
// 3. FIX UTAMA: GET DETAIL DENGAN GROUP BY (ANTI DUPLIKAT & LIMIT BESAR)
// =========================================================
export const getRestaurantDetail = async (restaurantName) => {
    
    // Bersihkan nama dari karakter aneh jika ada
    const cleanName = restaurantName.trim();

    // --- QUERY A: AMBIL INFO RESTORAN (Kontak, Alamat, dll) ---
    // Menggunakan SAMPLE agar jika ada data ganda, diambil salah satu saja.
    const metaQuery = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        
        SELECT 
            (SAMPLE(?nameVal) as ?name)
            (SAMPLE(?distVal) as ?district)
            (SAMPLE(?openVal) as ?openingHours)
            (SAMPLE(?addrVal) as ?address)
            (SAMPLE(?phoneVal) as ?phoneNumber)
            (SAMPLE(?rateVal) as ?rating)
            (SAMPLE(?resVal) as ?isReservation)
        WHERE {
            ?s a cul:CulinaryPlace ; cul:name ?nameVal .
            
            # Filter Nama yang MENGANDUNG input user (lebih aman daripada EXACT MATCH)
            FILTER (CONTAINS(LCASE(STR(?nameVal)), LCASE("${cleanName}")))

            OPTIONAL { ?s cul:district ?distVal . }
            OPTIONAL { ?s cul:openingHours ?openVal . }
            OPTIONAL { ?s cul:address ?addrVal . }
            OPTIONAL { ?s cul:phoneNumber ?phoneVal . }
            OPTIONAL { ?s cul:rating ?rateVal . }
            OPTIONAL { ?s cul:isReservation ?resVal . }
        }
        GROUP BY ?s 
        LIMIT 1
    `;

    // --- QUERY B: AMBIL SEMUA MENU (LIMIT 10.000) ---
    // Query ini akan menyedot SEMUA menu yang terhubung ke restoran dengan nama tersebut.
    const menuQuery = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        PREFIX schema1: <http://www.semanticweb.org/> 

        SELECT 
            ?menuName 
            (SAMPLE(?priceVal) as ?price) 
            (SAMPLE(?halalVal) as ?isHalal) 
            (SAMPLE(?descVal) as ?description)
            (SAMPLE(?calVal) as ?calories)
            (SAMPLE(?carbVal) as ?carbs)
            (SAMPLE(?fatVal) as ?fat)
            (SAMPLE(?sodVal) as ?sodium)
        WHERE {
            # 1. Cari Restoran berdasarkan NAMA
            ?s a cul:CulinaryPlace ; cul:name ?rName .
            FILTER (CONTAINS(LCASE(STR(?rName)), LCASE("${cleanName}")))
            
            # 2. Ambil Menu yang terhubung
            ?s cul:hasMenu ?menuItem .
            ?menuItem cul:name ?menuName .

            # 3. Ambil Detail Menu (Semua OPTIONAL agar data tidak hilang kalau ada yang kosong)
            OPTIONAL { ?menuItem cul:price ?priceVal . }
            OPTIONAL { ?menuItem cul:isHalal ?halalVal . }
            OPTIONAL { ?menuItem schema1:description ?descVal . }
            OPTIONAL { ?menuItem cul:calories ?calVal . }
            OPTIONAL { ?menuItem cul:carbs ?carbVal . }
            OPTIONAL { ?menuItem cul:totalFat ?fatVal . }
            OPTIONAL { ?menuItem cul:sodium ?sodVal . }
        }
        # GROUP BY ?menuName MENJAMIN menu yang namanya sama digabung jadi satu
        GROUP BY ?menuName
        ORDER BY ASC(?menuName)
        LIMIT 10000 
    `;

    try {
        // Jalankan kedua query secara bersamaan (Parallel)
        const [metaResult, menuResult] = await Promise.all([
            fetchFromFuseki(metaQuery),
            fetchFromFuseki(menuQuery)
        ]);

        // Jika Restoran tidak ditemukan sama sekali
        if (metaResult.length === 0) {
            // Fallback: Coba cari pakai kata pertamanya saja
            return await getRestaurantDetailFallback(restaurantName);
        }

        const meta = metaResult[0];
        
        // Tempelkan data Metadata ke setiap baris Menu
        const combinedData = menuResult.map(menuItem => ({
            ...menuItem,
            address: meta.address,
            phoneNumber: meta.phoneNumber,
            openingHours: meta.openingHours,
            rating: meta.rating,
            district: meta.district,
            isReservation: meta.isReservation,
            name: meta.name
        }));

        // Jika menu kosong tapi restoran ketemu, kembalikan data restoran saja
        if (combinedData.length === 0) {
            return { data: [meta], query: "Meta Only (0 Menu)" };
        }

        return { data: combinedData, query: "Success" };

    } catch (e) {
        console.error(e);
        return { data: [], query: "Error" };
    }
};

// --- FUNGSI CADANGAN (FALLBACK SEARCH) ---
// Dipanggil otomatis jika pencarian nama lengkap gagal
const getRestaurantDetailFallback = async (rawName) => {
    const firstWord = rawName.split(' ')[0].replace(/[^a-zA-Z0-9]/g, '');
    
    const metaQuery = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        SELECT (SAMPLE(?nameVal) as ?name) (SAMPLE(?distVal) as ?district) (SAMPLE(?openVal) as ?openingHours) (SAMPLE(?addrVal) as ?address) (SAMPLE(?phoneVal) as ?phoneNumber) (SAMPLE(?rateVal) as ?rating) (SAMPLE(?resVal) as ?isReservation)
        WHERE {
            ?s a cul:CulinaryPlace ; cul:name ?nameVal .
            FILTER (CONTAINS(LCASE(STR(?nameVal)), LCASE("${firstWord}")))
            OPTIONAL { ?s cul:district ?distVal . }
            OPTIONAL { ?s cul:openingHours ?openVal . }
            OPTIONAL { ?s cul:address ?addrVal . }
            OPTIONAL { ?s cul:phoneNumber ?phoneVal . }
            OPTIONAL { ?s cul:rating ?rateVal . }
            OPTIONAL { ?s cul:isReservation ?resVal . }
        } GROUP BY ?s LIMIT 1
    `;

    const menuQuery = `
        PREFIX cul: <http://www.semanticweb.org/ontologies/2025/kuliner-jakarta#>
        PREFIX schema1: <http://www.semanticweb.org/> 
        SELECT ?menuName (SAMPLE(?priceVal) as ?price) (SAMPLE(?halalVal) as ?isHalal) (SAMPLE(?descVal) as ?description) (SAMPLE(?calVal) as ?calories) (SAMPLE(?carbVal) as ?carbs) (SAMPLE(?fatVal) as ?fat) (SAMPLE(?sodVal) as ?sodium)
        WHERE {
            ?s a cul:CulinaryPlace ; cul:name ?rName .
            FILTER (CONTAINS(LCASE(STR(?rName)), LCASE("${firstWord}")))
            ?s cul:hasMenu ?menuItem .
            ?menuItem cul:name ?menuName .
            OPTIONAL { ?menuItem cul:price ?priceVal . }
            OPTIONAL { ?menuItem cul:isHalal ?halalVal . }
            OPTIONAL { ?menuItem schema1:description ?descVal . }
            OPTIONAL { ?menuItem cul:calories ?calVal . }
            OPTIONAL { ?menuItem cul:carbs ?carbVal . }
            OPTIONAL { ?menuItem cul:totalFat ?fatVal . }
            OPTIONAL { ?menuItem cul:sodium ?sodVal . }
        } GROUP BY ?menuName ORDER BY ASC(?menuName) LIMIT 10000
    `;

    const [metaResult, menuResult] = await Promise.all([
        fetchFromFuseki(metaQuery),
        fetchFromFuseki(menuQuery)
    ]);

    if (metaResult.length === 0) return { data: [], query: "Not found" };

    const meta = metaResult[0];
    const combinedData = menuResult.map(menuItem => ({
        ...menuItem,
        address: meta.address,
        phoneNumber: meta.phoneNumber,
        openingHours: meta.openingHours,
        rating: meta.rating,
        district: meta.district,
        isReservation: meta.isReservation,
        name: meta.name
    }));

    return { data: combinedData, query: "Fallback Search" };
};