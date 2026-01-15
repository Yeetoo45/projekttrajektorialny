// 100 largest European cities with BBBike OSM data mappings
// Format: { name, country, population, lat, lon, bbbikeName }
// bbbikeName is used to construct download URL: https://download.bbbike.org/osm/bbbike/{bbbikeName}/{bbbikeName}.osm.pbf

export const EUROPEAN_CITIES = [
    // Top 20 by population
    { name: "Istanbul", country: "Turkey", population: 15701602, lat: 41.0082, lon: 28.9784, bbbikeName: "Istanbul" },
    { name: "Moscow", country: "Russia", population: 13274285, lat: 55.7558, lon: 37.6173, bbbikeName: "Moscow" },
    { name: "London", country: "UK", population: 9840740, lat: 51.5074, lon: -0.1278, bbbikeName: "London" },
    { name: "Saint Petersburg", country: "Russia", population: 5646000, lat: 59.9343, lon: 30.3351, bbbikeName: "SaintPetersburg" },
    { name: "Berlin", country: "Germany", population: 3685265, lat: 52.52, lon: 13.405, bbbikeName: "Berlin" },
    { name: "Madrid", country: "Spain", population: 3506730, lat: 40.4168, lon: -3.7038, bbbikeName: "Madrid" },
    { name: "Kyiv", country: "Ukraine", population: 2952301, lat: 50.4501, lon: 30.5234, bbbikeName: "Kiew" },
    { name: "Rome", country: "Italy", population: 2751747, lat: 41.9028, lon: 12.4964, bbbikeName: null, geofabrikUrl: "https://download.geofabrik.de/europe/italy/centro-latest.osm.pbf" },
    { name: "Paris", country: "France", population: 2102650, lat: 48.8566, lon: 2.3522, bbbikeName: "Paris" },
    { name: "Vienna", country: "Austria", population: 2031870, lat: 48.2082, lon: 16.3738, bbbikeName: "Wien" },
    { name: "Minsk", country: "Belarus", population: 1996730, lat: 53.9006, lon: 27.559, bbbikeName: "Minsk" },
    { name: "Warsaw", country: "Poland", population: 1863845, lat: 52.2297, lon: 21.0122, bbbikeName: "Warsaw" },
    { name: "Hamburg", country: "Germany", population: 1862565, lat: 53.5511, lon: 9.9937, bbbikeName: "Hamburg" },
    { name: "Bucharest", country: "Romania", population: 1709458, lat: 44.4268, lon: 26.1025, bbbikeName: "Bucharest" },
    { name: "Barcelona", country: "Spain", population: 1731649, lat: 41.3851, lon: 2.1734, bbbikeName: "Barcelona" },
    { name: "Budapest", country: "Hungary", population: 1685209, lat: 47.4979, lon: 19.0402, bbbikeName: "Budapest" },
    { name: "Belgrade", country: "Serbia", population: 1682720, lat: 44.7866, lon: 20.4489, bbbikeName: "Beograd" },
    { name: "Munich", country: "Germany", population: 1510000, lat: 48.1351, lon: 11.582, bbbikeName: "Muenchen" },
    { name: "Kharkiv", country: "Ukraine", population: 1421125, lat: 49.9935, lon: 36.2304, bbbikeName: "Kharkiv" },
    // Note: Milan/Milano not available on BBBike

    // 21-40
    { name: "Prague", country: "Czechia", population: 1366000, lat: 50.0755, lon: 14.4378, bbbikeName: "Prag" },
    { name: "Sofia", country: "Bulgaria", population: 1288000, lat: 42.6977, lon: 23.3219, bbbikeName: "Sofia" },
    { name: "Brussels", country: "Belgium", population: 1200000, lat: 50.8503, lon: 4.3517, bbbikeName: "Bruessel" },
    { name: "Cologne", country: "Germany", population: 1086000, lat: 50.9375, lon: 6.9603, bbbikeName: "Koeln" },
    // Note: Naples/Napoli not available on BBBike
    { name: "Stockholm", country: "Sweden", population: 985000, lat: 59.3293, lon: 18.0686, bbbikeName: "Stockholm" },
    { name: "Amsterdam", country: "Netherlands", population: 873000, lat: 52.3676, lon: 4.9041, bbbikeName: "Amsterdam" },
    { name: "Marseille", country: "France", population: 870000, lat: 43.2965, lon: 5.3698, bbbikeName: "Marseille" },
    { name: "Turin", country: "Italy", population: 847000, lat: 45.0703, lon: 7.6869, bbbikeName: "Turin" },
    { name: "Leeds", country: "UK", population: 812000, lat: 53.8008, lon: -1.5491, bbbikeName: "Leeds" },
    { name: "Valencia", country: "Spain", population: 807000, lat: 39.4699, lon: -0.3763, bbbikeName: "Valencia" },
    { name: "Kraków", country: "Poland", population: 804000, lat: 50.0647, lon: 19.945, bbbikeName: "Cracow" },
    { name: "Frankfurt", country: "Germany", population: 792000, lat: 50.1109, lon: 8.6821, bbbikeName: "Frankfurt" },
    { name: "Zagreb", country: "Croatia", population: 769000, lat: 45.815, lon: 15.9819, bbbikeName: "Zagreb" },
    { name: "Oslo", country: "Norway", population: 717000, lat: 59.9139, lon: 10.7522, bbbikeName: "Oslo" },
    { name: "Seville", country: "Spain", population: 684000, lat: 37.3891, lon: -5.9845, bbbikeName: "Sevilla" },
    { name: "Wrocław", country: "Poland", population: 673000, lat: 51.1079, lon: 17.0385, bbbikeName: "Wroclaw" },
    { name: "Łódź", country: "Poland", population: 670000, lat: 51.7592, lon: 19.4558, bbbikeName: "Lodz" },
    { name: "Rotterdam", country: "Netherlands", population: 664000, lat: 51.9225, lon: 4.4792, bbbikeName: "Rotterdam" },
    { name: "Chisinau", country: "Moldova", population: 646000, lat: 47.0105, lon: 28.8638, bbbikeName: "Chisinau" },

    // 41-60
    { name: "Copenhagen", country: "Denmark", population: 644000, lat: 55.6761, lon: 12.5683, bbbikeName: "Copenhagen" },
    // Note: Athens/Athen not available on BBBike
    { name: "Glasgow", country: "UK", population: 635000, lat: 55.8642, lon: -4.2518, bbbikeName: "Glasgow" },
    { name: "Stuttgart", country: "Germany", population: 633000, lat: 48.7758, lon: 9.1829, bbbikeName: "Stuttgart" },
    { name: "Düsseldorf", country: "Germany", population: 629000, lat: 51.2277, lon: 6.7735, bbbikeName: "Duesseldorf" },
    { name: "Leipzig", country: "Germany", population: 616000, lat: 51.3397, lon: 12.3731, bbbikeName: "Leipzig" },
    { name: "Riga", country: "Latvia", population: 606000, lat: 56.9496, lon: 24.1052, bbbikeName: "Riga" },
    { name: "Gothenburg", country: "Sweden", population: 593000, lat: 57.7089, lon: 11.9746, bbbikeName: "Goeteborg" },
    { name: "Dortmund", country: "Germany", population: 593000, lat: 51.5136, lon: 7.4653, bbbikeName: "Dortmund" },
    { name: "Dublin", country: "Ireland", population: 592000, lat: 53.3498, lon: -6.2603, bbbikeName: "Dublin" },
    { name: "Malaga", country: "Spain", population: 587000, lat: 36.7213, lon: -4.4214, bbbikeName: "Malaga" },
    { name: "Essen", country: "Germany", population: 586000, lat: 51.4556, lon: 7.0116, bbbikeName: "Essen" },
    { name: "Vilnius", country: "Lithuania", population: 581000, lat: 54.6872, lon: 25.2797, bbbikeName: "Vilnius" },
    { name: "Bremen", country: "Germany", population: 577000, lat: 53.0793, lon: 8.8017, bbbikeName: "Bremen" },
    { name: "The Hague", country: "Netherlands", population: 563000, lat: 52.0705, lon: 4.3007, bbbikeName: "DenHaag" },
    { name: "Dresden", country: "Germany", population: 561000, lat: 51.0504, lon: 13.7373, bbbikeName: "Dresden" },
    // Note: Genoa/Genova not available on BBBike
    { name: "Edinburgh", country: "UK", population: 553000, lat: 55.9533, lon: -3.1883, bbbikeName: "Edinburgh" },
    { name: "Lisbon", country: "Portugal", population: 545000, lat: 38.7223, lon: -9.1393, bbbikeName: "Lisbon" },
    { name: "Hannover", country: "Germany", population: 541000, lat: 52.3759, lon: 9.732, bbbikeName: "Hannover" },

    // 61-80
    { name: "Poznań", country: "Poland", population: 539000, lat: 52.4064, lon: 16.9252, bbbikeName: "Poznan" },
    { name: "Antwerp", country: "Belgium", population: 536000, lat: 51.2194, lon: 4.4025, bbbikeName: "Antwerpen" },
    { name: "Lyon", country: "France", population: 522000, lat: 45.764, lon: 4.8357, bbbikeName: "Lyon" },
    { name: "Tirana", country: "Albania", population: 520000, lat: 41.3275, lon: 19.8187, bbbikeName: "Tirana" },
    { name: "Nuremberg", country: "Germany", population: 523000, lat: 49.4521, lon: 11.0767, bbbikeName: "Nuernberg" },
    { name: "Toulouse", country: "France", population: 498000, lat: 43.6047, lon: 1.4442, bbbikeName: "Toulouse" },
    { name: "Gdańsk", country: "Poland", population: 486000, lat: 54.352, lon: 18.6466, bbbikeName: "Gdansk" },
    { name: "Bristol", country: "UK", population: 479000, lat: 51.4545, lon: -2.5879, bbbikeName: "Bristol" },
    { name: "Bratislava", country: "Slovakia", population: 475000, lat: 48.1486, lon: 17.1077, bbbikeName: "Bratislava" },
    { name: "Zürich", country: "Switzerland", population: 447000, lat: 47.3769, lon: 8.5417, bbbikeName: "Zuerich" },
    { name: "Nice", country: "France", population: 342000, lat: 43.7102, lon: 7.262, bbbikeName: "Nice" },
    { name: "Duisburg", country: "Germany", population: 499000, lat: 51.4344, lon: 6.7623, bbbikeName: "Duisburg" },
    { name: "Tallinn", country: "Estonia", population: 454000, lat: 59.437, lon: 24.7536, bbbikeName: "Tallinn" },
    { name: "Málaga", country: "Spain", population: 587000, lat: 36.7213, lon: -4.4214, bbbikeName: "Malaga" },
    // Note: Palermo not available on BBBike
    // Note: Bologna not available on BBBike
    // Note: Florence/Firenze not available on BBBike
    { name: "Bochum", country: "Germany", population: 366000, lat: 51.4818, lon: 7.2162, bbbikeName: "Bochum" },
    { name: "Wuppertal", country: "Germany", population: 355000, lat: 51.2562, lon: 7.1508, bbbikeName: "Wuppertal" },
    { name: "Bilbao", country: "Spain", population: 346000, lat: 43.263, lon: -2.935, bbbikeName: "Bilbao" },

    // 81-100
    { name: "Helsinki", country: "Finland", population: 675000, lat: 60.1699, lon: 24.9384, bbbikeName: "Helsinki" },
    { name: "Bielefeld", country: "Germany", population: 336000, lat: 52.0302, lon: 8.5325, bbbikeName: "Bielefeld" },
    { name: "Bonn", country: "Germany", population: 330000, lat: 50.7374, lon: 7.0982, bbbikeName: "Bonn" },
    { name: "Münster", country: "Germany", population: 316000, lat: 51.9607, lon: 7.6261, bbbikeName: "Muenster" },
    { name: "Mannheim", country: "Germany", population: 311000, lat: 49.4875, lon: 8.466, bbbikeName: "Mannheim" },
    { name: "Karlsruhe", country: "Germany", population: 309000, lat: 49.0069, lon: 8.4037, bbbikeName: "Karlsruhe" },
    { name: "Augsburg", country: "Germany", population: 298000, lat: 48.3705, lon: 10.8978, bbbikeName: "Augsburg" },
    { name: "Szczecin", country: "Poland", population: 398000, lat: 53.4285, lon: 14.5528, bbbikeName: "Szczecin" },
    { name: "Bydgoszcz", country: "Poland", population: 343000, lat: 53.1235, lon: 18.0084, bbbikeName: "Bydgoszcz" },
    { name: "Lublin", country: "Poland", population: 339000, lat: 51.2465, lon: 22.5684, bbbikeName: "Lublin" },
    { name: "Wiesbaden", country: "Germany", population: 282000, lat: 50.0826, lon: 8.2403, bbbikeName: "Wiesbaden" },
    { name: "Aachen", country: "Germany", population: 249000, lat: 50.7753, lon: 6.0839, bbbikeName: "Aachen" },
    { name: "Braunschweig", country: "Germany", population: 249000, lat: 52.2689, lon: 10.5268, bbbikeName: "Braunschweig" },
    { name: "Kiel", country: "Germany", population: 247000, lat: 54.3233, lon: 10.1228, bbbikeName: "Kiel" },
    { name: "Chemnitz", country: "Germany", population: 246000, lat: 50.8278, lon: 12.9214, bbbikeName: "Chemnitz" },
    { name: "Halle", country: "Germany", population: 239000, lat: 51.4969, lon: 11.9688, bbbikeName: "Halle" },
    { name: "Magdeburg", country: "Germany", population: 236000, lat: 52.1205, lon: 11.6276, bbbikeName: "Magdeburg" },
    { name: "Freiburg", country: "Germany", population: 231000, lat: 47.999, lon: 7.8421, bbbikeName: "Freiburg" },
    { name: "Katowice", country: "Poland", population: 291000, lat: 50.2649, lon: 19.0238, bbbikeName: "Katowice" },
    { name: "Ljubljana", country: "Slovenia", population: 295000, lat: 46.0569, lon: 14.5058, bbbikeName: "Ljubljana" },
];

// Helper to get download URL (supports both BBBike and Geofabrik)
export const getDownloadUrl = (city) => {
    if (city.geofabrikUrl) {
        return city.geofabrikUrl;
    }
    return `https://download.bbbike.org/osm/bbbike/${city.bbbikeName}/${city.bbbikeName}.osm.pbf`;
};

// Helper to get OSM filename
export const getOsmFilename = (city) => {
    if (city.geofabrikUrl) {
        // Extract filename from Geofabrik URL (e.g., lazio-latest.osm.pbf)
        const urlParts = city.geofabrikUrl.split('/');
        return urlParts[urlParts.length - 1];
    }
    return `${city.bbbikeName.toLowerCase()}.osm.pbf`;
};

// Legacy helper (kept for compatibility)
export const getBBBikeUrl = (city) =>
    `https://download.bbbike.org/osm/bbbike/${city.bbbikeName}/${city.bbbikeName}.osm.pbf`;

export default EUROPEAN_CITIES;

