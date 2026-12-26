const CONSTRAINT_LABELS = {
  'Climatisation obligatoire': {
    fr: 'Climatisation obligatoire', en: 'Air conditioning required', es: 'Aire acondicionado obligatorio',
    de: 'Klimaanlage erforderlich', it: 'Aria condizionata obbligatoria', pt: 'Ar condicionado obrigatório',
    ar: 'تكييف إجباري', nl: 'Airconditioning verplicht', ja: 'エアコン必須'
  },
  'Parking': {
    fr: 'Parking', en: 'Parking', es: 'Aparcamiento', de: 'Parkplatz', it: 'Parcheggio',
    pt: 'Estacionamento', ar: 'موقف سيارات', nl: 'Parkeren', ja: '駐車場'
  },
  'Petit déjeuner': {
    fr: 'Petit déjeuner', en: 'Breakfast', es: 'Desayuno', de: 'Frühstück', it: 'Colazione',
    pt: 'Pequeno-almoço', ar: 'إفطار', nl: 'Ontbijt', ja: '朝食付き'
  },
  'Serviettes fournies': {
    fr: 'Serviettes fournies', en: 'Towels provided', es: 'Toallas incluidas', de: 'Handtücher inklusive',
    it: 'Asciugamani inclusi', pt: 'Toalhas incluídas', ar: 'مناشف متوفرة', nl: 'Handdoeken inbegrepen', ja: 'タオル付き'
  },
  'Ménage quotidien': {
    fr: 'Ménage quotidien', en: 'Daily housekeeping', es: 'Limpieza diaria', de: 'Tägliche Reinigung',
    it: 'Pulizia giornaliera', pt: 'Limpeza diária', ar: 'تنظيف يومي', nl: 'Dagelijkse schoonmaak', ja: '毎日清掃'
  },
  'Animaux acceptés': {
    fr: 'Animaux acceptés', en: 'Pets allowed', es: 'Se admiten mascotas', de: 'Haustiere erlaubt',
    it: 'Animali ammessi', pt: 'Animais aceites', ar: 'يسمح بالحيوانات', nl: 'Huisdieren toegestaan', ja: 'ペット可'
  },
  'Borne de recharge électrique': {
    fr: 'Borne de recharge électrique', en: 'EV charging station', es: 'Punto de carga eléctrica',
    de: 'E-Auto-Ladestation', it: 'Ricarica auto elettrica', pt: 'Carregador elétrico',
    ar: 'شاحن سيارة كهربائية', nl: 'Laadpaal', ja: 'EV充電設備'
  },
  'Accès PMR': {
    fr: 'Accès PMR', en: 'Wheelchair accessible', es: 'Acceso PMR', de: 'Barrierefrei',
    it: 'Accesso disabili', pt: 'Acesso mobilidade reduzida', ar: 'مناسب لذوي الاحتياجات',
    nl: 'Rolstoeltoegankelijk', ja: 'バリアフリー'
  },
  'Cuisine équipée': {
    fr: 'Cuisine équipée', en: 'Equipped kitchen', es: 'Cocina equipada', de: 'Ausgestattete Küche',
    it: 'Cucina attrezzata', pt: 'Cozinha equipada', ar: 'مطبخ مجهز', nl: 'Ingerichte keuken', ja: 'キッチン付き'
  },
  'Navette aéroport': {
    fr: 'Navette aéroport', en: 'Airport shuttle', es: 'Traslado aeropuerto', de: 'Flughafentransfer',
    it: 'Navetta aeroportuale', pt: 'Transfer aeroporto', ar: 'خدمة توصيل المطار', nl: 'Luchthavenshuttle', ja: '空港送迎'
  }
};

