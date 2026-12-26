import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  BellRing, ArrowRight, ArrowLeft, Globe, Compass,
  Share2, Download, Sun, Moon, HeartPulse
} from 'lucide-react';
import { calculateScores } from './utils/scoring';
import { signInWithGoogle, logOut } from './googleAuth';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import mockHotels from './data/hotels.json';
import { t, LANGUAGES } from './i18n';
import HotelCard from './components/HotelCard';
import FilterBar from './components/FilterBar';
import { Intro } from './components/steps/Intro';
import { StepChat } from './components/steps/StepChat';
import { Step1, Step2, Step3, Step4, Step5, Step6, Step7 } from './components/steps/FormSteps';
import { toast } from 'sonner';
import { generateHotelsForDestination, getEffectiveDestinationName } from './utils/hotelEngine';

const LiveSearchBlock = lazy(() => import('./components/LiveSearchBlock'));
const LegalModal = lazy(() => import('./components/LegalModal'));
const NotificationSettings = lazy(() => import('./components/NotificationSettings'));

// Fix for missing default markers in React-Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const TOTAL_STEPS = 7;

const CURRENCIES = [
  { code: 'EUR', symbol: '€', label: 'EUR — Euro' },
  { code: 'USD', symbol: '$', label: 'USD — Dollar US' },
  { code: 'GBP', symbol: '£', label: 'GBP — Livre sterling' },
  { code: 'CHF', symbol: 'CHF', label: 'CHF — Franc suisse' },
  { code: 'CAD', symbol: 'CA$', label: 'CAD — Dollar canadien' },
  { code: 'AUD', symbol: 'A$', label: 'AUD — Dollar australien' },
  { code: 'JPY', symbol: '¥', label: 'JPY — Yen japonais' },
  { code: 'CNY', symbol: '¥', label: 'CNY — Yuan chinois' },
  { code: 'KRW', symbol: '₩', label: 'KRW — Won sud-coréen' },
  { code: 'MAD', symbol: 'DH', label: 'MAD — Dirham marocain', fallbackRate: 10.8 },
  { code: 'TND', symbol: 'DT', label: 'TND — Dinar tunisien', fallbackRate: 3.35 },
  { code: 'AED', symbol: 'AED', label: 'AED — Dirham émirati', fallbackRate: 4.0 },
  { code: 'TRY', symbol: '₺', label: 'TRY — Livre turque' },
  { code: 'PLN', symbol: 'zł', label: 'PLN — Zloty polonais' },
  { code: 'SEK', symbol: 'kr', label: 'SEK — Couronne suédoise' },
  { code: 'NOK', symbol: 'kr', label: 'NOK — Couronne norvégienne' },
  { code: 'DKK', symbol: 'kr', label: 'DKK — Couronne danoise' },
  { code: 'BRL', symbol: 'R$', label: 'BRL — Réal brésilien' },
  { code: 'MXN', symbol: 'MX$', label: 'MXN — Peso mexicain' },
  { code: 'THB', symbol: '฿', label: 'THB — Baht thaïlandais' },
  { code: 'INR', symbol: '₹', label: 'INR — Roupie indienne' },
  { code: 'ZAR', symbol: 'R', label: 'ZAR — Rand sud-africain' }
];

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartstay-user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [recentSearches, setRecentSearches] = useState(() => {
    try {
      const saved = localStorage.getItem('smartstay-recent-searches');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [step, setStep] = useState(-1); 
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [sortBy, setSortBy] = useState('score');
  const [lang, setLang] = useState(() => localStorage.getItem('smartstay-lang') || 'fr');
  const [darkMode, setDarkMode] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showNotificationSettings, setShowNotificationSettings] = useState(false);
  const [legalType, setLegalType] = useState(null);
  const [filters, setFilters] = useState({
    searchQuery: '',
    maxPrice: 300,
    minRating: 0,
    amenities: []
  });

  const isPrivacyPage = window.location.search.includes('privacy=true') || window.location.pathname === '/privacy';

  useEffect(() => {
    if (darkMode) {
      document.body.classList.add('dark');
    } else {
      document.body.classList.remove('dark');
    }
  }, [darkMode]);

  const handleLogin = async () => {
    try {
      const result = await signInWithGoogle();
      const nextUser = {
        name: result.user.displayName || result.user.email || 'Utilisateur',
        email: result.user.email || null,
        photoURL: result.user.photoURL || null
      };
      setUser(nextUser);
      localStorage.setItem('smartstay-user', JSON.stringify(nextUser));
      setShowLogin(false);
    } catch (error) {
      toast.error(error.code === 'auth/not-configured'
        ? 'La connexion Google n’est pas configurée pour cette application.'
        : error.message || 'La connexion Google a échoué. Vérifie les origines autorisées dans Google Cloud puis réessaie.');
    }
  };

  const handleLogout = async () => {
    await logOut();
    setUser(null);
    localStorage.removeItem('smartstay-user');
  };

  const [data, setData] = useState({
    departure: 'Rennes',
    departureCustom: '',
    destinationType: 'world',
    worldDestination: 'Bali, Indonésie',
    worldDestinationCountry: 'Indonésie',
    distanceMax: 500,
    destinationCountry: 'France',
    destinationRegion: 'Bretagne',
    destinationFreeText: '',
    dateStart: '2026-08-10',
    dateEnd: '2026-08-15',
    flexible: false,
    budgetFlexible: false,
    adults: 2,
    children: 1,
    childAge: 7,
    sameRoom: true,
    budget: 1000,
    stayType: ['hotel'],
    priorities: { pool: 5, beach: 4, clean: 5, kids: 3, quiet: 4, luxury: 2 },
    constraints: ['Climatisation obligatoire']
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = localStorage.getItem('smartstay-favorites');
    return saved ? JSON.parse(saved) : [];
  });
  useEffect(() => {
    localStorage.setItem('smartstay-favorites', JSON.stringify(favorites));
  }, [favorites]);
  const toggleFavorite = (id) => setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  const [currency, setCurrency] = useState(() => localStorage.getItem('smartstay-currency') || 'EUR');
  const [exchangeRate, setExchangeRate] = useState(1);
  useEffect(() => {
    localStorage.setItem('smartstay-currency', currency);
    if (currency === 'EUR') { setExchangeRate(1); return; }
    const meta = CURRENCIES.find(c => c.code === currency);
    if (meta?.fallbackRate) {
      setExchangeRate(meta.fallbackRate);
    }
    fetch(`https://api.frankfurter.app/latest?from=EUR&to=${currency}`)
      .then(res => res.json())
      .then(d => {
        if (d?.rates?.[currency]) setExchangeRate(d.rates[currency]);
        else if (!meta?.fallbackRate) setExchangeRate(1);
      })
      .catch(() => {
        if (!meta?.fallbackRate) setExchangeRate(1);
      });
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('smartstay-lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const formatPrice = (priceInEur) => {
    const p = Math.round(priceInEur * exchangeRate);
    const meta = CURRENCIES.find(c => c.code === currency);
    if (!meta || currency === 'EUR') return `${p}€`;
    if (['USD', 'GBP', 'CAD', 'AUD', 'JPY', 'CNY', 'KRW', 'BRL', 'MXN', 'INR', 'THB', 'TRY', 'ZAR'].includes(currency)) {
      return `${meta.symbol}${p}`;
    }
    return `${p} ${meta.symbol}`;
  };

  const nextStep = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
    else submit();
  };
  const prevStep = () => {
    if (step > 0) setStep(step - 1);
  };

  const submit = async () => {
    setLoading(true);
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 800));
      const destinationHotels = generateHotelsForDestination(data, mockHotels);
      const scored = calculateScores(data, destinationHotels);
      const label = getEffectiveDestinationName(data);
      const entry = {
        id: `${Date.now()}`,
        label,
        dateStart: data.dateStart,
        dateEnd: data.dateEnd,
        adults: data.adults,
        children: data.children,
        budget: data.budget,
        data: { ...data }
      };
      const updated = [entry, ...recentSearches.filter(s => s.label !== label)].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem('smartstay-recent-searches', JSON.stringify(updated));
      setResults(scored);
    } catch (err) {
      console.error(err);
      toast.error("Erreur lors de la recherche des hébergements.");
    } finally {
      setLoading(false);
    }
  };

  const updateData = (key, value) => {
    setData(prev => ({ ...prev, [key]: value }));
  };

  if (isPrivacyPage) {
    return (
      <div style={{padding: '2rem', maxWidth: '800px', margin: '0 auto', color: 'var(--text-main)'}}>
        <h1 style={{color: 'var(--primary)', marginBottom: '1.5rem'}}>Politique de Confidentialité</h1>
        <p><strong>Dernière mise à jour : Décembre 2026</strong></p>
        <p><strong>1. Stockage local :</strong> Vos favoris, préférences, rappels, recherches récentes et profil de session éventuel sont conservés uniquement en local sur votre appareil (<code>localStorage</code>).</p>
        <p><strong>2. Connexion Google :</strong> Si vous vous connectez avec Google, seuls votre nom, votre e-mail et votre photo sont utilisés pour personnaliser l'interface.</p>
        <p><strong>3. Géolocalisation & météo :</strong> Vos coordonnées servent uniquement au calcul des distances et à l'affichage de la météo locale (Open-Meteo).</p>
        <p><strong>4. Notifications locales :</strong> Sur Android, les rappels (quotidien, départ, alerte prix) sont programmés localement et désactivables à tout moment.</p>
        <p><strong>5. Assistant IA :</strong> Les messages envoyés au chat peuvent être traités par Google Gemini uniquement pour préparer votre recherche de voyage.</p>
        <div style={{marginTop: '2rem'}}><a href="/" style={{color: 'var(--primary)', textDecoration: 'none', fontWeight: 'bold'}}>← Retour à l'accueil</a></div>
      </div>
    );
  }

  // --- Loading & Results ---

  if (loading) {
    return (
      <div className="app-container">
        <div className="card loading-screen fade-in">
          <Compass className="magic-icon" />
          <h2 style={{marginBottom: '1rem'}}>Analyse de 1000+ séjours en cours...</h2>
          <p>Recherche du meilleur compromis Famille / Prix / Localisation</p>
        </div>
      </div>
    );
  }

  if (results !== null) {
    if (results.length === 0) {
      return (
        <div className="app-container">
          <div className="card fade-in" style={{textAlign: 'center'}}>
            <h2>Oups ! Aucun séjour ne correspond...</h2>
            <p style={{margin: '1rem 0'}}>Vos contraintes sont peut-être trop strictes ou le budget trop bas.</p>
            <button className="btn" onClick={() => {setResults(null); setStep(1);}}>
              Modifier mes critères
            </button>
          </div>
        </div>
      );
    }

    let filteredResults = results.filter(item => {
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchLoc = item.location.toLowerCase().includes(q);
        if (!matchName && !matchLoc) return false;
      }
      if (item.basePricePerNight > filters.maxPrice) return false;
      if (filters.minRating > 0 && item.rating < filters.minRating) return false;
      if (filters.amenities.length > 0) {
        const itemConstraints = item.constraints || [];
        const hasAll = filters.amenities.every(a => itemConstraints.includes(a));
        if (!hasAll) return false;
      }
      return true;
    });

    let sortedResults = [...filteredResults];
    if (sortBy === 'price') {
      sortedResults.sort((a, b) => a.totalPrice - b.totalPrice);
    } else if (sortBy === 'distance') {
      sortedResults.sort((a, b) => a.distanceKm - b.distanceKm);
    }
    const topResults = sortedResults;

    return (
      <div className="app-container" style={{maxWidth: '900px'}}>
        {/* Navigation / Retour Home */}
        <div 
          className="fade-in" 
          style={{display: 'inline-flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', cursor: 'pointer', padding: '0.5rem 1rem', background: 'var(--card-bg)', borderRadius: '50px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', border: '1px solid var(--border)'}} 
          onClick={() => { setResults(null); setStep(-1); }}
        >
          <Compass size={20} style={{color: 'var(--primary)'}} />
          <strong style={{color: 'var(--primary)', fontSize: '1rem'}}>{t('appTitle', lang)}</strong>
          <span style={{color: 'var(--text-muted)', fontSize: '0.85rem'}}>— {t('resultsHome', lang)}</span>
        </div>

        {/* Real-time Filter Bar */}
        <div style={{ marginTop: '1.5rem', width: '100%' }}>
          <FilterBar filters={filters} setFilters={setFilters} lang={lang} />
        </div>

        {/* Live Search Engines (Google Hotels, Booking, Airbnb, Kayak...) */}
        <Suspense fallback={null}>
          <LiveSearchBlock userData={data} lang={lang} />
        </Suspense>

        {/* Interactive Map */}
        <div className="card fade-in" style={{marginTop: '1.5rem', padding: '0', overflow: 'hidden', height: '400px', borderRadius: '12px'}}>
          <MapContainer 
            key={`map-${topResults[0]?.country || 'dest'}-${topResults[0]?.lat || '0'}`} 
            center={[topResults[0]?.lat || 46.0, topResults[0]?.lng || 2.0]} 
            zoom={topResults[0]?.lat ? 10 : 4} 
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              url={`https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${encodeURIComponent(import.meta.env.VITE_CARTO_BASEMAP_KEY || '')}`}
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            />
            {topResults.map((res) => (
              res.lat && res.lng && (
                <Marker key={res.id} position={[res.lat, res.lng]}>
                  <Popup>
                    <div style={{textAlign: 'center'}}>
                      <img src={res.images && res.images.length > 0 ? res.images[0] : res.image} alt={res.name} style={{width: '100%', height: '80px', objectFit: 'cover', borderRadius: '4px', marginBottom: '0.5rem'}} />
                      <strong style={{display: 'block', fontSize: '1rem', marginBottom: '0.2rem'}}>{res.name}</strong>
                      <span style={{color: 'var(--primary)', fontWeight: 'bold'}}>{res.basePricePerNight}€ / nuit</span><br/>
                      <button 
                        onClick={() => document.getElementById(`hotel-${res.id}`)?.scrollIntoView({behavior: 'smooth'})} 
                        style={{background: 'var(--primary)', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '8px', marginTop: '0.5rem', cursor: 'pointer', width: '100%', fontWeight: 'bold'}}
                      >
                        Voir les détails
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </div>

        <div style={{marginTop: '2rem', textAlign: 'center'}}>
          <h1 style={{color: 'var(--primary)', marginBottom: '0.5rem'}}>
            {t('resultsTitle', lang)} {topResults.length} {t('resultsAt', lang)} {getEffectiveDestinationName(data)}
          </h1>
          <p>{t('resultsSubtitle', lang)}</p>
          
          <div style={{display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '1rem', flexWrap: 'wrap'}}>
            <button className={`btn-secondary ${sortBy === 'score' ? 'active' : ''}`} onClick={() => setSortBy('score')} style={sortBy === 'score' ? {background: 'var(--primary)', color: 'white'} : {}}>{t('sortBest', lang)}</button>
            <button className={`btn-secondary ${sortBy === 'price' ? 'active' : ''}`} onClick={() => setSortBy('price')} style={sortBy === 'price' ? {background: 'var(--primary)', color: 'white'} : {}}>{t('sortPrice', lang)}</button>
            <button className={`btn-secondary ${sortBy === 'distance' ? 'active' : ''}`} onClick={() => setSortBy('distance')} style={sortBy === 'distance' ? {background: 'var(--primary)', color: 'white'} : {}}>{t('sortDistance', lang)}</button>
          </div>
        </div>
        
        {topResults.map((res, index) => (
          <HotelCard 
            key={res.id} 
            res={res} 
            index={index} 
            isFavorite={favorites.includes(res.id)} 
            toggleFavorite={toggleFavorite} 
            formatPrice={formatPrice}
            t={t}
            lang={lang}
          />
        ))}

        <div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '1rem', marginBottom: '3rem'}} className="no-print">
          <button className="btn-secondary" style={{padding: '0.75rem 1.5rem'}} onClick={() => {setResults(null); setStep(1);}}>
            {t('newSearchBtn', lang)}
          </button>
          <button className="btn-secondary" style={{padding: '0.75rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}} onClick={() => window.print()}>
            <Download size={18} /> {t('pdfBtn', lang)}
          </button>
          <button className="btn" style={{padding: '0.75rem 1.5rem'}} onClick={() => {
            if (navigator.share) {
              navigator.share({ title: 'Mon voyage SmartStay', url: window.location.href })
                .catch(() => {});
            } else {
              toast.error('Partage non supporté');
            }
          }}>
            <Share2 size={18} /> {t('shareBtn', lang)}
          </button>
        </div>
      </div>
    );
  }

  // --- Main Render ---

  const steps = [
    null,
    <Step1 key="s1" data={data} updateData={updateData} lang={lang} />,
    <Step2 key="s2" data={data} updateData={updateData} lang={lang} />,
    <Step3 key="s3" data={data} setData={setData} updateData={updateData} lang={lang} />,
    <Step4 key="s4" data={data} updateData={updateData} lang={lang} />,
    <Step5 key="s5" data={data} updateData={updateData} lang={lang} />,
    <Step6 key="s6" data={data} updateData={updateData} lang={lang} />,
    <Step7 key="s7" data={data} updateData={updateData} lang={lang} />
  ];

  return (
    <div className="app-container">
      <div className="app-header no-print">
        <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem', fontWeight: 700, fontSize: '1.25rem'}}>
          <Compass size={24}/> {t('appTitle', lang)}
        </div>
        
        <div className="app-header-actions">
          <div style={{display: 'flex', gap: '0.5rem', color: 'white'}}>
            <button aria-label="Rappels et notifications" title="Rappels et notifications" onClick={() => setShowNotificationSettings(true)} style={{background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '0.5rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
              <BellRing size={19}/>
            </button>
            <select
              aria-label="Choisir la devise"
              title="Choisir la devise"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                color: 'white',
                padding: '0.5rem 0.65rem',
                borderRadius: '12px',
                cursor: 'pointer',
                fontWeight: 'bold',
                fontFamily: 'inherit',
                fontSize: '0.9rem'
              }}
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} style={{ color: '#0f172a', background: '#ffffff' }}>
                  {c.label}
                </option>
              ))}
            </select>
            <div style={{display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.2)', borderRadius: '12px', paddingLeft: '0.55rem'}}>
              <Globe size={16} color="white" style={{ flexShrink: 0 }} />
              <select
                aria-label="Choisir la langue"
                title="Choisir la langue"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'white',
                  padding: '0.5rem 0.55rem 0.5rem 0.3rem',
                  cursor: 'pointer',
                  fontWeight: 'bold',
                  fontFamily: 'inherit',
                  fontSize: '0.9rem'
                }}
              >
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code} style={{ color: '#0f172a', background: '#ffffff' }}>
                    {l.flag} {l.label}
                  </option>
                ))}
              </select>
            </div>
            <button onClick={() => setDarkMode(!darkMode)} style={{background: 'rgba(255,255,255,0.2)', border: 'none', color: 'white', padding: '0.5rem', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center'}}>
              {darkMode ? <Sun size={20}/> : <Moon size={20}/>}
            </button>
            <div style={{background: 'rgba(255,255,255,0.2)', color: 'white', padding: '0.5rem 0.75rem', borderRadius: '12px', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <HeartPulse size={18} color="#ef4444" fill="#ef4444" /> {favorites.length}
            </div>
          </div>
          
          {user ? (
            <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem', borderLeft: '1px solid rgba(255,255,255,0.3)', paddingLeft: '1rem'}}>
              <span style={{fontWeight: 500}}>👋 {user.name}</span>
              <button className="btn-secondary" style={{padding: '0.5rem 1rem', fontSize: '0.9rem', color: 'var(--text-main)'}} onClick={handleLogout}>{t('logoutBtn', lang)}</button>
            </div>
          ) : (
            <div style={{marginLeft: '1rem', borderLeft: '1px solid rgba(255,255,255,0.3)', paddingLeft: '1rem'}}>
              <button className="btn-secondary" style={{padding: '0.5rem 1rem', fontSize: '0.9rem', color: 'var(--text-main)'}} onClick={() => setShowLogin(true)}>{t('loginBtn', lang)}</button>
            </div>
          )}
        </div>
      </div>

      {showLogin && (
        <div style={{position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000}}>
          <div className="card fade-in" style={{width: '400px', textAlign: 'center'}}>
            <h2 style={{marginBottom: '1rem'}}>{t('loginTitle', lang)}</h2>
            <p style={{marginBottom: '2rem'}}>{t('loginDesc', lang)}</p>
            <button className="btn" style={{width: '100%', marginBottom: '1rem'}} onClick={handleLogin}>
              {t('loginBtn', lang)}
            </button>
            <button className="btn-secondary" style={{width: '100%'}} onClick={() => setShowLogin(false)}>
              {t('close', lang)}
            </button>
          </div>
        </div>
      )}

      <Suspense fallback={null}>
        {showNotificationSettings && (
          <NotificationSettings
            onClose={() => setShowNotificationSettings(false)}
            tripDateStart={data.dateStart}
            tripDestination={getEffectiveDestinationName(data)}
          />
        )}
      </Suspense>

      {step >= 0 && (
        <div className="progress-container">
          <div className="step-indicator" style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
            <span>{t('appTitle', lang)}</span>
            <span>{t('stepLabel', lang)} {step} / {TOTAL_STEPS}</span>
          </div>
          <div className="progress-bar-bg">
            <div className="progress-bar-fill" style={{ width: `${(step / TOTAL_STEPS) * 100}%` }}></div>
          </div>
        </div>
      )}

      {step === -1 ? (
        <Intro setStep={setStep} setData={setData} recentSearches={recentSearches} lang={lang} />
      ) : (
        <div className="card">
          {step === 0 && <StepChat setStep={setStep} setData={setData} lang={lang} />}
          {step > 0 && steps[step]}
          
          {step > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
              <button className="btn-secondary btn" onClick={prevStep} style={{padding: '0.75rem 1.25rem'}}>
                <ArrowLeft size={18} /> {t('backBtn', lang)}
              </button>
              
              <button className="btn" onClick={nextStep} style={{padding: '0.75rem 1.5rem'}}>
                {step === TOTAL_STEPS ? t('searchBtn', lang) : t('nextBtn', lang)} {step !== TOTAL_STEPS && <ArrowRight size={18} />}
              </button>
            </div>
          )}
        </div>
      )}

      <footer style={{
        textAlign: 'center', padding: '2rem', marginTop: '2rem',
        fontSize: '0.85rem', color: 'var(--text-muted)',
        display: 'flex', justifyContent: 'center', gap: '1.5rem', flexWrap: 'wrap'
      }}>
        <span>© {new Date().getFullYear()} SmartStay Premium</span>
        <span style={{cursor: 'pointer', textDecoration: 'underline'}} onClick={() => setLegalType('mentions')}>{t('footerMentions', lang)}</span>
        <span style={{cursor: 'pointer', textDecoration: 'underline'}} onClick={() => setLegalType('cgu')}>{t('footerCgu', lang)}</span>
        <span style={{cursor: 'pointer', textDecoration: 'underline'}} onClick={() => setLegalType('privacy')}>{t('footerPrivacy', lang)}</span>
      </footer>

      <Suspense fallback={null}>
        {legalType && <LegalModal type={legalType} onClose={() => setLegalType(null)} />}
      </Suspense>
    </div>
  );
}

export default App;
