import React, { useState } from 'react';
import {
  MapPin, Calendar, Users, Wallet, Heart, Home, CheckCircle
} from 'lucide-react';
import { toast } from 'sonner';
import {
  COUNTRIES, REGIONS_BY_COUNTRY, WORLD_DESTINATIONS,
  THEMES, CONTINENTS, getSeasonalSuggestions
} from '../../data/destinations';
import { t } from '../../i18n';
import { tConstraint } from '../../utils/i18nExtra';

export const Step1 = ({ data, updateData, lang = 'fr' }) => {
  const [worldTheme, setWorldTheme] = useState('all');
  const [worldSearch, setWorldSearch] = useState('');
  const [countryContinent, setCountryContinent] = useState('Tous');
  const [countrySearch, setCountrySearch] = useState('');
  const [regionCountry, setRegionCountry] = useState(data.destinationCountry || 'France');
  const [regionSearch, setRegionSearch] = useState('');

  const seasonal = getSeasonalSuggestions();

  const filteredWorld = WORLD_DESTINATIONS.filter(item => {
    const matchTheme = worldTheme === 'all' || item.theme === worldTheme;
    const matchSearch = !worldSearch ||
      item.name.toLowerCase().includes(worldSearch.toLowerCase()) ||
      item.country.toLowerCase().includes(worldSearch.toLowerCase()) ||
      item.desc.toLowerCase().includes(worldSearch.toLowerCase());
    return matchTheme && matchSearch;
  });

  const filteredCountries = COUNTRIES.filter(c => {
    const matchCont = countryContinent === 'Tous' || c.continent === countryContinent;
    const matchSearch = !countrySearch ||
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.toLowerCase().includes(countrySearch.toLowerCase());
    return matchCont && matchSearch;
  });

  const availableRegions = REGIONS_BY_COUNTRY[regionCountry] || [];
  const filteredRegions = availableRegions.filter(r => {
    return !regionSearch ||
      r.name.toLowerCase().includes(regionSearch.toLowerCase()) ||
      r.city.toLowerCase().includes(regionSearch.toLowerCase());
  });

  return (
    <div className="fade-in">
      <h2><MapPin size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s1Title', lang)}</h2>
      <p style={{ marginBottom: '1.5rem' }}>{t('s1Subtitle', lang)}</p>

      {/* 1. Departure Selection */}
      <div className="form-group" style={{ marginBottom: '2rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--border)' }}>
        <label className="form-label">{t('s1DepartureLabel', lang)}</label>
        <div className="radio-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))' }}>
          {['Rennes', 'Nantes', 'Paris', 'Lyon', '📍 Ma position', 'Autre'].map(city => (
            <div
              key={city}
              className={`radio-card ${data.departure === city ? 'selected' : ''}`}
              onClick={() => {
                if (city === '📍 Ma position') {
                  if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition((pos) => {
                      updateData('lat', pos.coords.latitude);
                      updateData('lng', pos.coords.longitude);
                      updateData('departure', city);
                      toast.success('Position détectée avec succès !');
                    }, () => toast.error("Impossible d'obtenir votre position."));
                  } else toast.error('Géolocalisation non supportée.');
                } else {
                  updateData('departure', city);
                }
              }}
            >
              {city === '📍 Ma position' ? t('s1MyLocation', lang) : city === 'Autre' ? t('s1Other', lang) : city}
            </div>
          ))}
        </div>

        {data.departure === 'Autre' && (
          <div className="fade-in" style={{ marginTop: '0.75rem' }}>
            <input
              type="text"
              className="form-input"
              placeholder={t('s1DeparturePlaceholder', lang)}
              value={data.departureCustom || ''}
              onChange={(e) => {
                updateData('departureCustom', e.target.value);
                updateData('departureFreeText', e.target.value);
              }}
            />
          </div>
        )}
      </div>

      {/* 2. Destination Selection */}
      <div className="form-group">
        <label className="form-label">{t('s1DestLabel', lang)}</label>
        <div className="radio-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', marginBottom: '1.5rem' }}>
          <div className={`radio-card ${data.destinationType === 'world' ? 'selected' : ''}`} onClick={() => updateData('destinationType', 'world')}>
            {t('s1DestWorld', lang)}
          </div>
          <div className={`radio-card ${data.destinationType === 'around_me' ? 'selected' : ''}`} onClick={() => updateData('destinationType', 'around_me')}>
            {t('s1DestAround', lang)}
          </div>
          <div className={`radio-card ${data.destinationType === 'country' ? 'selected' : ''}`} onClick={() => updateData('destinationType', 'country')}>
            {t('s1DestCountry', lang)}
          </div>
          <div className={`radio-card ${data.destinationType === 'region' ? 'selected' : ''}`} onClick={() => updateData('destinationType', 'region')}>
            {t('s1DestRegion', lang)}
          </div>
        </div>

        {/* 🌍 1. LE MONDE ENTIER */}
        {data.destinationType === 'world' && (
          <div className="fade-in" style={{ background: 'var(--border)', padding: '1.25rem', borderRadius: '18px' }}>
            <div style={{
              background: 'linear-gradient(135deg, rgba(20, 184, 166, 0.12) 0%, rgba(14, 165, 233, 0.12) 100%)',
              border: '1px solid var(--primary)',
              borderRadius: '14px',
              padding: '0.85rem 1rem',
              marginBottom: '1.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem'
            }}>
              <div style={{ fontSize: '0.88rem' }}>
                <strong style={{ color: 'var(--primary)' }}>☀️ {t('s1Seasonal', lang)} ({seasonal.season}) :</strong>{' '}
                <span>{seasonal.suggestions.join(' • ')}</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
              {THEMES.map(th => (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => setWorldTheme(th.id)}
                  style={{
                    padding: '0.35rem 0.8rem',
                    borderRadius: '20px',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: worldTheme === th.id ? 'var(--primary)' : 'transparent',
                    background: worldTheme === th.id ? 'var(--primary)' : 'var(--card-bg)',
                    color: worldTheme === th.id ? 'white' : 'var(--text-main)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {th.emoji} {th.label}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: '1rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder={t('s1WorldSearch', lang)}
                value={worldSearch}
                onChange={(e) => setWorldSearch(e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>

            <div style={{
              maxHeight: '320px',
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '0.75rem',
              paddingRight: '4px'
            }}>
              {filteredWorld.map(item => {
                const isSelected = data.worldDestination === item.name;
                return (
                  <div
                    key={item.name}
                    onClick={() => {
                      updateData('worldDestination', item.name);
                      updateData('worldDestinationCountry', item.country);
                      updateData('destinationCountry', item.country);
                    }}
                    style={{
                      background: isSelected ? 'rgba(20, 184, 166, 0.12)' : 'var(--card-bg)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      borderRadius: '14px',
                      padding: '0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.3rem' }}>
                      <strong style={{ fontSize: '0.95rem', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                        {item.flag} {item.name}
                      </strong>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                        {item.priceLevel}
                      </span>
                    </div>
                    <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.3 }}>
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {data.worldDestination && (
              <div style={{ marginTop: '0.9rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textAlign: 'center' }}>
                ✓ {t('s1SelectedDest', lang)} <strong>{data.worldDestination}</strong>
              </div>
            )}
          </div>
        )}

        {/* 📍 2. AUTOUR DE MOI */}
        {data.destinationType === 'around_me' && (
          <div className="fade-in" style={{ background: 'var(--border)', padding: '1.25rem', borderRadius: '18px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.25rem' }}>
              <button className="btn fade-in" onClick={() => {
                if (navigator.geolocation) {
                  navigator.geolocation.getCurrentPosition((pos) => {
                    toast.success(`Localisation OK ! Lat: ${pos.coords.latitude.toFixed(2)}, Lng: ${pos.coords.longitude.toFixed(2)}`);
                    updateData('lat', pos.coords.latitude);
                    updateData('lng', pos.coords.longitude);
                    updateData('departure', 'Ma position');
                  }, () => toast.error("Impossible d'obtenir votre position."));
                } else {
                  toast.error('Géolocalisation non supportée.');
                }
              }}>
                <MapPin size={18} /> {t('s1LocateBtn', lang)}
              </button>
            </div>
            <label className="form-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>{t('s1MaxRadius', lang)}</span>
              <span style={{ color: 'var(--primary)', fontWeight: 'bold' }}>{data.distanceMax} km</span>
            </label>
            <input
              type="range"
              min="50" max="1500" step="50"
              value={data.distanceMax}
              onChange={e => updateData('distanceMax', parseInt(e.target.value, 10))}
              style={{ width: '100%', accentColor: 'var(--primary)' }}
            />
          </div>
        )}

        {/* 🗺️ 3. UN PAYS (195 Pays du Monde) */}
        {data.destinationType === 'country' && (
          <div className="fade-in" style={{ background: 'var(--border)', padding: '1.25rem', borderRadius: '18px' }}>
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
              {['Tous', ...CONTINENTS].map(cont => (
                <button
                  key={cont}
                  type="button"
                  onClick={() => setCountryContinent(cont)}
                  style={{
                    padding: '0.3rem 0.75rem',
                    borderRadius: '16px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    border: '1px solid',
                    borderColor: countryContinent === cont ? 'var(--primary)' : 'transparent',
                    background: countryContinent === cont ? 'var(--primary)' : 'var(--card-bg)',
                    color: countryContinent === cont ? 'white' : 'var(--text-main)'
                  }}
                >
                  {cont === 'Tous' ? t('s1AllContinents', lang) : cont}
                </button>
              ))}
            </div>

            <div style={{ marginBottom: '0.85rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder={t('s1CountrySearch', lang)}
                value={countrySearch}
                onChange={(e) => setCountrySearch(e.target.value)}
                style={{ fontSize: '0.9rem' }}
              />
            </div>

            <div style={{
              maxHeight: '260px',
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '0.5rem',
              paddingRight: '4px'
            }}>
              {filteredCountries.map(c => {
                const isSelected = data.destinationCountry === c.name;
                return (
                  <div
                    key={c.code}
                    onClick={() => updateData('destinationCountry', c.name)}
                    style={{
                      background: isSelected ? 'rgba(20, 184, 166, 0.15)' : 'var(--card-bg)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '0.65rem 0.85rem',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span style={{ fontSize: '0.9rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                      {c.flag} {c.name}
                    </span>
                    {c.popular && <span style={{ fontSize: '0.65rem', background: 'rgba(20, 184, 166, 0.1)', color: 'var(--primary)', padding: '0.15rem 0.35rem', borderRadius: '6px', fontWeight: 700 }}>{t('s1TopBadge', lang)}</span>}
                  </div>
                );
              })}
            </div>

            {data.destinationCountry && (
              <div style={{ marginTop: '0.85rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textAlign: 'center' }}>
                ✓ {t('s1SelectedCountry', lang)} <strong>{data.destinationCountry}</strong>
              </div>
            )}
          </div>
        )}

        {/* 🏞️ 4. UNE RÉGION */}
        {data.destinationType === 'region' && (
          <div className="fade-in" style={{ background: 'var(--border)', padding: '1.25rem', borderRadius: '18px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-muted)' }}>
                  {t('s1RegionCountryLabel', lang)}
                </label>
                <select
                  className="form-input"
                  value={regionCountry}
                  onChange={(e) => {
                    setRegionCountry(e.target.value);
                    updateData('destinationCountry', e.target.value);
                  }}
                  style={{ fontSize: '0.9rem' }}
                >
                  {Object.keys(REGIONS_BY_COUNTRY).map(cName => (
                    <option key={cName} value={cName}>{cName}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.3rem', color: 'var(--text-muted)' }}>
                  {t('s1RegionFilterLabel', lang)}
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder={t('s1RegionSearch', lang)}
                  value={regionSearch}
                  onChange={(e) => setRegionSearch(e.target.value)}
                  style={{ fontSize: '0.9rem' }}
                />
              </div>
            </div>

            <div style={{
              maxHeight: '260px',
              overflowY: 'auto',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: '0.5rem',
              paddingRight: '4px'
            }}>
              {filteredRegions.map(r => {
                const isSelected = data.destinationRegion === r.name;
                return (
                  <div
                    key={r.name}
                    onClick={() => {
                      updateData('destinationRegion', r.name);
                      updateData('destinationCountry', regionCountry);
                    }}
                    style={{
                      background: isSelected ? 'rgba(20, 184, 166, 0.15)' : 'var(--card-bg)',
                      border: isSelected ? '2px solid var(--primary)' : '1px solid var(--border)',
                      borderRadius: '12px',
                      padding: '0.75rem 0.85rem',
                      cursor: 'pointer',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span style={{ fontSize: '1.2rem' }}>{r.flag}</span>
                      <div>
                        <strong style={{ display: 'block', fontSize: '0.88rem', color: isSelected ? 'var(--primary)' : 'var(--text-main)' }}>
                          {r.name}
                        </strong>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          Capitale / Phare : {r.city}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {data.destinationRegion && (
              <div style={{ marginTop: '0.85rem', fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600, textAlign: 'center' }}>
                ✓ {t('s1SelectedRegion', lang)} <strong>{data.destinationRegion} ({regionCountry})</strong>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const Step2 = ({ data, updateData, lang = 'fr' }) => (
  <div className="fade-in">
    <h2><Calendar size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s2Title', lang)}</h2>
    <p style={{ marginBottom: '2rem' }}>{t('s2Subtitle', lang)}</p>

    <div className="form-group">
      <label className="form-label">{t('s2Start', lang)}</label>
      <input type="date" className="form-input" value={data.dateStart} onChange={e => updateData('dateStart', e.target.value)} />
    </div>
    <div className="form-group">
      <label className="form-label">{t('s2End', lang)}</label>
      <input type="date" className="form-input" value={data.dateEnd} onChange={e => updateData('dateEnd', e.target.value)} />
    </div>
    <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1rem' }}>
      <input type="checkbox" id="flex" checked={data.flexible} onChange={e => updateData('flexible', e.target.checked)} style={{ width: '20px', height: '20px' }} />
      <label htmlFor="flex" style={{ fontWeight: 500, cursor: 'pointer' }}>{t('s2Flexible', lang)}</label>
    </div>
  </div>
);

export const Step3 = ({ data, setData, updateData, lang = 'fr' }) => {
  const handleChildrenChange = (newVal) => {
    setData(prev => ({
      ...prev,
      children: newVal,
      sameRoom: newVal > 2 ? false : prev.sameRoom
    }));
  };

  return (
    <div className="fade-in">
      <h2><Users size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s3Title', lang)}</h2>
      <p style={{ marginBottom: '2rem' }}>{t('s3Subtitle', lang)}</p>

      <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="form-label" style={{ marginBottom: 0 }}>{t('s3Adults', lang)}</span>
        <div className="counter">
          <button className="counter-btn" onClick={() => updateData('adults', Math.max(1, data.adults - 1))}>-</button>
          <span className="counter-value">{data.adults}</span>
          <button className="counter-btn" onClick={() => updateData('adults', data.adults + 1)}>+</button>
        </div>
      </div>
      <div className="form-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="form-label" style={{ marginBottom: 0 }}>{t('s3Children', lang)}</span>
        <div className="counter">
          <button className="counter-btn" onClick={() => handleChildrenChange(Math.max(0, data.children - 1))}>-</button>
          <span className="counter-value">{data.children}</span>
          <button className="counter-btn" onClick={() => handleChildrenChange(data.children + 1)}>+</button>
        </div>
      </div>
      {data.children > 0 && (
        <div className="form-group" style={{ marginTop: '2rem', background: 'var(--border)', padding: '1rem', borderRadius: '12px' }}>
          <label className="form-label">{t('s3ChildAge', lang)}</label>
          <input type="number" className="form-input" value={data.childAge} onChange={e => updateData('childAge', parseInt(e.target.value, 10))} min="0" max="17" />
        </div>
      )}

      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '1.5rem', background: 'var(--card-bg)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
        <input type="checkbox" id="sameRoom" checked={data.sameRoom} onChange={e => updateData('sameRoom', e.target.checked)} style={{ width: '20px', height: '20px' }} />
        <label htmlFor="sameRoom" style={{ fontWeight: 500, cursor: 'pointer' }}>{t('s3SameRoom', lang)}</label>
      </div>
    </div>
  );
};

export const Step4 = ({ data, updateData, lang = 'fr' }) => (
  <div className="fade-in">
    <h2><Wallet size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s4Title', lang)}</h2>
    <p style={{ marginBottom: '2rem' }}>{t('s4Subtitle', lang)}</p>

    <div className="radio-grid">
      {[500, 1000, 1500, 2000, 3000].map(val => (
        <div
          key={val}
          className={`radio-card ${!data.budgetOpen && data.budget === val ? 'selected' : ''}`}
          onClick={() => {
            updateData('budget', val);
            updateData('budgetOpen', false);
          }}
        >
          {val} {t('s4Max', lang)}
        </div>
      ))}
      <div
        className={`radio-card ${data.budgetOpen ? 'selected' : ''}`}
        onClick={() => {
          updateData('budget', 3000);
          updateData('budgetOpen', true);
          updateData('budgetFlexible', false);
        }}
      >
        +3000 €
        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>{t('s4OpenLabel', lang)}</div>
      </div>
    </div>

    {!data.budgetOpen && (
      <div className="form-group" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '2rem', background: 'var(--border)', padding: '1rem', borderRadius: '12px' }}>
        <input type="checkbox" id="budgetFlex" checked={data.budgetFlexible} onChange={e => updateData('budgetFlexible', e.target.checked)} style={{ width: '20px', height: '20px' }} />
        <label htmlFor="budgetFlex" style={{ fontWeight: 500, cursor: 'pointer' }}>{t('s4Flexible', lang)}</label>
      </div>
    )}
  </div>
);

export const Step5 = ({ data, updateData, lang = 'fr' }) => {
  const toggleType = (type) => {
    if (data.stayType.includes(type)) {
      updateData('stayType', data.stayType.filter(t => t !== type));
    } else {
      updateData('stayType', [...data.stayType, type]);
    }
  };
  return (
    <div className="fade-in">
      <h2><Home size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s5Title', lang)}</h2>
      <p style={{ marginBottom: '2rem' }}>{t('s5Subtitle', lang)}</p>

      <div className="radio-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        {[
          { id: 'hotel', label: t('s5Hotel', lang) },
          { id: 'camping', label: t('s5Camping', lang) },
          { id: 'village', label: t('s5Village', lang) },
          { id: 'appart', label: t('s5Appart', lang) }
        ].map(type => (
          <div
            key={type.id}
            className={`radio-card ${data.stayType.includes(type.id) ? 'selected' : ''}`}
            onClick={() => toggleType(type.id)}
          >
            {type.label}
          </div>
        ))}
      </div>
    </div>
  );
};

export const Step6 = ({ data, updateData, lang = 'fr' }) => {
  const [showMore, setShowMore] = useState(false);
  const setRating = (key, val) => {
    updateData('priorities', { ...data.priorities, [key]: val });
  };
  const mainCriteria = [
    { id: 'pool', label: t('pPool', lang) },
    { id: 'beach', label: t('pBeach', lang) },
    { id: 'clean', label: t('pClean', lang) },
    { id: 'kids', label: t('pKids', lang) },
    { id: 'quiet', label: t('pQuiet', lang) },
    { id: 'luxury', label: t('pLuxury', lang) }
  ];
  const moreCriteria = [
    { id: 'spa', label: t('pSpa', lang) },
    { id: 'food', label: t('pFood', lang) },
    { id: 'nature', label: t('pNature', lang) },
    { id: 'sport', label: t('pSport', lang) }
  ];

  const displayCriteria = showMore ? [...mainCriteria, ...moreCriteria] : mainCriteria;

  return (
    <div className="fade-in">
      <h2><Heart size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s6Title', lang)}</h2>
      <p style={{ marginBottom: '1rem' }}>{t('s6Subtitle', lang)}</p>

      <div style={{ background: 'var(--card-bg)', padding: '1rem 1.5rem', borderRadius: '16px', border: '1px solid var(--border)', marginBottom: '1rem' }}>
        {displayCriteria.map(c => (
          <div key={c.id} className="rating-row fade-in">
            <span className="rating-label">{c.label}</span>
            <div>
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  className={`star-btn ${(data.priorities[c.id] || 3) >= star ? 'active' : ''}`}
                  onClick={() => setRating(c.id, star)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="btn-secondary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }} onClick={() => setShowMore(!showMore)}>
          {showMore ? t('s6Less', lang) : t('s6More', lang)}
        </button>
      </div>
    </div>
  );
};

export const Step7 = ({ data, updateData, lang = 'fr' }) => {
  const [showMore, setShowMore] = useState(false);
  const toggleConstraint = (c) => {
    if (data.constraints.includes(c)) {
      updateData('constraints', data.constraints.filter(x => x !== c));
    } else {
      updateData('constraints', [...data.constraints, c]);
    }
  };
  const mainOptions = [
    'Climatisation obligatoire', 'Parking', 'Petit déjeuner',
    'Serviettes fournies', 'Ménage quotidien', 'Animaux acceptés'
  ];
  const moreOptions = [
    'Borne de recharge électrique', 'Accès PMR', 'Cuisine équipée', 'Navette aéroport'
  ];

  const displayOptions = showMore ? [...mainOptions, ...moreOptions] : mainOptions;

  return (
    <div className="fade-in">
      <h2><CheckCircle size={24} style={{ verticalAlign: 'middle', marginRight: '8px', color: 'var(--primary)' }} /> {t('s7Title', lang)}</h2>
      <p style={{ marginBottom: '2rem' }}>{t('s7Subtitle', lang)}</p>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
        {displayOptions.map(opt => (
          <label key={opt} className="fade-in" style={{ display: 'flex', alignItems: 'center', gap: '1rem', background: 'var(--card-bg)', padding: '1rem', borderRadius: '12px', border: '1px solid var(--border)', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={data.constraints.includes(opt)}
              onChange={() => toggleConstraint(opt)}
              style={{ width: '20px', height: '20px' }}
            />
            <span style={{ fontWeight: 500 }}>{tConstraint(opt, lang)}</span>
          </label>
        ))}
      </div>

      <div style={{ textAlign: 'center' }}>
        <button className="btn-secondary" style={{ padding: '0.5rem 1.5rem', fontSize: '0.9rem' }} onClick={() => setShowMore(!showMore)}>
          {showMore ? t('s7Less', lang) : t('s7More', lang)}
        </button>
      </div>
    </div>
  );
};