export const EXTRA_UI = {
  fr: {
    filtersTitle: 'Filtres de recherche instantanés',
    searchPlaceLabel: 'Rechercher un lieu ou hôtel',
    searchPlacePlaceholder: 'Ex: Espagne, Paris, Soleil...',
    maxPriceNight: 'Prix max / nuit',
    minRating: 'Note minimale',
    allLabel: 'Tous',
    amenitiesLabel: 'Équipements :',
    liveEyebrow: 'Moteurs de Recherche Mondiaux en Direct',
    liveTitle: 'Comparez en 1 clic pour',
    livePreFilled: 'déjà pré-remplis',
    liveChangeCity: 'Changer de ville',
    liveReset: 'Réinitialiser',
    liveTopChoice: 'Top Choix',
    liveSeeDeals: 'Voir les offres en direct',
    cardFrom: 'À partir de',
    cardPerNight: '/ nuit',
    cardPerPerson: 'pers. / nuit',
    cardPros: 'Points forts',
    cardCons: 'À prendre en compte',
    cardTips: '5 Conseils pour cette destination',
    cardReviews: 'Avis & Notes',
    cardItinerary: 'Itinéraire IA (3 Jours)',
    cardBook: 'Réserver / Chambres',
    cardWeather3d: 'Météo 3j',
    cardBestSeason: 'Saison idéale : Mai - Octobre',
    cardScore: 'Score:'
  },
  en: {
    filtersTitle: 'Instant search filters',
    searchPlaceLabel: 'Search a place or hotel',
    searchPlacePlaceholder: 'Ex: Spain, Paris, Beach...',
    maxPriceNight: 'Max price / night',
    minRating: 'Minimum rating',
    allLabel: 'All',
    amenitiesLabel: 'Amenities:',
    liveEyebrow: 'Live Global Search Engines',
    liveTitle: 'Compare in 1 click for',
    livePreFilled: 'already pre-filled',
    liveChangeCity: 'Change city',
    liveReset: 'Reset',
    liveTopChoice: 'Top Choice',
    liveSeeDeals: 'See live deals',
    cardFrom: 'Starting from',
    cardPerNight: '/ night',
    cardPerPerson: 'person / night',
    cardPros: 'Highlights',
    cardCons: 'Keep in mind',
    cardTips: '5 Tips for this destination',
    cardReviews: 'Reviews & Ratings',
    cardItinerary: 'AI Itinerary (3 Days)',
    cardBook: 'Book / Rooms',
    cardWeather3d: '3-day weather',
    cardBestSeason: 'Best season: May - October',
    cardScore: 'Score:'
  },
  es: {
    filtersTitle: 'Filtros instantáneos', searchPlaceLabel: 'Buscar lugar u hotel', searchPlacePlaceholder: 'Ej: España, París...',
    maxPriceNight: 'Precio máx / noche', minRating: 'Nota mínima', allLabel: 'Todos', amenitiesLabel: 'Servicios:',
    liveEyebrow: 'Motores Globales en Vivo', liveTitle: 'Compara en 1 clic para', livePreFilled: 'ya pre-rellenados',
    liveChangeCity: 'Cambiar ciudad', liveReset: 'Restablecer', liveTopChoice: 'Top', liveSeeDeals: 'Ver ofertas en vivo',
    cardFrom: 'Desde', cardPerNight: '/ noche', cardPerPerson: 'pers. / noche', cardPros: 'Puntos fuertes',
    cardCons: 'A tener en cuenta', cardTips: '5 Consejos para este destino', cardReviews: 'Opiniones',
    cardItinerary: 'Itinerario IA (3 días)', cardBook: 'Reservar / Habitaciones', cardWeather3d: 'Clima 3d',
    cardBestSeason: 'Mejor temporada: Mayo - Octubre', cardScore: 'Puntuación:'
  },
  de: {
    filtersTitle: 'Sofort-Filter', searchPlaceLabel: 'Ort oder Hotel suchen', searchPlacePlaceholder: 'Z.B.: Spanien, Paris...',
    maxPriceNight: 'Max. Preis / Nacht', minRating: 'Mindestbewertung', allLabel: 'Alle', amenitiesLabel: 'Ausstattung:',
    liveEyebrow: 'Live-Suchmaschinen weltweit', liveTitle: 'Mit 1 Klick vergleichen für', livePreFilled: 'bereits vorausgefüllt',
    liveChangeCity: 'Stadt ändern', liveReset: 'Zurücksetzen', liveTopChoice: 'Top-Wahl', liveSeeDeals: 'Live-Angebote ansehen',
    cardFrom: 'Ab', cardPerNight: '/ Nacht', cardPerPerson: 'Pers. / Nacht', cardPros: 'Vorteile',
    cardCons: 'Bitte beachten', cardTips: '5 Tipps für dieses Ziel', cardReviews: 'Bewertungen',
    cardItinerary: 'KI-Reiseplan (3 Tage)', cardBook: 'Buchen / Zimmer', cardWeather3d: 'Wetter 3T',
    cardBestSeason: 'Beste Reisezeit: Mai - Oktober', cardScore: 'Score:'
  },
  it: {
    filtersTitle: 'Filtri istantanei', searchPlaceLabel: 'Cerca luogo o hotel', searchPlacePlaceholder: 'Es: Spagna, Parigi...',
    maxPriceNight: 'Prezzo max / notte', minRating: 'Voto minimo', allLabel: 'Tutti', amenitiesLabel: 'Servizi:',
    liveEyebrow: 'Motori Globali in Diretta', liveTitle: 'Confronta in 1 clic per', livePreFilled: 'già precompilati',
    liveChangeCity: 'Cambia città', liveReset: 'Azzera', liveTopChoice: 'Top', liveSeeDeals: 'Vedi offerte live',
    cardFrom: 'Da', cardPerNight: '/ notte', cardPerPerson: 'pers. / notte', cardPros: 'Punti forti',
    cardCons: 'Da sapere', cardTips: '5 Consigli per questa meta', cardReviews: 'Recensioni',
    cardItinerary: 'Itinerario IA (3 giorni)', cardBook: 'Prenota / Camere', cardWeather3d: 'Meteo 3g',
    cardBestSeason: 'Stagione ideale: Maggio - Ottobre', cardScore: 'Punteggio:'
  },
  pt: {
    filtersTitle: 'Filtros instantâneos', searchPlaceLabel: 'Pesquisar local ou hotel', searchPlacePlaceholder: 'Ex: Espanha, Paris...',
    maxPriceNight: 'Preço máx / noite', minRating: 'Nota mínima', allLabel: 'Todos', amenitiesLabel: 'Comodidades:',
    liveEyebrow: 'Motores Globais em Direto', liveTitle: 'Compare em 1 clique para', livePreFilled: 'já preenchidos',
    liveChangeCity: 'Mudar cidade', liveReset: 'Repor', liveTopChoice: 'Top', liveSeeDeals: 'Ver ofertas em direto',
    cardFrom: 'A partir de', cardPerNight: '/ noite', cardPerPerson: 'pessoa / noite', cardPros: 'Pontos fortes',
    cardCons: 'A considerar', cardTips: '5 Dicas para este destino', cardReviews: 'Avaliações',
    cardItinerary: 'Roteiro IA (3 dias)', cardBook: 'Reservar / Quartos', cardWeather3d: 'Tempo 3d',
    cardBestSeason: 'Melhor época: Maio - Outubro', cardScore: 'Pontuação:'
  },
  ar: {
    filtersTitle: 'فلاتر فورية', searchPlaceLabel: 'ابحث عن مكان أو فندق', searchPlacePlaceholder: 'مثال: إسبانيا، باريس...',
    maxPriceNight: 'أقصى سعر / ليلة', minRating: 'أقل تقييم', allLabel: 'الكل', amenitiesLabel: 'المرافق:',
    liveEyebrow: 'محركات بحث عالمية مباشرة', liveTitle: 'قارن بنقرة واحدة لـ', livePreFilled: 'معبأة مسبقًا',
    liveChangeCity: 'تغيير المدينة', liveReset: 'إعادة تعيين', liveTopChoice: 'أفضل خيار', liveSeeDeals: 'عرض العروض المباشرة',
    cardFrom: 'ابتداءً من', cardPerNight: '/ ليلة', cardPerPerson: 'شخص / ليلة', cardPros: 'المميزات',
    cardCons: 'يجب مراعاته', cardTips: '5 نصائح لهذه الوجهة', cardReviews: 'التقييمات',
    cardItinerary: 'خطة رحلة ذكية (3 أيام)', cardBook: 'احجز / الغرف', cardWeather3d: 'طقس 3 أيام',
    cardBestSeason: 'أفضل موسم: مايو - أكتوبر', cardScore: 'التقييم:'
  },
  nl: {
    filtersTitle: 'Directe filters', searchPlaceLabel: 'Zoek plaats of hotel', searchPlacePlaceholder: 'Bijv.: Spanje, Parijs...',
    maxPriceNight: 'Max. prijs / nacht', minRating: 'Min. score', allLabel: 'Alle', amenitiesLabel: 'Voorzieningen:',
    liveEyebrow: 'Live wereldwijde zoekmachines', liveTitle: 'Vergelijk in 1 klik voor', livePreFilled: 'al vooraf ingevuld',
    liveChangeCity: 'Stad wijzigen', liveReset: 'Resetten', liveTopChoice: 'Topkeuze', liveSeeDeals: 'Bekijk live deals',
    cardFrom: 'Vanaf', cardPerNight: '/ nacht', cardPerPerson: 'pers. / nacht', cardPros: 'Pluspunten',
    cardCons: 'Goed om te weten', cardTips: '5 Tips voor deze bestemming', cardReviews: 'Beoordelingen',
    cardItinerary: 'AI-reisplan (3 dagen)', cardBook: 'Boeken / Kamers', cardWeather3d: 'Weer 3d',
    cardBestSeason: 'Beste seizoen: mei - oktober', cardScore: 'Score:'
  },
  ja: {
    filtersTitle: 'リアルタイム絞り込み', searchPlaceLabel: '場所・ホテルを検索', searchPlacePlaceholder: '例：スペイン、パリ...',
    maxPriceNight: '1泊の上限', minRating: '最低評価', allLabel: 'すべて', amenitiesLabel: '設備：',
    liveEyebrow: '世界の検索エンジンで比較', liveTitle: 'ワンクリックで比較：', livePreFilled: '自動入力済み',
    liveChangeCity: '都市を変更', liveReset: 'リセット', liveTopChoice: 'おすすめ', liveSeeDeals: '最新価格を見る',
    cardFrom: '最安', cardPerNight: '/ 泊', cardPerPerson: '人 / 泊', cardPros: 'おすすめポイント',
    cardCons: '注意点', cardTips: 'この目的地の5つのヒント', cardReviews: '口コミ・評価',
    cardItinerary: 'AI日程表 (3日間)', cardBook: '予約 / 客室', cardWeather3d: '3日間の天気',
    cardBestSeason: 'ベストシーズン：5月〜10月', cardScore: 'スコア:'
  }
};

export const tConstraint = (key, lang = 'fr') => {
  return CONSTRAINT_LABELS[key]?.[lang] || CONSTRAINT_LABELS[key]?.en || key;
};

export const tExtra = (key, lang = 'fr') => {
  return EXTRA_UI[lang]?.[key] || EXTRA_UI.en?.[key] || EXTRA_UI.fr?.[key] || key;
};
