import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Cotizador.css';
import { mockSucursales } from '../mockSucursales';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const customPins = {
  '24/7': L.icon({ iconUrl: '/pin-247.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
  'Puntos Soy Starken': L.icon({ iconUrl: '/pin-soy-starken.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
  'Alianzas': L.icon({ iconUrl: '/pin-alianzas.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
  'TRADICIONAL': L.icon({ iconUrl: '/pin-tradicional.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] })
};

const getCustomPin = (type) => {
  return customPins[type] || customPins['TRADICIONAL'];
};

const MapUpdater = ({ coords, zoom }) => {
  const map = useMap();
  useEffect(() => {
    if (coords) {
      map.flyTo(coords, zoom || 11);
    }
  }, [coords, zoom, map]);
  return null;
};

const formatAddressName = (data) => {
  if (data.address) {
    const road = data.address.road || data.address.pedestrian || data.address.footway || '';
    const num = data.address.house_number ? ` ${data.address.house_number}` : '';
    const commune = data.address.city || data.address.town || data.address.village || data.address.county || '';
    const region = data.address.state || '';
    
    const parts = [];
    if (road) parts.push(road + num);
    if (commune) parts.push(commune);
    if (region) parts.push(region);
    
    if (parts.length > 0) return parts.join(', ');
  }
  return data.display_name ? data.display_name.split(',').slice(0, 3).join(', ') : 'Dirección seleccionada';
};
const COMMON_COMMUNES = [
  "Santiago, Región Metropolitana",
  "La Florida, Región Metropolitana",
  "Puente Alto, Región Metropolitana",
  "Maipú, Región Metropolitana",
  "San Bernardo, Región Metropolitana",
  "Las Condes, Región Metropolitana",
  "Peñalolén, Región Metropolitana",
  "Pudahuel, Región Metropolitana",
  "La Pintana, Región Metropolitana",
  "El Bosque, Región Metropolitana",
  "Ñuñoa, Región Metropolitana",
  "Providencia, Región Metropolitana",
  "Estación Central, Región Metropolitana",
  "Recoleta, Región Metropolitana",
  "Quilicura, Región Metropolitana",
  "Conchalí, Región Metropolitana",
  "Renca, Región Metropolitana",
  "Vitacura, Región Metropolitana",
  "Lo Barnechea, Región Metropolitana",
  "La Reina, Región Metropolitana",
  "Macul, Región Metropolitana",
  "Independencia, Región Metropolitana",
  "San Miguel, Región Metropolitana",
  "Quinta Normal, Región Metropolitana",
  "Lo Prado, Región Metropolitana",
  "Pedro Aguirre Cerda, Región Metropolitana",
  "Cerrillos, Región Metropolitana",
  "San Joaquín, Región Metropolitana",
  "Lo Espejo, Región Metropolitana",
  "La Cisterna, Región Metropolitana",
  "Viña del Mar, Región de Valparaíso",
  "Valparaíso, Región de Valparaíso",
  "Concepción, Región del Biobío",
  "Temuco, Región de la Araucanía",
  "Antofagasta, Región de Antofagasta",
  "La Serena, Región de Coquimbo",
  "Talca, Región del Maule",
  "Rancagua, Región de O'Higgins",
  "Chillán, Región de Ñuble",
  "Arica, Región de Arica y Parinacota",
  "Iquique, Región de Tarapacá",
  "Copiapó, Región de Atacama",
  "Coquimbo, Región de Coquimbo",
  "Quillota, Región de Valparaíso",
  "Villa Alemana, Región de Valparaíso",
  "Quilpué, Región de Valparaíso",
  "San Antonio, Región de Valparaíso",
  "Melipilla, Región Metropolitana",
  "Talagante, Región Metropolitana",
  "Buin, Región Metropolitana",
  "Paine, Región Metropolitana",
  "Colina, Región Metropolitana",
  "Lampa, Región Metropolitana",
  "Curicó, Región del Maule",
  "Linares, Región del Maule",
  "Coronel, Región del Biobío",
  "Talcahuano, Región del Biobío",
  "San Pedro de la Paz, Región del Biobío",
  "Chiguayante, Región del Biobío",
  "Los Ángeles, Región del Biobío",
  "Valdivia, Región de Los Ríos",
  "Osorno, Región de Los Lagos",
  "Puerto Montt, Región de Los Lagos",
  "Coyhaique, Región de Aysén",
  "Punta Arenas, Región de Magallanes"
];

const validateRut = (rut) => {
  if (!rut) return false;
  const clean = rut.replace(/[^0-9kK]/g, '');
  return clean.length >= 8 && clean.length <= 9;
};

const validateEmail = (email) => {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePhone = (phone) => {
  if (!phone) return false;
  const clean = phone.replace(/\D/g, '');
  return clean.length >= 9 && clean.length <= 12;
};

const tallasOptions = [
  { id: 'XS', weight: '0 - 850g', ref: '20×10×10 cm' },
  { id: 'S', weight: '0.8 - 3kg', ref: '30×20×15 cm' },
  { id: 'M', weight: '3 - 6kg', ref: '40×20×30 cm' },
  { id: 'L', weight: '6 - 10kg', ref: '60×25×25 cm' },
  { id: 'CUSTOM', title: '📐 Medidas personalizadas', desc: 'Ingresa largo, alto, ancho y peso manualmente' }
];

// Autocomplete Component
const AutocompleteInput = ({ label, placeholder, value, onChange, error, onMapIconClick, iconType = 'pin' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const wrapperRef = useRef(null);
  const selectRef = useRef(false);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (selectRef.current) {
      selectRef.current = false;
      return;
    }

    if (!value || value.length < 2) {
      setFilteredOptions([]);
      setIsOpen(false);
      return;
    }

    // First, search locally in common communes for instant feedback
    const localMatches = COMMON_COMMUNES.filter(loc => 
      loc.toLowerCase().includes(value.toLowerCase())
    ).map(loc => ({ displayName: loc, lat: null, lng: null }));
    
    setFilteredOptions(localMatches);
    if (localMatches.length > 0) {
      setIsOpen(true);
    }

    // Second, search dynamically in Nominatim with debounce
    const timer = setTimeout(() => {
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(value)}&format=json&countrycodes=cl&addressdetails=1&limit=6`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            const apiFormatted = data.map(item => {
              const addr = item.address || {};
              const commune = addr.city || addr.town || addr.village || addr.suburb || addr.city_district || addr.municipality || '';
              const state = addr.state || '';
              
              let displayName = item.display_name.split(',')[0];
              if (commune && state) {
                const cleanCommune = commune.replace(/(comuna de|provincia de)/gi, '').trim();
                displayName = `${cleanCommune}, ${state}`;
              } else {
                displayName = item.display_name.split(',').slice(0, 2).join(', ');
              }
              return { displayName, lat: parseFloat(item.lat), lng: parseFloat(item.lon) };
            });
            
            setFilteredOptions(prev => {
              const merged = [...prev, ...apiFormatted];
              const uniqueMap = {};
              merged.forEach(opt => {
                if (!uniqueMap[opt.displayName] || (!uniqueMap[opt.displayName].lat && opt.lat)) {
                  uniqueMap[opt.displayName] = opt;
                }
              });
              return Object.values(uniqueMap);
            });
            setIsOpen(true);
          }
        })
        .catch(err => console.error(err));
    }, 400);

    return () => clearTimeout(timer);
  }, [value]);

  const handleInputChange = (e) => {
    onChange(e.target.value);
  };

  const selectOption = (option) => {
    selectRef.current = true;
    const cityName = option.displayName.split(',')[0].trim();
    if (option.lat && option.lng) {
      onChange(cityName, option.lat, option.lng);
    } else {
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(option.displayName)}&format=json&countrycodes=cl&limit=1`)
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            onChange(cityName, parseFloat(data[0].lat), parseFloat(data[0].lon));
          } else {
            onChange(cityName, -33.4489, -70.6693);
          }
        })
        .catch(() => {
          onChange(cityName, -33.4489, -70.6693);
        });
    }
    setIsOpen(false);
  };

  return (
    <div className="autocomplete-wrapper" ref={wrapperRef}>
      <label>{label}</label>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
        <input 
          type="text" 
          value={value} 
          onChange={handleInputChange} 
          onFocus={() => value.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className={`form-input ${error ? 'input-error' : ''}`}
          style={onMapIconClick ? { paddingRight: '40px' } : {}}
        />
        {onMapIconClick && (
          <button 
            type="button"
            onClick={onMapIconClick}
            style={{ 
              position: 'absolute', 
              right: '12px', 
              background: 'none', 
              border: 'none', 
              padding: 0,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 5
            }}
            title={iconType === 'starken' ? "Ver Sucursales Starken" : "Ver en el mapa"}
          >
            {iconType === 'starken' ? (
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="#029E47" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M3 11L5 3h14l2 8" />
                <line x1="9" y1="22" x2="9" y2="11" />
                <line x1="15" y1="22" x2="15" y2="11" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20" stroke="#029E47" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
      {error && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{error}</span>}
      {isOpen && filteredOptions.length > 0 && (
        <ul className="autocomplete-list">
          {filteredOptions.map((option, idx) => (
            <li key={idx} onClick={() => selectOption(option)}>
              {option.displayName}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

// Custom Dropdown Component
const CustomSelect = ({ options, value, onChange, placeholder, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.id === value);

  return (
    <div className={`custom-select-wrapper ${disabled ? 'disabled' : ''}`} ref={wrapperRef}>
      <div 
        className={`custom-select-trigger form-input ${isOpen ? 'open' : ''}`} 
        onClick={() => !disabled && setIsOpen(!isOpen)}
      >
        {selectedOption ? (
          <div className="select-trigger-content">
            <span className="st-title">
              {selectedOption.id === 'CUSTOM' ? selectedOption.title : `Talla ${selectedOption.id}`}
            </span>
          </div>
        ) : (
          <span className="st-placeholder">{placeholder}</span>
        )}
        <svg 
          viewBox="0 0 24 24" 
          width="16" 
          height="16" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          fill="none" 
          strokeLinecap="round" 
          strokeLinejoin="round" 
          style={{ 
            color: '#666', 
            transition: 'transform 0.2s', 
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
            marginLeft: '8px',
            flexShrink: 0
          }}
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>
      
      {isOpen && !disabled && (
        <div className="custom-select-options fade-in">
          {options.map(opt => (
            <div 
              key={opt.id} 
              className={`custom-option ${value === opt.id ? 'selected' : ''}`}
              onClick={() => { onChange(opt.id); setIsOpen(false); }}
            >
              <div className="opt-title">
                {opt.id === 'CUSTOM' ? opt.title : `Talla ${opt.id}`}
              </div>
              <div className="opt-desc">
                {opt.id === 'CUSTOM' ? opt.desc : `${opt.weight} • Ref: ${opt.ref}`}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Cotizador = () => {
  const navigate = useNavigate();
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [valorDeclarado, setValorDeclarado] = useState('');
  
  const [talla, setTalla] = useState('');
  
  const [largo, setLargo] = useState('');
  const [alto, setAlto] = useState('');
  const [ancho, setAncho] = useState('');
  const [peso, setPeso] = useState('');
  
  const [currentStep, setCurrentStep] = useState(1);
  const [clientType, setClientType] = useState('persona'); // 'persona' or 'partner'
  const [rutPartner, setRutPartner] = useState('');
  const [isPagado, setIsPagado] = useState(true);
  const [isCalculated, setIsCalculated] = useState(false);
  const [basePrice, setBasePrice] = useState(0);
  const [isWebpayLoading, setIsWebpayLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('IDLE');
  const [errors, setErrors] = useState({});
  const [selectedTarifa, setSelectedTarifa] = useState('normal');
  const [isEmitting, setIsEmitting] = useState(false);
  const [rutRemitente, setRutRemitente] = useState('');
  const [rutDestinatario, setRutDestinatario] = useState('');
  const [tipoEnvioDestino, setTipoEnvioDestino] = useState('domicilio');
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState('');
  const [searchSucursal, setSearchSucursal] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mapCoords, setMapCoords] = useState([-33.4489, -70.6693]);
  const [mapZoom, setMapZoom] = useState(11);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState([]);
  const [discountCodeInput, setDiscountCodeInput] = useState('');
  const [discountCodeApplied, setDiscountCodeApplied] = useState('');
  const [discountError, setDiscountError] = useState('');
  const [showCouponInput, setShowCouponInput] = useState(false);
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [activeModalField, setActiveModalField] = useState('domicilio'); // 'origen' | 'destino' | 'domicilio'
  const [origenCoords, setOrigenCoords] = useState(null);
  const [destinoCoords, setDestinoCoords] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showFavDropdown, setShowFavDropdown] = useState(false);
  const [showFavModal, setShowFavModal] = useState(false);
  const [favPage, setFavPage] = useState(1);
  const [favoritos, setFavoritos] = useState([
    { id: 1, nombre: 'María Gómez', rut: '15.678.901-2', email: 'maria.gomez@email.com', telefono: '987654321' },
    { id: 2, nombre: 'Carlos Soto', rut: '18.234.567-k', email: 'carlos.soto@email.com', telefono: '912345678' },
    { id: 3, nombre: 'Ana Silva', rut: '14.567.890-4', email: 'ana.silva@email.com', telefono: '934567812' },
    { id: 4, nombre: 'Pedro Díaz', rut: '16.789.012-3', email: 'pedro.diaz@email.com', telefono: '945678123' },
    { id: 5, nombre: 'Laura Torres', rut: '19.890.123-5', email: 'laura.torres@email.com', telefono: '956781234' },
    { id: 6, nombre: 'José Muñoz', rut: '13.456.789-6', email: 'jose.munoz@email.com', telefono: '967812345' },
    { id: 7, nombre: 'Sofía Reyes', rut: '17.901.234-7', email: 'sofia.reyes@email.com', telefono: '978123456' },
    { id: 8, nombre: 'Miguel Castro', rut: '12.345.678-k', email: 'miguel.castro@email.com', telefono: '989012345' },
    { id: 9, nombre: 'Lucía Vera', rut: '20.123.456-8', email: 'lucia.vera@email.com', telefono: '990123456' },
    { id: 10, nombre: 'Diego Morales', rut: '11.234.567-9', email: 'diego.morales@email.com', telefono: '991234567' },
  ]);
  const [favFormMode, setFavFormMode] = useState('list'); // 'list' | 'add' | 'edit'
  const [editingFavContact, setEditingFavContact] = useState(null);
  const [favFormNombre, setFavFormNombre] = useState('');
  const [favFormRut, setFavFormRut] = useState('');
  const [favFormEmail, setFavFormEmail] = useState('');
  const [favFormTelefono, setFavFormTelefono] = useState('');
  const [favFormErrors, setFavFormErrors] = useState({});
  const [showStarkenPointsModal, setShowStarkenPointsModal] = useState(false);
  const [starkenSearchInput, setStarkenSearchInput] = useState('');
  const [selectedStarkenPoint, setSelectedStarkenPoint] = useState(null);
  const [starkenSuggestions, setStarkenSuggestions] = useState([]);
  const [isStarkenSearchFocused, setIsStarkenSearchFocused] = useState(false);
  const [starkenMapCoords, setStarkenMapCoords] = useState([-33.4489, -70.6693]);
  const [starkenMapZoom, setStarkenMapZoom] = useState(11);
  const [domicilioText, setDomicilioText] = useState('');
  const [domicilioCoords, setDomicilioCoords] = useState([-33.4489, -70.6693]);
  const [domicilioSearchInput, setDomicilioSearchInput] = useState('');
  const [domicilioSuggestions, setDomicilioSuggestions] = useState([]);
  const [isDomicilioSearchFocused, setIsDomicilioSearchFocused] = useState(false);
  const [ofNumber, setOfNumber] = useState('');
  const [googleMapsInput, setGoogleMapsInput] = useState('');
  const [modalAddressSearch, setModalAddressSearch] = useState('');
  const [modalAddressSuggestions, setModalAddressSuggestions] = useState([]);
  const [isModalSearchFocused, setIsModalSearchFocused] = useState(false);
  const [modalPostcode, setModalPostcode] = useState('');
  const [nombreRemitente, setNombreRemitente] = useState('');
  const [emailRemitente, setEmailRemitente] = useState('');
  const [telefonoRemitente, setTelefonoRemitente] = useState('');
  
  const [nombreDestinatario, setNombreDestinatario] = useState('');
  const [emailDestinatario, setEmailDestinatario] = useState('');
  const [telefonoDestinatario, setTelefonoDestinatario] = useState('');
  
  const [emisionErrors, setEmisionErrors] = useState({});

  const location = useLocation();

  useEffect(() => {
    if (location.state && location.state.fromCotizar) {
      const s = location.state.cotizarState || {};
      if (s.origen) setOrigen(s.origen);
      if (s.destino) setDestino(s.destino);
      if (s.valorDeclarado) setValorDeclarado(s.valorDeclarado);
      if (s.talla) setTalla(s.talla);
      if (s.largo) setLargo(s.largo);
      if (s.alto) setAlto(s.alto);
      if (s.ancho) setAncho(s.ancho);
      if (s.peso) setPeso(s.peso);
      if (s.clientType) setClientType(s.clientType);
      if (s.rutPartner) setRutPartner(s.rutPartner);
      if (s.isPagado !== undefined) setIsPagado(s.isPagado);
      if (s.isCalculated !== undefined) setIsCalculated(s.isCalculated);
      if (s.selectedTarifa) setSelectedTarifa(s.selectedTarifa);
      
      if (location.state.isLoggedIn) {
        setIsLoggedIn(true);
        setNombreRemitente('Juan Pérez');
        setEmailRemitente('juan.perez@email.com');
        setTelefonoRemitente('912345678');
        setRutRemitente('12.345.678-5');
      }
      
      // Navigate to step 3 directly
      setCurrentStep(3);
      setIsEmitting(true);
      
      // Clean state history so manual refresh goes back to Step 1
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const getDiscountedPrice = (price) => {
    if (clientType === 'partner') {
      return Math.round(price * 0.9);
    }
    return price;
  };

  const formatPrice = (price) => {
    return `$${getDiscountedPrice(price).toLocaleString('es-CL')}`;
  };

  const renderCardPrice = (originalPrice) => {
    const discountedPrice = getDiscountedPrice(originalPrice);
    if (clientType === 'partner') {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', margin: '4px 0 6px 0' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ textDecoration: 'line-through', color: '#888', fontSize: '13px', fontWeight: 400 }}>
              ${originalPrice.toLocaleString('es-CL')}
            </span>
            <span style={{
              fontSize: '10px',
              background: '#e6f4ea',
              color: '#137333',
              padding: '2px 6px',
              borderRadius: '4px',
              fontWeight: 600
            }}>
              -10%
            </span>
          </div>
          <span className="price" style={{ fontSize: '20px', fontWeight: 700, color: '#029E47', margin: 0, lineHeight: '1.2' }}>
            ${discountedPrice.toLocaleString('es-CL')}
          </span>
        </div>
      );
    }
    return <p className="price">${originalPrice.toLocaleString('es-CL')}</p>;
  };

  const generateChileanPostcode = (lat, lng) => {
    const latAbs = Math.abs(lat);
    const lngAbs = Math.abs(lng);
    const latDec = Math.floor((latAbs % 1) * 100000);
    const lngDec = Math.floor((lngAbs % 1) * 100000);
    const prefix = lat < -33.5 ? '92' : '83';
    const suffix = ((latDec + lngDec) % 90000) + 10000;
    return `${prefix}${suffix}`;
  };

  const extractCommuneOrCity = (data) => {
    if (data && data.address) {
      const commune = data.address.city || data.address.town || data.address.village || data.address.suburb || data.address.city_district || data.address.municipality || '';
      const state = data.address.state || '';
      if (commune) {
        const cleanCommune = commune.replace(/(comuna de|provincia de)/gi, '').trim();
        return state ? `${cleanCommune}, ${state}` : cleanCommune;
      }
    }
    return data.display_name ? data.display_name.split(',')[0].trim() : 'Ubicación seleccionada';
  };

  const updateAddressFromCoords = (lat, lng, currentActiveField = activeModalField) => {
    setDomicilioText('Actualizando ubicación...');
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&addressdetails=1`)
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (currentActiveField === 'origen' || currentActiveField === 'destino') {
            const formatted = extractCommuneOrCity(data);
            setDomicilioText(formatted);
          } else {
            if (data.display_name) {
              const formatted = formatAddressName(data);
              setDomicilioText(formatted);
              setDomicilioSearchInput(formatted); // Sync the main input text immediately
            }
          }
          setModalPostcode(generateChileanPostcode(lat, lng));
        }
      })
      .catch(() => {
        setDomicilioText('Ubicación personalizada');
        setModalPostcode(generateChileanPostcode(lat, lng));
      });
  };

  const handleOpenMapForField = (field) => {
    setActiveModalField(field);
    const currentValue = field === 'origen' ? origen : destino;
    const currentCoords = field === 'origen' ? origenCoords : destinoCoords;

    if (currentCoords) {
      setDomicilioCoords(currentCoords);
      setDomicilioText(currentValue);
      setModalPostcode(generateChileanPostcode(currentCoords[0], currentCoords[1]));
      setShowAddressModal(true);
    } else if (currentValue) {
      // Fetch coordinates for current text
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(currentValue)}&format=json&countrycodes=cl&limit=1`)
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            const coords = [lat, lng];
            if (field === 'origen') setOrigenCoords(coords);
            else setDestinoCoords(coords);
            
            setDomicilioCoords(coords);
            setDomicilioText(currentValue);
            setModalPostcode(generateChileanPostcode(lat, lng));
            setShowAddressModal(true);
          } else {
            // fallback
            const fallbackCoords = [-33.4489, -70.6693];
            setDomicilioCoords(fallbackCoords);
            setDomicilioText(currentValue);
            setModalPostcode(generateChileanPostcode(fallbackCoords[0], fallbackCoords[1]));
            setShowAddressModal(true);
          }
        })
        .catch(() => {
          const fallbackCoords = [-33.4489, -70.6693];
          setDomicilioCoords(fallbackCoords);
          setDomicilioText(currentValue);
          setModalPostcode(generateChileanPostcode(fallbackCoords[0], fallbackCoords[1]));
          setShowAddressModal(true);
        });
    } else {
      // Empty input: open at default Santiago coords
      const defaultCoords = [-33.4489, -70.6693];
      setDomicilioCoords(defaultCoords);
      setDomicilioText(field === 'origen' ? 'Santiago' : 'Providencia'); // default place placeholder
      setModalPostcode(generateChileanPostcode(defaultCoords[0], defaultCoords[1]));
      setShowAddressModal(true);
    }
  };

  const handleStarkenSearchChange = (val) => {
    setStarkenSearchInput(val);
    if (val.length < 2) {
      setStarkenSuggestions([]);
      return;
    }
    const localBranches = mockSucursales.filter(s =>
      s.name.toLowerCase().includes(val.toLowerCase()) ||
      s.address.toLowerCase().includes(val.toLowerCase())
    ).map(s => ({
      displayName: `${s.name} (${s.address})`,
      lat: s.lat,
      lng: s.lng,
      isBranch: true,
      branch: s
    }));
    setStarkenSuggestions(localBranches);

    fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(val)}&format=json&countrycodes=cl&limit=5`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const apiFormatted = data.map(item => ({
            displayName: item.display_name.split(',').slice(0, 2).join(', '),
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon),
            isBranch: false
          }));
          setStarkenSuggestions(prev => {
            const merged = [...prev, ...apiFormatted];
            const uniqueMap = {};
            merged.forEach(opt => {
              uniqueMap[opt.displayName] = opt;
            });
            return Object.values(uniqueMap);
          });
        }
      })
      .catch(err => console.error(err));
  };

  const selectStarkenSuggestion = (suggestion) => {
    setStarkenSearchInput(suggestion.displayName.split('(')[0].trim());
    setStarkenMapCoords([suggestion.lat, suggestion.lng]);
    setStarkenMapZoom(14);
    setStarkenSuggestions([]);
    if (suggestion.isBranch) {
      setSelectedStarkenPoint(suggestion.branch);
    }
  };

  const getFilteredBranches = () => {
    if (starkenSearchInput) {
      const cleanSearch = starkenSearchInput.toLowerCase().replace(/starken/g, '').trim();
      return mockSucursales.filter(s => 
        s.name.toLowerCase().includes(cleanSearch) || 
        s.address.toLowerCase().includes(cleanSearch)
      );
    }
    if (origen) {
      return mockSucursales.filter(s => 
        s.address.toLowerCase().includes(origen.toLowerCase()) ||
        s.name.toLowerCase().includes(origen.toLowerCase())
      );
    }
    return mockSucursales.slice(0, 8);
  };

  const handleImportGoogleMaps = () => {
    if (!googleMapsInput) return;
    
    // 1. Parse raw coordinates "-33.4489, -70.6693"
    const coordsRegex = /(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/;
    const match = googleMapsInput.match(coordsRegex);
    
    if (match) {
      const lat = parseFloat(match[1]);
      const lng = parseFloat(match[2]);
      setDomicilioCoords([lat, lng]);
      updateAddressFromCoords(lat, lng, activeModalField);
      setGoogleMapsInput('');
      return;
    }
    
    // 2. Parse from Google Maps URLs containing coords @-33.4489,-70.6693
    const urlCoordsRegex = /@(-?\d+\.\d+),(-?\d+\.\d+)/;
    const urlMatch = googleMapsInput.match(urlCoordsRegex);
    
    if (urlMatch) {
      const lat = parseFloat(urlMatch[1]);
      const lng = parseFloat(urlMatch[2]);
      setDomicilioCoords([lat, lng]);
      updateAddressFromCoords(lat, lng, activeModalField);
      setGoogleMapsInput('');
      return;
    }

    // 3. Parse address text from place name in Google Maps URL (e.g. /place/Combarbalá+983...)
    const placeRegex = /\/place\/([^/]+)/;
    const placeMatch = googleMapsInput.match(placeRegex);
    
    if (placeMatch) {
      const placeText = decodeURIComponent(placeMatch[1].replace(/\+/g, ' '));
      setDomicilioText('Buscando dirección de Google Maps...');
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(placeText)}&format=json&countrycodes=cl&addressdetails=1&limit=1`)
        .then(res => res.json())
        .then(data => {
          if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lng = parseFloat(data[0].lon);
            setDomicilioCoords([lat, lng]);
            updateAddressFromCoords(lat, lng, activeModalField);
          } else {
            alert("No se encontró la dirección de Google Maps en el mapa.");
          }
        })
        .catch(() => alert("Error al buscar la dirección de Google Maps."));
      setGoogleMapsInput('');
      return;
    }

    // 4. Parse from mobile URLs or short links Map URL (maps.app.goo.gl/xxx)
    if (googleMapsInput.includes('google.com/maps') || googleMapsInput.includes('maps.app.goo.gl')) {
      // Simulate mapping coordinates
      const currentLat = domicilioCoords[0];
      const currentLng = domicilioCoords[1];
      const newLat = currentLat + (Math.random() - 0.5) * 0.002;
      const newLng = currentLng + (Math.random() - 0.5) * 0.002;
      setDomicilioCoords([newLat, newLng]);
      updateAddressFromCoords(newLat, newLng, activeModalField);
      setGoogleMapsInput('');
      return;
    }

    // 5. Fallback: Parse as a raw address text search
    setDomicilioText('Buscando dirección...');
    fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(googleMapsInput)}&format=json&countrycodes=cl&addressdetails=1&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lng = parseFloat(data[0].lon);
          setDomicilioCoords([lat, lng]);
          updateAddressFromCoords(lat, lng, activeModalField);
        } else {
          alert("No se encontró la dirección especificada.");
        }
      })
      .catch(() => alert("Error al buscar la dirección."));
    setGoogleMapsInput('');
  };

  useEffect(() => {
    if (!searchSucursal || searchSucursal.length < 3) {
      setAutocompleteSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchSucursal)}&format=json&countrycodes=cl&addressdetails=1&limit=5`)
        .then(res => res.json())
        .then(data => {
          const formatted = data.map(item => {
            const isComuna = item.type === 'administrative' || item.class === 'boundary';
            return {
              title: item.display_name.split(',')[0],
              fullTitle: item.display_name,
              type: isComuna ? 'COMUNA' : 'DIRECCION',
              icon: isComuna ? 'pin-dot' : 'pin',
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon)
            };
          });
          setAutocompleteSuggestions(formatted);
        })
        .catch(console.error);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchSucursal]);

  useEffect(() => {
    if (!domicilioSearchInput || domicilioSearchInput.length < 3) {
      setDomicilioSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(domicilioSearchInput)}&format=json&countrycodes=cl&addressdetails=1&limit=5`)
        .then(res => res.json())
        .then(data => {
          const formatted = data.map(item => {
            const fullAddr = formatAddressName(item);
            return {
              title: fullAddr,
              fullTitle: fullAddr,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon)
            };
          });
          setDomicilioSuggestions(formatted);
        })
        .catch(console.error);
    }, 400);
    return () => clearTimeout(timer);
  }, [domicilioSearchInput]);

  const filteredSucursales = mockSucursales.filter(s => 
    s.name.toLowerCase().includes(searchSucursal.toLowerCase()) || 
    s.address.toLowerCase().includes(searchSucursal.toLowerCase())
  );

  const formatRut = (value) => {
    let clean = value.replace(/[^0-9kK]/g, '');
    if (clean.length === 0) return '';
    if (clean.length > 1) {
      const body = clean.slice(0, -1);
      const dv = clean.slice(-1).toUpperCase();
      let formattedBody = '';
      for (let i = body.length - 1, j = 1; i >= 0; i--, j++) {
        formattedBody = body.charAt(i) + formattedBody;
        if (j % 3 === 0 && i > 0) {
          formattedBody = '.' + formattedBody;
        }
      }
      return `${formattedBody}-${dv}`;
    }
    return clean;
  };

  const handleValorChange = (e) => {
    const val = e.target.value.replace(/[^0-9]/g, '');
    setValorDeclarado(val);
  };

  const handleNumberChange = (setter) => (e) => {
    setter(e.target.value.replace(/[^0-9]/g, ''));
  };

  const handleOpenAddFav = () => {
    setFavFormNombre('');
    setFavFormRut('');
    setFavFormEmail('');
    setFavFormTelefono('');
    setFavFormErrors({});
    setEditingFavContact(null);
    setFavFormMode('add');
  };

  const handleOpenEditFav = (contact) => {
    setFavFormNombre(contact.nombre);
    setFavFormRut(contact.rut);
    setFavFormEmail(contact.email);
    setFavFormTelefono(contact.telefono);
    setFavFormErrors({});
    setEditingFavContact(contact);
    setFavFormMode('edit');
  };

  const handleSaveFav = () => {
    const errors = {};
    if (!favFormNombre.trim()) {
      errors.nombre = 'Ingresa el nombre completo';
    }
    if (!favFormRut) {
      errors.rut = 'Ingresa el RUT';
    } else if (!validateRut(favFormRut)) {
      errors.rut = 'El RUT ingresado es incorrecto';
    }
    if (!favFormEmail) {
      errors.email = 'Ingresa el correo electrónico';
    } else if (!validateEmail(favFormEmail)) {
      errors.email = 'El correo electrónico no es válido';
    }
    if (!favFormTelefono) {
      errors.telefono = 'Ingresa el teléfono';
    } else if (!validatePhone(favFormTelefono)) {
      errors.telefono = 'El teléfono no es válido';
    }

    if (Object.keys(errors).length > 0) {
      setFavFormErrors(errors);
      return;
    }

    if (favFormMode === 'add') {
      const newId = favoritos.length > 0 ? Math.max(...favoritos.map(f => f.id)) + 1 : 1;
      const newContact = {
        id: newId,
        nombre: favFormNombre.trim(),
        rut: favFormRut,
        email: favFormEmail.trim(),
        telefono: favFormTelefono.trim()
      };
      setFavoritos(prev => [newContact, ...prev]);
    } else if (favFormMode === 'edit' && editingFavContact) {
      setFavoritos(prev => prev.map(f => f.id === editingFavContact.id ? {
        ...f,
        nombre: favFormNombre.trim(),
        rut: favFormRut,
        email: favFormEmail.trim(),
        telefono: favFormTelefono.trim()
      } : f));
    }

    setFavFormMode('list');
    setEditingFavContact(null);
  };

  const handleAgregarFavorito = () => {
    const errors = {};
    if (!nombreDestinatario) {
      errors.nombreDestinatario = 'Ingresa el nombre';
    } else if (nombreDestinatario.trim().length < 3) {
      errors.nombreDestinatario = 'El nombre debe tener al menos 3 caracteres';
    }
    
    const cleanRut = (rutDestinatario || '').replace(/[^0-9kK]/g, '');
    if (!rutDestinatario) {
      errors.rutDestinatario = 'Ingresa el RUT';
    } else if (cleanRut.length < 8 || cleanRut.length > 9) {
      errors.rutDestinatario = 'El RUT ingresado es incorrecto';
    }

    if (!emailDestinatario) {
      errors.emailDestinatario = 'Ingresa el correo';
    } else if (!validateEmail(emailDestinatario)) {
      errors.emailDestinatario = 'El correo electrónico no es válido';
    }

    if (!telefonoDestinatario) {
      errors.telefonoDestinatario = 'Ingresa el teléfono';
    } else if (!validatePhone(telefonoDestinatario)) {
      errors.telefonoDestinatario = 'El teléfono no es válido';
    }

    if (Object.keys(errors).length > 0) {
      setEmisionErrors(errors);
      return;
    }

    const exists = favoritos.some(f => f.rut.replace(/[^0-9kK]/g, '') === cleanRut);
    if (exists) {
      alert('Este contacto ya se encuentra en tus favoritos.');
      return;
    }

    const newId = favoritos.length > 0 ? Math.max(...favoritos.map(f => f.id)) + 1 : 1;
    const newContact = {
      id: newId,
      nombre: nombreDestinatario.trim(),
      rut: rutDestinatario,
      email: emailDestinatario.trim(),
      telefono: telefonoDestinatario.trim()
    };
    setFavoritos(prev => [newContact, ...prev]);
    alert('Contacto agregado a favoritos con éxito.');
  };

  const numericValue = parseInt(valorDeclarado) || 0;
  const showWarning = numericValue > 50000;

  const handleCalcular = () => {
    const newErrors = {};
    if (!origen) newErrors.origen = 'Selecciona el origen';
    if (!destino) newErrors.destino = 'Selecciona el destino';
    
    if (!valorDeclarado) {
      newErrors.valorDeclarado = 'Ingresa el valor declarado';
    } else if (parseInt(valorDeclarado) <= 0) {
      newErrors.valorDeclarado = 'El valor declarado debe ser mayor a 0';
    }
    
    if (!talla) newErrors.talla = 'Selecciona una talla';
    
    if (clientType === 'partner') {
      if (!rutPartner) {
        newErrors.rutPartner = 'Ingresa el RUT del Partner';
      } else if (!validateRut(rutPartner)) {
        newErrors.rutPartner = 'El RUT ingresado es incorrecto';
      }
    }
    
    if (talla === 'CUSTOM') {
      if (!largo) {
        newErrors.largo = 'Requerido';
      } else if (parseFloat(largo) <= 0) {
        newErrors.largo = 'Debe ser mayor a 0';
      }
      
      if (!alto) {
        newErrors.alto = 'Requerido';
      } else if (parseFloat(alto) <= 0) {
        newErrors.alto = 'Debe ser mayor a 0';
      }
      
      if (!ancho) {
        newErrors.ancho = 'Requerido';
      } else if (parseFloat(ancho) <= 0) {
        newErrors.ancho = 'Debe ser mayor a 0';
      }
      
      if (!peso) {
        newErrors.peso = 'Requerido';
      } else if (parseFloat(peso) <= 0) {
        newErrors.peso = 'Debe ser mayor a 0';
      }
    }

    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    setIsCalculated(true);
    setCurrentStep(2);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  const handleEmision = () => {
    setTipoEnvioDestino(selectedTarifa === 'economico' ? 'sucursal' : 'domicilio');
    setIsEmitting(true);
    setCurrentStep(3);
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 100);
  };

  // Pricing calculations
  const baseCost = 3500;
  const domicilioExtra = tipoEnvioDestino === 'domicilio' ? 1500 : 0;
  const porPagarExtra = !isPagado ? 500 : 0;
  const subtotal = baseCost + domicilioExtra + porPagarExtra;
  const discountAmount = discountCodeApplied === 'STARKEN20' ? subtotal * 0.2 : 0;
  const partnerDiscount = clientType === 'partner' ? Math.round(subtotal * 0.1) : 0;
  const total = subtotal - discountAmount - partnerDiscount;

  if (paymentStatus === 'SUCCESS') {
    return (
      <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: '#f8f9fa', zIndex: 999999, overflowY: 'auto' }}>
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '180px', background: '#029E47', zIndex: 0 }}></div>
        <div style={{ position: 'relative', zIndex: 1, padding: '40px 20px', maxWidth: '700px', margin: '0 auto', fontFamily: 'Poppins, sans-serif', textAlign: 'center' }}>
          {/* Header con Check */}
          <div style={{ marginBottom: '40px' }}>
            <div style={{ marginBottom: '40px' }}>
              <img src="/Logo-blanco.png" alt="Starken" style={{ height: '32px', objectFit: 'contain' }} />
            </div>
          <div style={{ width: '80px', height: '80px', background: 'white', borderRadius: '50%', border: '4px solid #029E47', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
            <svg viewBox="0 0 24 24" width="40" height="40" stroke="#029E47" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h2 style={{ color: '#303030', marginTop: '24px', fontSize: '24px', fontWeight: 600 }}>Pago exitoso</h2>
        </div>

        {/* Tarjeta Resumen */}
        <div style={{ background: 'white', border: '1px solid #eaeaea', borderRadius: '12px', padding: '32px', textAlign: 'left', boxShadow: '0 4px 20px rgba(0,0,0,0.04)', marginBottom: '40px' }}>
          <div style={{ fontWeight: 600, color: '#303030', marginBottom: '16px', fontSize: '16px' }}>Resumen</div>
          
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
            <div style={{ fontSize: '15px', color: '#5A6A62' }}>N° OF {ofNumber}</div>
            <button style={{ background: 'none', border: 'none', color: '#008ba3', fontWeight: 600, cursor: 'pointer', fontSize: '14px', textDecoration: 'underline' }}>
              Descargar Etiquetas ↓
            </button>
          </div>

          <div style={{ borderTop: '1px solid #eaeaea', borderBottom: '1px solid #eaeaea', padding: '16px 0', marginBottom: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#5A6A62' }}>
              <span>Código de transacción</span>
              <span style={{ color: '#303030' }}>1065894120510</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#5A6A62' }}>
              <span>Fecha de pago</span>
              <span style={{ color: '#303030' }}>{new Date().toLocaleDateString('es-CL')}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 700, color: '#303030', fontSize: '16px' }}>Total pagado</span>
            <span style={{ fontWeight: 700, color: '#303030', fontSize: '18px' }}>${total.toLocaleString('es-CL')}</span>
          </div>
        </div>

        {/* Feedback */}
        <div style={{ marginBottom: '40px' }}>
          <div style={{ fontSize: '16px', fontWeight: 600, color: '#5A6A62', marginBottom: '24px' }}>¿Qué tan fácil te resultó cotizar y emitir tu envío sin registrarte?</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '24px' }}>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', transition: 'transform 0.2s', padding: '0' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
              <img src="/icono-triste.png" alt="Malo" style={{ width: '56px', height: '56px', mixBlendMode: 'multiply' }} />
            </button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', transition: 'transform 0.2s', padding: '0' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
              <img src="/icono-neutro.png" alt="Regular" style={{ width: '56px', height: '56px', mixBlendMode: 'multiply' }} />
            </button>
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', transition: 'transform 0.2s', padding: '0' }} onMouseOver={e => e.currentTarget.style.transform = 'scale(1.1)'} onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
              <img src="/icono-feliz.png" alt="Bueno" style={{ width: '56px', height: '56px', mixBlendMode: 'multiply' }} />
            </button>
          </div>
        </div>

        {/* Boton */}
        <button 
          onClick={() => window.location.reload()} 
          style={{ background: '#4a4a4a', color: 'white', border: 'none', padding: '14px 48px', borderRadius: '6px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
        >
          Realizar otro envío
        </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cotizador-page">
      {paymentStatus === 'PROCESSING' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.9)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '4px solid #f3f3f3', borderTop: '4px solid #029E47', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '20px' }}></div>
          <h3 style={{ color: '#303030' }}>Procesando tu pago en Webpay...</h3>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}
      <div className="cotizador-header">
        <h1>{isLoggedIn && currentStep === 3 ? 'Enviar' : 'Cotiza'}</h1>
        <p>Calcula y realiza tu envío de forma rápida y sencilla.</p>
      </div>

      {/* Indicador de Pasos */}
      <div className="stepper-container">
        <button 
          className={`step-item ${currentStep === 1 ? 'active' : ''} ${currentStep > 1 ? 'completed' : ''}`}
          onClick={() => setCurrentStep(1)}
        >
          <div className="step-number">1</div>
          <div className="step-label">Envío</div>
        </button>
        <div className={`step-divider ${currentStep > 1 ? 'completed' : ''}`} />
        <button 
          className={`step-item ${currentStep === 2 ? 'active' : ''} ${currentStep > 2 ? 'completed' : ''}`}
          onClick={() => setCurrentStep(2)}
          disabled={!isCalculated}
        >
          <div className="step-number">2</div>
          <div className="step-label">Valores</div>
        </button>
        <div className={`step-divider ${currentStep > 2 ? 'completed' : ''}`} />
        <button 
          className={`step-item ${currentStep === 3 ? 'active' : ''}`}
          onClick={() => setCurrentStep(3)}
          disabled={!isEmitting}
        >
          <div className="step-number">3</div>
          <div className="step-label">Emisión</div>
        </button>
      </div>

      {currentStep === 1 && (
        <div className="cotizador-card fade-in">
        
        <div className="step-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '2px solid #f0f0f0', paddingBottom: '8px' }}>
          <h3 className="step-title" style={{ margin: 0, border: 'none', padding: 0 }}>Envío</h3>
          
          <div className="pago-toggle-section" style={{ width: 'auto', maxWidth: '400px' }}>
            <div className="segmented-button-container" style={{ height: '36px', width: '360px' }}>
              <button 
                className={`seg-btn ${clientType === 'persona' ? 'active' : ''}`}
                onClick={() => setClientType('persona')}
              >
                Tarifa Personas
              </button>
              <button 
                className={`seg-btn ${clientType === 'partner' ? 'active' : ''}`}
                onClick={() => setClientType('partner')}
              >
                Tarifa Somos Partner
              </button>
            </div>
          </div>
        </div>

        
        {/* Fila 1: Origen y Destino */}
        <div className="grid-2-cols">
          <AutocompleteInput 
            label="Origen" 
            placeholder="Ciudad de origen" 
            value={origen} 
            onChange={(val, lat, lng) => { 
              setOrigen(val); 
              setErrors((prev) => ({ ...prev, origen: null })); 
              if (lat && lng) {
                setOrigenCoords([lat, lng]);
              }
            }} 
            error={errors.origen}
          />
          <AutocompleteInput 
            label="Destino" 
            placeholder="Ciudad de destino" 
            value={destino} 
            onChange={(val, lat, lng) => { 
              setDestino(val); 
              setErrors((prev) => ({ ...prev, destino: null })); 
              if (lat && lng) {
                setDestinoCoords([lat, lng]);
              }
            }} 
            error={errors.destino}
          />
        </div>

        {/* Fila 2: Valor Declarado y Tallas */}
        <div className="grid-2-cols">
          <div className="input-group">
            <label>Valor declarado (CLP)</label>
            <div className="valor-input-container">
              <span className="currency-symbol">$</span>
              <input 
                type="text" 
                className={`form-input valor-input ${errors.valorDeclarado ? 'input-error' : ''}`}
                placeholder="0"
                value={valorDeclarado}
                onChange={(e) => { handleValorChange(e); setErrors({...errors, valorDeclarado: null}); }}
              />
            </div>
            {errors.valorDeclarado && <span className="input-microcopy error">{errors.valorDeclarado}</span>}
          </div>
          <div className="input-group">
            <label>Selección de Tallas</label>
            <CustomSelect 
              options={tallasOptions} 
              value={talla} 
              onChange={(val) => {
                setTalla(val);
                setIsCalculated(false);
                setErrors({...errors, talla: null});
              }} 
              placeholder="Elige una talla..."
            />
            {errors.talla && <span className="input-microcopy error">{errors.talla}</span>}
          </div>
        </div>

        {/* Fila Opcional: RUT del Partner (Solo cuando es Partner) */}
        {clientType === 'partner' && (
          <div className="grid-2-cols fade-in" style={{ marginBottom: '20px' }}>
            <div className="input-group">
              <label>RUT del Partner</label>
              <input 
                type="text" 
                className={`form-input ${errors.rutPartner ? 'input-error' : ''}`}
                placeholder="12.345.678-9"
                value={rutPartner}
                maxLength={12}
                onChange={(e) => {
                  setRutPartner(formatRut(e.target.value));
                  setErrors({...errors, rutPartner: null});
                }}
              />
              {errors.rutPartner && <span className="input-microcopy error">{errors.rutPartner}</span>}
              <span className="input-microcopy" style={{ fontSize: '12px', color: '#666', fontStyle: 'italic', marginTop: '6px' }}>
                💡 Ingresa tu RUT registrado para validar tus tarifas preferenciales de Somos Partner.
              </span>
            </div>
            <div></div> {/* Columna vacía para mantener el diseño en grid de 2 columnas */}
          </div>
        )}

        {showWarning && (
          <div className="warning-banner compact">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
            <p>Valor {'>'} $50.000 requiere adjuntar número de boleta o factura al despachar.</p>
          </div>
        )}

        {/* Fila 3: 4 Inputs de 2 en 2 */}
        {talla === 'CUSTOM' && (
          <div className="custom-dimensions-2x2 fade-in">
            <div className="dim-input">
              <label>Largo (cm)</label>
              <input type="text" className={`form-input ${errors.largo ? 'input-error' : ''}`} placeholder="0" value={largo} onChange={(e) => { handleNumberChange(setLargo)(e); setErrors({...errors, largo: null}); }} />
              {errors.largo && <span className="input-microcopy error">{errors.largo}</span>}
            </div>
            <div className="dim-input">
              <label>Alto (cm)</label>
              <input type="text" className={`form-input ${errors.alto ? 'input-error' : ''}`} placeholder="0" value={alto} onChange={(e) => { handleNumberChange(setAlto)(e); setErrors({...errors, alto: null}); }} />
              {errors.alto && <span className="input-microcopy error">{errors.alto}</span>}
            </div>
            <div className="dim-input">
              <label>Ancho (cm)</label>
              <input type="text" className={`form-input ${errors.ancho ? 'input-error' : ''}`} placeholder="0" value={ancho} onChange={(e) => { handleNumberChange(setAncho)(e); setErrors({...errors, ancho: null}); }} />
              {errors.ancho && <span className="input-microcopy error">{errors.ancho}</span>}
            </div>
            <div className="dim-input">
              <label>Peso (kg)</label>
              <input type="text" className={`form-input ${errors.peso ? 'input-error' : ''}`} placeholder="0" value={peso} onChange={(e) => { handleNumberChange(setPeso)(e); setErrors({...errors, peso: null}); }} />
              {errors.peso && <span className="input-microcopy error">{errors.peso}</span>}
            </div>
          </div>
        )}

        <div className="action-section right-align mt-4">
          <button 
            className="btn-calcular ready" 
            onClick={handleCalcular}
          >
            Cotizar tarifas
          </button>
        </div>
      </div>
      )}

      {/* Resultados Compactos */}
      {currentStep === 2 && isCalculated && (
        <div className="resultados-compact cotizador-card fade-in" style={{ marginTop: '40px' }}>
          
          <div className="step-header">
            <h3 className="step-title">Valores de envíos</h3>
          </div>

          {clientType === 'partner' && (
            <div className="partner-discount-badge fade-in" style={{
              background: '#e6f4ea',
              border: '1px solid #34a853',
              borderRadius: '8px',
              padding: '12px 16px',
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              marginBottom: '20px'
            }}>
              <span style={{ fontSize: '20px' }}>🏷️</span>
              <div style={{ textAlign: 'left' }}>
                <strong style={{ color: '#137333', display: 'block', fontSize: '14px' }}>Tarifa Preferencial Somos Partner</strong>
                <span style={{ color: '#137333', fontSize: '13px' }}>
                  Categoría: <strong>Colina</strong> (10% de descuento adicional aplicado a todos los valores).
                </span>
              </div>
            </div>
          )}

          <div className="results-payment-toggle">
            <p className="payment-intro-text">
              Selecciona el método de pago más conveniente para ti.
            </p>
            <div className="pago-toggle-section">
              <div className="segmented-button-container">
                <button 
                  className={`seg-btn ${isPagado ? 'active' : ''}`}
                  onClick={() => setIsPagado(true)}
                >
                  Envía pagado
                  <span className="eco-ribbon">✨ Más económico</span>
                </button>
                <button 
                  className={`seg-btn ${!isPagado ? 'active' : ''}`}
                  onClick={() => setIsPagado(false)}
                >
                  Pendiente de pago
                </button>
              </div>
            </div>
          </div>

          <div className="tarifas-row">
            <div 
              className={`tarifa-mini-card ${selectedTarifa === 'economico' ? 'selected' : ''}`}
              onClick={() => setSelectedTarifa('economico')}
            >
              <span className="badge">Económico</span>
              <h4>Retiro en Agencia</h4>
              {renderCardPrice(isPagado ? 3450 : 4100)}
              <p className="time">2 a 3 días hábiles</p>
            </div>

            <div 
              className={`tarifa-mini-card ${selectedTarifa === 'normal' ? 'selected' : ''}`}
              onClick={() => setSelectedTarifa('normal')}
            >
              <span className="badge green">Recomendado</span>
              <h4>Normal Domicilio</h4>
              {renderCardPrice(isPagado ? 4200 : 4900)}
              <p className="time">2 a 3 días hábiles</p>
            </div>

            <div 
              className={`tarifa-mini-card ${selectedTarifa === 'express' ? 'selected' : ''}`}
              onClick={() => setSelectedTarifa('express')}
            >
              <span className="badge orange">Express</span>
              <h4>Express Domicilio</h4>
              {renderCardPrice(isPagado ? 6800 : 7500)}
              <p className="time">Día hábil siguiente</p>
            </div>
          </div>

          {clientType !== 'partner' && (
            <div className="partner-strip custom-purple">
              <div className="partner-content">
                <img src="/logo-sp.png" alt="Somos Partner" className="partner-logo" />
                <p>Únete gratis y obtén tarifas preferenciales para tu emprendimiento.</p>
              </div>
              <button className="btn-partner-purple">
                Unirme gratis
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                  <polyline points="12 5 19 12 12 19"></polyline>
                </svg>
              </button>
            </div>
          )}

          {/* CTA Section */}
          <div className="final-actions-compact mt-4 fade-in">
            {isLoggedIn ? (
              <button className="btn-primary-compact" onClick={handleEmision}>Enviar</button>
            ) : (
              <button className="btn-primary-compact" onClick={() => navigate('/login', {
                state: {
                  fromCotizar: true,
                  cotizarState: {
                    origen,
                    destino,
                    valorDeclarado,
                    talla,
                    largo,
                    alto,
                    ancho,
                    peso,
                    clientType,
                    rutPartner,
                    isPagado,
                    isCalculated,
                    selectedTarifa
                  }
                }
              })}>Iniciar sesión y enviar</button>
            )}
          </div>
        </div>
      )}

      {/* Flujo de Emisión (Invitado) */}
      {currentStep === 3 && isEmitting && (
        <div className="cotizador-card fade-in" style={{ marginTop: '32px' }}>
          <div className="step-header" style={{ marginBottom: '32px' }}>
            <h3 className="step-title">Datos de Emisión</h3>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Remitente */}
            <div className="emision-section">
              <h4 className="step-title" style={{ color: '#303030', borderBottom: '1px solid #eaeaea', paddingBottom: '8px', marginBottom: '16px', textTransform: 'none', fontWeight: 500 }}>Datos del remitente</h4>
              <div className="grid-2-cols">
                <div className="input-group">
                  <label>RUT</label>
                  <input 
                    type="text" 
                    className={`form-input ${emisionErrors.rutRemitente ? 'input-error' : ''}`} 
                    placeholder="12.345.678-9"
                    value={rutRemitente}
                    maxLength={12}
                    onChange={(e) => {
                      setRutRemitente(formatRut(e.target.value));
                      setEmisionErrors((prev) => ({ ...prev, rutRemitente: null }));
                    }}
                  />
                  {emisionErrors.rutRemitente && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.rutRemitente}</span>}
                </div>
                <div className="input-group">
                  <label>Nombre completo</label>
                  <input 
                    type="text" 
                    className={`form-input ${emisionErrors.nombreRemitente ? 'input-error' : ''}`} 
                    placeholder="Ej: Juan Pérez"
                    value={nombreRemitente}
                    onChange={(e) => {
                      setNombreRemitente(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, nombreRemitente: null }));
                    }}
                  />
                  {emisionErrors.nombreRemitente && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.nombreRemitente}</span>}
                </div>
                <div className="input-group">
                  <label>Correo electrónico</label>
                  <input 
                    type="email" 
                    className={`form-input ${emisionErrors.emailRemitente ? 'input-error' : ''}`} 
                    placeholder="correo@ejemplo.com"
                    value={emailRemitente}
                    onChange={(e) => {
                      setEmailRemitente(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, emailRemitente: null }));
                    }}
                  />
                  {emisionErrors.emailRemitente && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.emailRemitente}</span>}
                </div>
                <div className="input-group">
                  <label>Teléfono</label>
                  <input 
                    type="tel" 
                    className={`form-input ${emisionErrors.telefonoRemitente ? 'input-error' : ''}`} 
                    placeholder="+56 9 1234 5678"
                    value={telefonoRemitente}
                    onChange={(e) => {
                      setTelefonoRemitente(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, telefonoRemitente: null }));
                    }}
                  />
                  {emisionErrors.telefonoRemitente && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.telefonoRemitente}</span>}
                </div>
              </div>
            </div>

            {/* Destinatario */}
            <div className="emision-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eaeaea', paddingBottom: '8px', marginBottom: '16px', position: 'relative' }}>
                <h4 className="step-title" style={{ color: '#303030', margin: 0, border: 'none', padding: 0, textTransform: 'none', fontWeight: 500 }}>Datos del destinatario</h4>
                {isLoggedIn && (
                  <div style={{ position: 'relative' }}>
                    <button 
                      type="button" 
                      onClick={() => setShowFavDropdown(!showFavDropdown)}
                      className="btn-primary-compact"
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '8px 16px',
                        borderRadius: '6px'
                      }}
                    >
                      Favoritos
                      <svg 
                        viewBox="0 0 24 24" 
                        width="14" 
                        height="14" 
                        stroke="currentColor" 
                        strokeWidth="2.5" 
                        fill="none" 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        style={{ 
                          transition: 'transform 0.2s', 
                          transform: showFavDropdown ? 'rotate(180deg)' : 'rotate(0deg)',
                          flexShrink: 0
                        }}
                      >
                        <polyline points="6 9 12 15 18 9"></polyline>
                      </svg>
                    </button>
                    {showFavDropdown && (
                      <div className="fade-in" style={{
                        position: 'absolute',
                        right: 0,
                        top: '38px',
                        background: 'white',
                        border: '1px solid #ccc',
                        borderRadius: '8px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        zIndex: 100,
                        width: '240px',
                        maxHeight: '300px',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          overflowY: 'auto',
                          flex: 1,
                          display: 'flex',
                          flexDirection: 'column',
                          padding: '8px 0'
                        }}>
                          {favoritos.map(fav => (
                            <button
                              key={fav.id}
                              type="button"
                              onClick={() => {
                                setNombreDestinatario(fav.nombre);
                                setRutDestinatario(fav.rut);
                                setEmailDestinatario(fav.email);
                                setTelefonoDestinatario(fav.telefono);
                                setShowFavDropdown(false);
                                setEmisionErrors(prev => ({
                                  ...prev,
                                  nombreDestinatario: null,
                                  rutDestinatario: null,
                                  emailDestinatario: null,
                                  telefonoDestinatario: null
                                }));
                              }}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: '8px 16px',
                                textAlign: 'left',
                                fontSize: '13px',
                                cursor: 'pointer',
                                color: '#333',
                                borderBottom: '1px solid #f9f9f9',
                                transition: 'background 0.2s',
                                width: '100%'
                              }}
                              onMouseOver={e => e.currentTarget.style.background = '#f5f5f5'}
                              onMouseOut={e => e.currentTarget.style.background = 'none'}
                            >
                              <div style={{ fontWeight: 600 }}>{fav.nombre}</div>
                              <div style={{ fontSize: '11px', color: '#666' }}>{fav.rut}</div>
                            </button>
                          ))}
                          {favoritos.length === 0 && (
                            <div style={{ padding: '8px 16px', fontSize: '12px', color: '#999' }}>No hay favoritos.</div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setShowFavModal(true);
                            setShowFavDropdown(false);
                          }}
                          style={{
                            background: 'white',
                            border: 'none',
                            padding: '12px 16px',
                            textAlign: 'center',
                            fontSize: '13px',
                            cursor: 'pointer',
                            color: '#029E47',
                            fontWeight: 600,
                            borderTop: '1px solid #eaeaea',
                            flexShrink: 0,
                            width: '100%',
                            transition: 'background 0.2s'
                          }}
                          onMouseOver={e => e.currentTarget.style.background = '#f0fdf4'}
                          onMouseOut={e => e.currentTarget.style.background = 'white'}
                        >
                          Editar lista de favoritos
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="grid-2-cols">
                <div className="input-group">
                  <label>RUT</label>
                  <input 
                    type="text" 
                    className={`form-input ${emisionErrors.rutDestinatario ? 'input-error' : ''}`} 
                    placeholder="12.345.678-9"
                    value={rutDestinatario}
                    maxLength={12}
                    onChange={(e) => {
                      setRutDestinatario(formatRut(e.target.value));
                      setEmisionErrors((prev) => ({ ...prev, rutDestinatario: null }));
                    }}
                  />
                  {emisionErrors.rutDestinatario && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.rutDestinatario}</span>}
                </div>
                <div className="input-group">
                  <label>Nombre completo</label>
                  <input 
                    type="text" 
                    className={`form-input ${emisionErrors.nombreDestinatario ? 'input-error' : ''}`} 
                    placeholder="Ej: María Gómez"
                    value={nombreDestinatario}
                    onChange={(e) => {
                      setNombreDestinatario(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, nombreDestinatario: null }));
                    }}
                  />
                  {emisionErrors.nombreDestinatario && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.nombreDestinatario}</span>}
                </div>

                <div className="input-group">
                  <label>Correo electrónico</label>
                  <input 
                    type="email" 
                    className={`form-input ${emisionErrors.emailDestinatario ? 'input-error' : ''}`} 
                    placeholder="correo@ejemplo.com"
                    value={emailDestinatario}
                    onChange={(e) => {
                      setEmailDestinatario(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, emailDestinatario: null }));
                    }}
                  />
                  {emisionErrors.emailDestinatario && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.emailDestinatario}</span>}
                </div>
                <div className="input-group">
                  <label>Teléfono</label>
                  <input 
                    type="tel" 
                    className={`form-input ${emisionErrors.telefonoDestinatario ? 'input-error' : ''}`} 
                    placeholder="+56 9 1234 5678"
                    value={telefonoDestinatario}
                    onChange={(e) => {
                      setTelefonoDestinatario(e.target.value);
                      setEmisionErrors((prev) => ({ ...prev, telefonoDestinatario: null }));
                    }}
                  />
                  {emisionErrors.telefonoDestinatario && <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '4px', display: 'block' }}>{emisionErrors.telefonoDestinatario}</span>}
                </div>
                
                {isLoggedIn && (
                  <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
                    <button
                      type="button"
                      onClick={handleAgregarFavorito}
                      className="btn-secondary-compact"
                      style={{
                        borderColor: '#029E47',
                        color: '#029E47',
                        background: 'white',
                        fontWeight: 600,
                        transition: 'all 0.2s',
                        borderWidth: '1px',
                        borderStyle: 'solid',
                        padding: '10px 20px',
                        borderRadius: '6px'
                      }}
                      onMouseOver={e => e.currentTarget.style.background = '#f0fdf4'}
                      onMouseOut={e => e.currentTarget.style.background = 'white'}
                    >
                      Agregar a favoritos
                    </button>
                  </div>
                )}
                
                {/* Toggle tipo envío */}
                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label>Tipo de entrega</label>
                  <div className="segmented-button-container" style={{ height: '40px', maxWidth: '400px' }}>
                    <button 
                      className={`seg-btn ${tipoEnvioDestino === 'sucursal' ? 'active' : ''}`}
                      onClick={() => setTipoEnvioDestino('sucursal')}
                    >
                      Envío a sucursal
                    </button>
                    <button 
                      className={`seg-btn ${tipoEnvioDestino === 'domicilio' ? 'active' : ''}`}
                      onClick={() => setTipoEnvioDestino('domicilio')}
                    >
                      Envío a domicilio
                    </button>
                  </div>
                </div>

                {/* Pre-filled Comuna/City removed per user request */}

                <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                  <label>
                    {tipoEnvioDestino === 'sucursal' 
                      ? 'Sucursal de Destino' 
                      : 'Dirección exacta (Calle, Número, Depto)'}
                  </label>
                  {tipoEnvioDestino === 'sucursal' && emisionErrors.sucursalSeleccionada && (
                    <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px', marginBottom: '8px', display: 'block' }}>{emisionErrors.sucursalSeleccionada}</span>
                  )}
                  {tipoEnvioDestino !== 'sucursal' && emisionErrors.domicilioSearchInput && (
                    <span className="input-microcopy error" style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px', marginBottom: '8px', display: 'block' }}>{emisionErrors.domicilioSearchInput}</span>
                  )}
                  {tipoEnvioDestino === 'sucursal' ? (
                    <div className="inline-map-container fade-in">
                      {/* Left Side: Real Map */}
                      <div className="map-visual-section" style={{ zIndex: 0 }}>
                        <MapContainer center={mapCoords} zoom={13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                          <TileLayer
                            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          />
                          {filteredSucursales.map(s => (
                            <Marker key={s.id} position={[s.lat, s.lng]} icon={getCustomPin(s.type)} />
                          ))}
                          <MapUpdater coords={mapCoords} zoom={mapZoom} />
                        </MapContainer>

                        {/* Coordinates Overlay */}
                        <div style={{ 
                          position: 'absolute', 
                          bottom: '12px', 
                          left: '12px', 
                          zIndex: 1000, 
                          background: 'rgba(255,255,255,0.9)', 
                          padding: '6px 12px', 
                          borderRadius: '4px', 
                          boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                          fontSize: '11px',
                          fontFamily: 'monospace',
                          color: '#333',
                          pointerEvents: 'none'
                        }}>
                          Y (Lat): {mapCoords[0].toFixed(5)} | X (Lng): {mapCoords[1].toFixed(5)}
                        </div>
                      </div>

                      {/* Right Side: Branch List Clone */}
                      <div className="map-sidebar-section" style={{ display: 'flex', flexDirection: 'column' }}>
                        {/* Search Input */}
                        <div style={{ padding: '16px', background: 'white', position: 'relative' }}>
                          <div style={{ 
                            display: 'flex', 
                            alignItems: 'center', 
                            border: `2px solid ${isSearchFocused ? '#029E47' : '#ccc'}`, 
                            borderRadius: '6px', 
                            padding: '0 12px', 
                            height: '48px',
                            transition: 'border-color 0.2s ease'
                          }}>
                            <svg viewBox="0 0 24 24" width="18" height="18" stroke="#888" strokeWidth="2" fill="none" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                            <input 
                              type="text" 
                              placeholder="Ingresa comuna, localidad o dirección" 
                              value={searchSucursal}
                              onFocus={() => setIsSearchFocused(true)}
                              onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                              onChange={(e) => setSearchSucursal(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (autocompleteSuggestions.length > 0) {
                                    const first = autocompleteSuggestions[0];
                                    setSearchSucursal(first.title);
                                    if (first.lat && first.lng) {
                                      setMapCoords([first.lat, first.lng]);
                                      setMapZoom(14);
                                    }
                                  } else if (filteredSucursales.length > 0) {
                                    const first = filteredSucursales[0];
                                    setMapCoords([first.lat, first.lng]);
                                    setMapZoom(14);
                                  }
                                  setIsSearchFocused(false);
                                }
                              }}
                              style={{ flex: 1, border: 'none', padding: '0 12px', outline: 'none', fontSize: '14px', color: '#333', background: 'transparent' }}
                            />
                            {searchSucursal && (
                              <svg onClick={() => setSearchSucursal('')} viewBox="0 0 24 24" width="18" height="18" stroke="#888" strokeWidth="2" fill="none" style={{ cursor: 'pointer', flexShrink: 0 }}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            )}
                          </div>

                          {/* Autocomplete Dropdown */}
                          {isSearchFocused && autocompleteSuggestions.length > 0 && (
                            <div style={{ 
                              position: 'absolute', 
                              top: '100%', 
                              left: '16px', 
                              right: '16px', 
                              background: 'white', 
                              border: '1px solid #eaeaea', 
                              borderRadius: '6px', 
                              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                              zIndex: 10,
                              maxHeight: '300px',
                              overflowY: 'auto'
                            }}>
                              {autocompleteSuggestions.map((item, i) => (
                                <div key={i} style={{ 
                                  display: 'flex', 
                                  alignItems: 'center', 
                                  padding: '12px 16px', 
                                  borderBottom: i < autocompleteSuggestions.length - 1 ? '1px solid #eaeaea' : 'none',
                                  cursor: 'pointer'
                                }}
                                onClick={() => {
                                  setSearchSucursal(item.title);
                                  setIsSearchFocused(false);
                                  if (item.lat && item.lng) {
                                    setMapCoords([item.lat, item.lng]);
                                    setMapZoom(14);
                                  }
                                }}>
                                  <div style={{ marginRight: '12px', color: '#666' }}>
                                    {item.icon === 'pin-dot' ? (
                                      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                    ) : (
                                      <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                                    )}
                                  </div>
                                  <div style={{ flex: 1, fontSize: '14px', color: '#333' }}>
                                    {item.title}
                                  </div>
                                  <div style={{ fontSize: '10px', color: '#999', letterSpacing: '0.5px' }}>
                                    {item.type}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        
                        {/* Header Row */}
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #eaeaea', borderTop: '1px solid #eaeaea', background: '#fafafa' }}>
                          <strong style={{ fontSize: '15px', color: '#303030' }}>Todas las sucursales</strong>
                          <span style={{ fontSize: '13px', color: '#888' }}>{filteredSucursales.length} sucursales</span>
                        </div>

                        {/* List */}
                        <div style={{ background: 'white', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto' }}>
                          {filteredSucursales.map(s => (
                            <div 
                              key={s.id} 
                              className={`branch-card ${sucursalSeleccionada === s.name ? 'selected' : ''}`}
                              style={{ 
                                padding: '16px', 
                                cursor: 'pointer', 
                                background: 'white', 
                                borderRadius: '12px', 
                                border: `1px solid ${sucursalSeleccionada === s.name ? '#029E47' : '#eaeaea'}`, 
                                display: 'flex', 
                                gap: '16px', 
                                boxShadow: sucursalSeleccionada === s.name ? '0 0 0 1px #029E47' : 'none'
                              }}
                              onClick={() => {
                                setSucursalSeleccionada(s.name);
                                setMapCoords([s.lat, s.lng]);
                              }}
                            >
                              {/* Icon Image */}
                              <div style={{ width: '48px', height: '48px', flexShrink: 0 }}>
                                <img 
                                  src={s.type === '24/7' ? '/card-247.png' : s.type === 'Puntos Soy Starken' ? '/card-soy-starken.png' : s.type === 'Alianzas' ? '/card-alianzas.png' : '/card-tradicional.png'} 
                                  alt={s.type} 
                                  style={{ width: '100%', height: '100%', objectFit: 'contain' }} 
                                />
                              </div>

                              {/* Info Content */}
                              <div style={{ flex: 1, position: 'relative' }}>
                                {/* Chevron Top Right */}
                                <div style={{ position: 'absolute', right: 0, top: 0, color: '#666' }}>
                                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><polyline points="6 9 12 15 18 9"></polyline></svg>
                                </div>

                                <div style={{ color: '#029E47', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px', marginBottom: '4px' }}>
                                  {s.type}
                                </div>
                                
                                <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a1a1a', marginBottom: '4px', paddingRight: '20px' }}>
                                  {s.name}
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#666', fontSize: '13px', marginBottom: '10px' }}>
                                  <svg viewBox="0 0 24 24" width="14" height="14" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                                  {s.address}
                                </div>
                                
                                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
                                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: s.status === 'ABIERTO AHORA' ? '#029E47' : '#e60000' }}></span>
                                  <strong style={{ color: s.status === 'ABIERTO AHORA' ? '#029E47' : '#e60000', fontWeight: 700 }}>
                                    {s.status}
                                  </strong>
                                  {s.statusText && <span style={{ color: '#666' }}>- {s.statusText}</span>}
                                </div>
                              </div>
                            </div>
                          ))}
                          {filteredSucursales.length === 0 && (
                            <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>No hay resultados.</p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ position: 'relative' }}>
                      <input 
                        type="text" 
                        className={`form-input ${emisionErrors.domicilioSearchInput ? 'input-error' : ''}`}
                        placeholder="Ej: Av. Las Condes 1234, Depto 5"
                        value={domicilioSearchInput}
                        onChange={(e) => {
                          setDomicilioSearchInput(e.target.value);
                          setEmisionErrors((prev) => ({ ...prev, domicilioSearchInput: null }));
                        }}
                        onFocus={() => setIsDomicilioSearchFocused(true)}
                        onBlur={() => setTimeout(() => setIsDomicilioSearchFocused(false), 200)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'Tab') {
                            if (domicilioSuggestions.length > 0) {
                              e.preventDefault();
                              const first = domicilioSuggestions[0];
                              setDomicilioSearchInput(first.title);
                              setDomicilioCoords([first.lat, first.lng]);
                              setActiveModalField('domicilio');
                              updateAddressFromCoords(first.lat, first.lng, 'domicilio');
                              setShowAddressModal(true);
                              setIsDomicilioSearchFocused(false);
                            } else if (domicilioSearchInput.length > 3) {
                              e.preventDefault();
                              // fallback to direct fetch
                              fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(domicilioSearchInput)}&format=json&countrycodes=cl&addressdetails=1&limit=1`)
                                .then(res => res.json())
                                .then(data => {
                                  if (data.length > 0) {
                                    const lat = parseFloat(data[0].lat);
                                    const lng = parseFloat(data[0].lon);
                                    setDomicilioCoords([lat, lng]);
                                    setActiveModalField('domicilio');
                                    updateAddressFromCoords(lat, lng, 'domicilio');
                                    setShowAddressModal(true);
                                  }
                                }).catch(console.error);
                            }
                          }
                        }}
                      />
                      {isDomicilioSearchFocused && domicilioSuggestions.length > 0 && (
                        <div style={{ 
                          position: 'absolute', top: '100%', left: 0, right: 0, background: 'white', 
                          border: '1px solid #eaeaea', borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                          zIndex: 10, maxHeight: '300px', overflowY: 'auto', marginTop: '4px'
                        }}>
                          {domicilioSuggestions.map((item, i) => (
                            <div key={i} 
                              style={{ 
                                display: 'flex', alignItems: 'center', padding: '12px 16px', 
                                borderBottom: i < domicilioSuggestions.length - 1 ? '1px solid #eaeaea' : 'none',
                                cursor: 'pointer'
                              }}
                              onMouseDown={() => {
                                setDomicilioSearchInput(item.title);
                                setIsDomicilioSearchFocused(false);
                                setDomicilioCoords([item.lat, item.lng]);
                                setActiveModalField('domicilio');
                                updateAddressFromCoords(item.lat, item.lng, 'domicilio');
                                setShowAddressModal(true);
                              }}
                            >
                              <div style={{ marginRight: '12px', color: '#666' }}>
                                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                              </div>
                              <div style={{ flex: 1, fontSize: '14px', color: '#333' }}>{item.title}</div>
                              <div style={{ fontSize: '10px', color: '#999', letterSpacing: '0.5px' }}>DIRECCION</div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Resumen de Precios y Cupón Minimalista */}
          <div style={{ marginTop: '32px', borderTop: '2px solid #eaeaea', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '40px' }}>
            
            {/* Detalles de Envío (Izquierda) */}
            <div style={{ flex: '1 1 300px' }}>
              <h4 style={{ color: '#303030', margin: '0 0 16px 0', fontSize: '16px' }}>Detalles de tu envío</h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#5A6A62', fontSize: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginTop: '2px' }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                  <div>
                    <strong>Ruta:</strong> {origen || 'Por definir'} ➔ {destino || 'Por definir'}
                  </div>
                </div>
                
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginTop: '2px' }}><rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect><rect x="9" y="9" width="6" height="6"></rect><line x1="9" y1="1" x2="9" y2="4"></line><line x1="15" y1="1" x2="15" y2="4"></line><line x1="9" y1="20" x2="9" y2="23"></line><line x1="15" y1="20" x2="15" y2="23"></line><line x1="20" y1="9" x2="23" y2="9"></line><line x1="20" y1="14" x2="23" y2="14"></line><line x1="1" y1="9" x2="4" y2="9"></line><line x1="1" y1="14" x2="4" y2="14"></line></svg>
                  <div>
                    <strong>Envío:</strong> {talla === 'CUSTOM' ? `Personalizado (${largo || 0}x${ancho || 0}x${alto || 0}cm, ${peso || 0}kg)` : (talla ? `Talla ${talla}` : 'Por definir')}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginTop: '2px' }}><rect x="1" y="3" width="15" height="13"></rect><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon><circle cx="5.5" cy="18.5" r="2.5"></circle><circle cx="18.5" cy="18.5" r="2.5"></circle></svg>
                  <div>
                    <strong>Entrega:</strong> {tipoEnvioDestino === 'domicilio' ? 'A Domicilio' : 'A Sucursal'}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" style={{ marginTop: '2px' }}><rect x="1" y="4" width="22" height="16" rx="2" ry="2"></rect><line x1="1" y1="10" x2="23" y2="10"></line></svg>
                  <div>
                    <strong>Pago:</strong> {isPagado ? 'Envío Pagado' : 'Por Pagar en destino'}
                  </div>
                </div>
              </div>
            </div>

            {/* Columna Derecha: Ticket y Total */}
            <div style={{ flex: '1 1 350px', maxWidth: '350px' }}>
              {!showCouponInput && !discountCodeApplied ? (
                <div style={{ textAlign: 'right', marginBottom: '16px' }}>
                  <button 
                    onClick={() => setShowCouponInput(true)}
                    style={{ background: 'none', border: 'none', color: '#029E47', fontSize: '14px', fontWeight: 600, cursor: 'pointer', textDecoration: 'underline' }}
                  >
                    ¿Tienes un código de descuento?
                  </button>
                </div>
              ) : (
                <div style={{ marginBottom: '16px' }}>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="Ej: STARKEN20" 
                      value={discountCodeInput}
                      onChange={(e) => {
                        setDiscountCodeInput(e.target.value.toUpperCase());
                        setDiscountError('');
                      }}
                      style={{ textTransform: 'uppercase', padding: '8px 12px', fontSize: '14px', minHeight: 'auto' }}
                    />
                    <button 
                      style={{ background: '#d1fae5', color: '#029E47', border: 'none', borderRadius: '6px', padding: '0 16px', fontWeight: 600, cursor: 'pointer', fontSize: '13px', transition: '0.2s' }}
                      onClick={() => {
                        if (discountCodeInput === 'STARKEN20') {
                          setDiscountCodeApplied('STARKEN20');
                          setDiscountError('');
                          setShowCouponInput(false);
                        } else if (discountCodeInput) {
                          setDiscountCodeApplied('');
                          setDiscountError('Cupón inválido o expirado.');
                        }
                      }}
                    >
                      Aplicar
                    </button>
                  </div>
                  {discountCodeApplied && <p style={{ color: '#029E47', fontSize: '13px', marginTop: '4px', fontWeight: 500, textAlign: 'right' }}>¡Cupón {discountCodeApplied} aplicado!</p>}
                  {discountError && <p style={{ color: '#e53e3e', fontSize: '13px', marginTop: '4px', textAlign: 'right' }}>{discountError}</p>}
                </div>
              )}

              {/* Lista de Precios */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px', fontSize: '14px', color: '#5A6A62' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Envío Base</span>
                  <span>${baseCost.toLocaleString('es-CL')}</span>
                </div>
                
                {domicilioExtra > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Recargo a Domicilio</span>
                    <span>+ ${domicilioExtra.toLocaleString('es-CL')}</span>
                  </div>
                )}
                
                {porPagarExtra > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Recargo Envío Por Pagar</span>
                    <span>+ ${porPagarExtra.toLocaleString('es-CL')}</span>
                  </div>
                )}

                {discountAmount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#029E47', fontWeight: 600 }}>
                    <span>Descuento ({discountCodeApplied})</span>
                    <span>- ${discountAmount.toLocaleString('es-CL')}</span>
                  </div>
                )}
                
                {partnerDiscount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#029E47', fontWeight: 600 }}>
                    <span>Descuento Somos Partner (Colina)</span>
                    <span>- ${partnerDiscount.toLocaleString('es-CL')}</span>
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid #eaeaea', paddingTop: '16px', marginBottom: '16px' }}>
                <span style={{ fontSize: '16px', fontWeight: 600, color: '#303030' }}>Total a Pagar</span>
                <span style={{ fontSize: '22px', fontWeight: 700, color: '#029E47' }}>${total.toLocaleString('es-CL')}</span>
              </div>

              <button 
                className="btn-calcular ready" 
                onClick={() => {
                  const errorsObj = {};
                  
                  // Validate Remitente
                  if (!rutRemitente) {
                    errorsObj.rutRemitente = 'Ingresa el RUT del remitente';
                  } else if (!validateRut(rutRemitente)) {
                    errorsObj.rutRemitente = 'El RUT ingresado es incorrecto';
                  }
                  
                  if (!nombreRemitente) {
                    errorsObj.nombreRemitente = 'Ingresa el nombre del remitente';
                  } else if (nombreRemitente.trim().length < 3) {
                    errorsObj.nombreRemitente = 'El nombre debe tener al menos 3 caracteres';
                  }
                  
                  if (!emailRemitente) {
                    errorsObj.emailRemitente = 'Ingresa el correo del remitente';
                  } else if (!validateEmail(emailRemitente)) {
                    errorsObj.emailRemitente = 'El correo electrónico no es válido';
                  }
                  
                  if (!telefonoRemitente) {
                    errorsObj.telefonoRemitente = 'Ingresa el teléfono del remitente';
                  } else if (!validatePhone(telefonoRemitente)) {
                    errorsObj.telefonoRemitente = 'El teléfono no es válido (9 a 12 dígitos)';
                  }
                  
                  // Validate Destinatario
                  if (!rutDestinatario) {
                    errorsObj.rutDestinatario = 'Ingresa el RUT del destinatario';
                  } else if (!validateRut(rutDestinatario)) {
                    errorsObj.rutDestinatario = 'El RUT ingresado es incorrecto';
                  }
                  
                  if (!nombreDestinatario) {
                    errorsObj.nombreDestinatario = 'Ingresa el nombre del destinatario';
                  } else if (nombreDestinatario.trim().length < 3) {
                    errorsObj.nombreDestinatario = 'El nombre debe tener al menos 3 caracteres';
                  }
                  
                  if (!emailDestinatario) {
                    errorsObj.emailDestinatario = 'Ingresa el correo del destinatario';
                  } else if (!validateEmail(emailDestinatario)) {
                    errorsObj.emailDestinatario = 'El correo electrónico no es válido';
                  }
                  
                  if (!telefonoDestinatario) {
                    errorsObj.telefonoDestinatario = 'Ingresa el teléfono del destinatario';
                  } else if (!validatePhone(telefonoDestinatario)) {
                    errorsObj.telefonoDestinatario = 'El teléfono no es válido (9 a 12 dígitos)';
                  }
                  
                  // Destination option check
                  if (tipoEnvioDestino === 'sucursal' && !sucursalSeleccionada) {
                    errorsObj.sucursalSeleccionada = 'Por favor selecciona una sucursal en el mapa.';
                  }
                  if (tipoEnvioDestino === 'domicilio' && !domicilioSearchInput) {
                    errorsObj.domicilioSearchInput = 'Por favor ingresa la dirección de domicilio.';
                  }
                  
                  setEmisionErrors(errorsObj);
                  
                  if (Object.keys(errorsObj).length > 0) {
                    alert('Por favor corrige los errores en el formulario de emisión antes de pagar.');
                    return;
                  }
                  
                  setPaymentStatus('PROCESSING');
                  setTimeout(() => {
                    setOfNumber(Math.floor(Math.random() * 900000000) + 100000000);
                    setPaymentStatus('SUCCESS');
                  }, 2000);
                }}
                style={{ width: '100%' }}
              >
                Ir a Pagar
              </button>
            </div>
          </div>
        </div>
      )}


      {/* Address Confirmation Modal */}
      {showAddressModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }}>
            
            <div style={{ padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eaeaea' }}>
              <h3 style={{ margin: 0, fontSize: '15px', color: '#303030', fontWeight: 600 }}>
                {activeModalField === 'origen' ? 'Confirma el Origen' : activeModalField === 'destino' ? 'Confirma el Destino' : 'Confirma la dirección'}
              </h3>
              <button onClick={() => setShowAddressModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}>
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>

            <div style={{ padding: '16px' }}>
              {/* Banner informativo (sin fondo verde claro) */}
              <div style={{ display: 'flex', gap: '8px', marginBottom: '12px', alignItems: 'center' }}>
                <svg viewBox="0 0 24 24" width="16" height="16" stroke="#029E47" strokeWidth="2.5" fill="none" style={{ flexShrink: 0 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                <span style={{ color: '#029E47', fontWeight: 600, fontSize: '12.5px' }}>
                  {activeModalField === 'origen' ? 'Puedes arrastrar el pin para ajustar el origen si es necesario' : activeModalField === 'destino' ? 'Puedes arrastrar el pin para ajustar el destino si es necesario' : 'Puedes arrastrar el pin para ajustar la dirección si es necesario'}
                </span>
              </div>

              {/* Fila: Buscador Maps y Ver en Google Maps colocados verticalmente para mayor compactación */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                <div style={{ position: 'relative', width: '100%' }}>
                  <input 
                    type="text" 
                    placeholder="Ingresa link de Google Maps o la dirección exacta"
                    value={googleMapsInput}
                    onChange={(e) => setGoogleMapsInput(e.target.value)}
                    style={{ 
                      border: 'none',
                      borderBottom: '2px solid #ccc',
                      borderRadius: '0', 
                      paddingRight: '40px', 
                      paddingLeft: '4px',
                      height: '38px', 
                      fontSize: '12.5px', 
                      boxSizing: 'border-box',
                      outline: 'none',
                      width: '100%',
                      background: 'transparent',
                      transition: 'border-color 0.2s'
                    }}
                    onFocus={(e) => e.target.style.borderBottomColor = '#029E47'}
                    onBlur={(e) => e.target.style.borderBottomColor = '#ccc'}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleImportGoogleMaps();
                    }}
                  />
                  <svg 
                    onClick={handleImportGoogleMaps}
                    viewBox="0 0 24 24" 
                    width="18" 
                    height="18" 
                    stroke="#029E47" 
                    strokeWidth="2.5" 
                    fill="none" 
                    style={{ position: 'absolute', right: '4px', top: '50%', transform: 'translateY(-50%)', cursor: 'pointer' }}
                  >
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </div>
                
                <a 
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(domicilioSearchInput || domicilioText)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ 
                    alignSelf: 'flex-start',
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    gap: '6px', 
                    fontSize: '11.5px', 
                    fontWeight: 600, 
                    color: '#303030', 
                    textDecoration: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <img src="/pin-maps.png" alt="Google Maps" style={{ width: '14px', height: '17px', objectFit: 'contain' }} />
                  Ver en Google Maps
                </a>
              </div>

              {/* Mapa */}
              <div style={{ height: '220px', width: '100%', borderRadius: '8px', overflow: 'hidden', border: '1px solid #eaeaea', marginBottom: '12px', position: 'relative' }}>
                <MapContainer center={domicilioCoords} zoom={activeModalField === 'domicilio' ? 16 : 13} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                  <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                  <Marker 
                    position={domicilioCoords} 
                    draggable={true} 
                    eventHandlers={{
                      dragend: (e) => {
                        const marker = e.target;
                        const position = marker.getLatLng();
                        setDomicilioCoords([position.lat, position.lng]);
                        updateAddressFromCoords(position.lat, position.lng, activeModalField);
                      }
                    }}
                    icon={L.icon({ iconUrl: '/pin-domicilio.png', iconSize: [32, 42], iconAnchor: [16, 42] })}
                  />
                  <MapUpdater coords={domicilioCoords} zoom={activeModalField === 'domicilio' ? 16 : 13} />
                </MapContainer>

                {/* Coordinates Overlay */}
                <div style={{ 
                  position: 'absolute', 
                  bottom: '10px', 
                  left: '10px', 
                  zIndex: 1000, 
                  background: 'rgba(255,255,255,0.9)', 
                  padding: '4px 8px', 
                  borderRadius: '4px', 
                  boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                  fontSize: '11px',
                  fontFamily: 'monospace',
                  color: '#333',
                  pointerEvents: 'none'
                }}>
                  Y (Lat): {domicilioCoords[0].toFixed(5)} | X (Lng): {domicilioCoords[1].toFixed(5)}
                </div>
              </div>

              {/* Fila: Dirección formateada (Izquierda) + Código Postal (Derecha) */}
              {(() => {
                const addressParts = domicilioText.split(',');
                const firstLine = addressParts.slice(0, 2).join(',').trim();
                const secondLine = addressParts.slice(2).join(',').trim();
                return (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <svg viewBox="0 0 24 24" width="20" height="20" stroke="#333" strokeWidth="2" fill="none" style={{ flexShrink: 0 }}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                      <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column' }}>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#303030', lineHeight: '1.3' }}>
                          {firstLine || domicilioText}
                        </span>
                        {secondLine && (
                          <span style={{ fontSize: '12px', color: '#666', lineHeight: '1.3' }}>
                            {secondLine}
                          </span>
                        )}
                      </div>
                    </div>

                    {modalPostcode && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <svg viewBox="0 0 24 24" width="18" height="18" stroke="#333" strokeWidth="2" fill="none" style={{ flexShrink: 0 }}><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
                        <span style={{ fontSize: '13px', color: '#303030', fontWeight: 600 }}>Código Postal:</span>
                        <span style={{ 
                          background: '#e0f2fe', 
                          color: '#0369a1', 
                          padding: '3px 8px', 
                          borderRadius: '4px', 
                          fontWeight: 700, 
                          fontSize: '12px'
                        }}>
                          {modalPostcode}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>

            {/* Footer de Botones */}
            <div style={{ padding: '0px 16px 16px 16px', display: 'flex', justifyContent: 'flex-end', background: 'white' }}>
              <div style={{ display: 'flex', gap: '20px' }}>
                <button 
                  onClick={() => setShowAddressModal(false)} 
                  style={{ padding: '10px 24px', borderRadius: '6px', background: '#dcfce7', color: '#029E47', fontWeight: 600, border: 'none', cursor: 'pointer', transition: '0.2s' }}
                >
                  Omitir
                </button>
                <button 
                  onClick={() => {
                    if (activeModalField === 'origen') {
                      setOrigen(domicilioText);
                      setOrigenCoords(domicilioCoords);
                    } else if (activeModalField === 'destino') {
                      setDestino(domicilioText);
                      setDestinoCoords(domicilioCoords);
                    } else {
                      setDomicilioSearchInput(domicilioText);
                    }
                    setShowAddressModal(false);
                  }} 
                  style={{ padding: '10px 24px', borderRadius: '6px', background: '#029E47', color: 'white', fontWeight: 600, border: 'none', cursor: 'pointer', transition: '0.2s' }}
                >
                  {activeModalField === 'origen' || activeModalField === 'destino' ? 'Guardar ubicación' : 'Guardar dirección'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Favorites List Modal */}
      {showFavModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '500px', padding: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eaeaea', paddingBottom: '12px', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '16px', color: '#303030', fontWeight: 600 }}>
                {favFormMode === 'list' ? 'Editar Lista de Favoritos' : favFormMode === 'add' ? 'Agregar Destinatario' : 'Modificar Destinatario'}
              </h3>
              <button 
                onClick={() => {
                  setShowFavModal(false);
                  setFavFormMode('list');
                }} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}
              >
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
              </button>
            </div>
            
            {favFormMode === 'list' ? (
              <>
                <button 
                  type="button" 
                  onClick={handleOpenAddFav}
                  style={{
                    alignSelf: 'flex-start',
                    background: '#029E47',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 16px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    marginBottom: '16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>+ Agregar Destinatario</span>
                </button>

                {/* List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '260px' }}>
                  {favoritos.slice((favPage - 1) * 5, favPage * 5).map(fav => (
                    <div key={fav.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 12px', border: '1px solid #eee', borderRadius: '8px' }}>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontWeight: 600, color: '#333', fontSize: '13.5px' }}>{fav.nombre}</div>
                        <div style={{ fontSize: '11px', color: '#666' }}>RUT: {fav.rut} | Tel: {fav.telefono}</div>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          type="button" 
                          onClick={() => handleOpenEditFav(fav)}
                          style={{ background: 'none', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', cursor: 'pointer', color: '#555' }}
                        >
                          Modificar
                        </button>
                        <button 
                          type="button" 
                          onClick={() => {
                            setFavoritos(prev => prev.filter(f => f.id !== fav.id));
                          }}
                          style={{ background: 'none', border: '1px solid #e53e3e', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', cursor: 'pointer', color: '#e53e3e' }}
                        >
                          Eliminar
                        </button>
                      </div>
                    </div>
                  ))}
                  {favoritos.length === 0 && (
                    <div style={{ padding: '20px', color: '#999', fontSize: '13px', textAlign: 'center' }}>No tienes destinatarios favoritos.</div>
                  )}
                </div>

                {/* Pagination */}
                {favoritos.length > 5 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '16px', alignItems: 'center' }}>
                    <button 
                      disabled={favPage === 1}
                      onClick={() => setFavPage(prev => Math.max(prev - 1, 1))}
                      style={{ background: 'none', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', cursor: favPage === 1 ? 'not-allowed' : 'pointer', opacity: favPage === 1 ? 0.5 : 1 }}
                    >
                      Anterior
                    </button>
                    <span style={{ fontSize: '12px', fontWeight: 600 }}>Pág {favPage} de {Math.ceil(favoritos.length / 5)}</span>
                    <button 
                      disabled={favPage === Math.ceil(favoritos.length / 5)}
                      onClick={() => setFavPage(prev => Math.min(prev + 1, Math.ceil(favoritos.length / 5)))}
                      style={{ background: 'none', border: '1px solid #ccc', borderRadius: '4px', padding: '4px 8px', fontSize: '11px', cursor: favPage === Math.ceil(favoritos.length / 5) ? 'not-allowed' : 'pointer', opacity: favPage === Math.ceil(favoritos.length / 5) ? 0.5 : 1 }}
                    >
                      Siguiente
                    </button>
                  </div>
                )}

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid #eaeaea', paddingTop: '12px' }}>
                  <button 
                    onClick={() => setShowFavModal(false)}
                    style={{ padding: '8px 16px', borderRadius: '4px', background: '#ccc', border: 'none', color: '#333', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Cerrar
                  </button>
                </div>
              </>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>Nombre completo</label>
                  <input 
                    type="text" 
                    className={`form-input ${favFormErrors.nombre ? 'input-error' : ''}`}
                    value={favFormNombre}
                    onChange={(e) => {
                      setFavFormNombre(e.target.value);
                      setFavFormErrors(prev => ({ ...prev, nombre: null }));
                    }}
                    placeholder="Ej: Juan Pérez"
                    style={{ height: '38px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '6px', padding: '0 12px', boxSizing: 'border-box', width: '100%' }}
                  />
                  {favFormErrors.nombre && <span style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px' }}>{favFormErrors.nombre}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>RUT</label>
                  <input 
                    type="text" 
                    className={`form-input ${favFormErrors.rut ? 'input-error' : ''}`}
                    value={favFormRut}
                    onChange={(e) => {
                      setFavFormRut(formatRut(e.target.value));
                      setFavFormErrors(prev => ({ ...prev, rut: null }));
                    }}
                    placeholder="Ej: 12.345.678-k"
                    maxLength={12}
                    style={{ height: '38px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '6px', padding: '0 12px', boxSizing: 'border-box', width: '100%' }}
                  />
                  {favFormErrors.rut && <span style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px' }}>{favFormErrors.rut}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>Correo electrónico</label>
                  <input 
                    type="email" 
                    className={`form-input ${favFormErrors.email ? 'input-error' : ''}`}
                    value={favFormEmail}
                    onChange={(e) => {
                      setFavFormEmail(e.target.value);
                      setFavFormErrors(prev => ({ ...prev, email: null }));
                    }}
                    placeholder="Ej: juan@email.com"
                    style={{ height: '38px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '6px', padding: '0 12px', boxSizing: 'border-box', width: '100%' }}
                  />
                  {favFormErrors.email && <span style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px' }}>{favFormErrors.email}</span>}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', textAlign: 'left' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>Teléfono</label>
                  <input 
                    type="text" 
                    className={`form-input ${favFormErrors.telefono ? 'input-error' : ''}`}
                    value={favFormTelefono}
                    onChange={(e) => {
                      setFavFormTelefono(e.target.value.replace(/\D/g, ''));
                      setFavFormErrors(prev => ({ ...prev, telefono: null }));
                    }}
                    placeholder="Ej: 912345678"
                    maxLength={12}
                    style={{ height: '38px', fontSize: '13px', border: '1px solid #ccc', borderRadius: '6px', padding: '0 12px', boxSizing: 'border-box', width: '100%' }}
                  />
                  {favFormErrors.telefono && <span style={{ color: '#e53e3e', fontSize: '11px', marginTop: '2px' }}>{favFormErrors.telefono}</span>}
                </div>

                <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #eaeaea', paddingTop: '12px' }}>
                  <button 
                    type="button"
                    onClick={() => {
                      setFavFormMode('list');
                      setEditingFavContact(null);
                    }}
                    style={{ padding: '8px 16px', borderRadius: '6px', background: '#e2e8f0', border: 'none', color: '#4a5568', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
                  >
                    Cancelar
                  </button>
                  <button 
                    type="button"
                    onClick={handleSaveFav}
                    style={{ padding: '8px 16px', borderRadius: '6px', background: '#029E47', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer', fontSize: '13px' }}
                  >
                    Confirmar
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Starken Points Map Modal */}
      {showStarkenPointsModal && (() => {
        const branchPins = {
          '24/7': L.icon({ iconUrl: '/pin-247.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
          'Alianzas': L.icon({ iconUrl: '/pin-alianzas.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
          'TRADICIONAL': L.icon({ iconUrl: '/pin-tradicional.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] }),
          'Puntos Soy Starken': L.icon({ iconUrl: '/pin-soy-starken.png', iconSize: [32, 42], iconAnchor: [16, 42], popupAnchor: [0, -42] })
        };

        return (
          <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: 'white', borderRadius: '12px', width: '90%', maxWidth: '950px', padding: '20px', boxShadow: '0 10px 25px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column', maxHeight: '90vh' }}>
              
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #eaeaea', paddingBottom: '12px', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#303030', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="#029E47" strokeWidth="2.5" fill="none"><rect x="3" y="11" width="18" height="11" rx="2" ry="2" /><path d="M3 11L5 3h14l2 8" /><line x1="9" y1="22" x2="9" y2="11" /><line x1="15" y1="22" x2="15" y2="11" /></svg>
                  Puntos de Entrega Starken
                </h3>
                <button onClick={() => setShowStarkenPointsModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#888' }}>
                  <svg viewBox="0 0 24 24" width="24" height="24" stroke="currentColor" strokeWidth="2" fill="none"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
              </div>

              {/* Search Input Section */}
              <div style={{ position: 'relative', marginBottom: '16px' }}>
                <input
                  type="text"
                  placeholder="Buscar por comuna, dirección o sucursal (ej: La Florida)..."
                  value={starkenSearchInput}
                  onChange={(e) => handleStarkenSearchChange(e.target.value)}
                  onFocus={() => setIsStarkenSearchFocused(true)}
                  style={{
                    width: '100%',
                    height: '42px',
                    borderRadius: '24px',
                    border: '1px solid #ccc',
                    padding: '0 40px 0 16px',
                    boxSizing: 'border-box',
                    fontSize: '14px'
                  }}
                />
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="#029E47" strokeWidth="2.5" fill="none" style={{ position: 'absolute', right: '16px', top: '12px' }}>
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>

                {isStarkenSearchFocused && starkenSuggestions.length > 0 && (
                  <ul style={{
                    position: 'absolute',
                    top: '46px',
                    left: 0,
                    right: 0,
                    background: 'white',
                    border: '1px solid #ccc',
                    borderRadius: '8px',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    zIndex: 99999,
                    listStyle: 'none',
                    margin: 0,
                    padding: '8px 0',
                    maxHeight: '200px',
                    overflowY: 'auto',
                    textAlign: 'left'
                  }}>
                    {starkenSuggestions.map((suggestion, idx) => (
                      <li
                        key={idx}
                        onClick={() => selectStarkenSuggestion(suggestion)}
                        onMouseDown={(e) => e.preventDefault()} // prevent focus loss
                        style={{
                          padding: '10px 16px',
                          fontSize: '13px',
                          cursor: 'pointer',
                          borderBottom: '1px solid #f9f9f9',
                          transition: 'background 0.2s'
                        }}
                        onMouseOver={e => e.currentTarget.style.background = '#f5f5f5'}
                        onMouseOut={e => e.currentTarget.style.background = 'none'}
                      >
                        {suggestion.isBranch ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px' }}>🏪</span>
                            <div>
                              <strong>{suggestion.displayName.split('(')[0]}</strong>
                              <div style={{ fontSize: '11px', color: '#666' }}>{suggestion.displayName.split('(')[1]?.replace(')', '')}</div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '14px' }}>📍</span>
                            <span>{suggestion.displayName}</span>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Split Content Area */}
              <div style={{ display: 'flex', gap: '20px', flex: 1, minHeight: '400px', overflow: 'hidden' }}>
                
                {/* Map Column */}
                <div style={{ flex: 1.5, borderRadius: '8px', overflow: 'hidden', border: '1px solid #eaeaea', position: 'relative' }}>
                  <MapContainer center={starkenMapCoords} zoom={starkenMapZoom} style={{ height: '100%', width: '100%', zIndex: 1 }}>
                    <TileLayer url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png" />
                    {getFilteredBranches().map(branch => {
                      const pinType = branch.type || 'TRADICIONAL';
                      const markerIcon = branchPins[pinType] || branchPins['TRADICIONAL'];
                      return (
                        <Marker 
                          key={branch.id}
                          position={[branch.lat, branch.lng]}
                          icon={markerIcon}
                          eventHandlers={{
                            click: () => {
                              setSelectedStarkenPoint(branch);
                            }
                          }}
                        >
                          <Popup>
                            <div style={{ textAlign: 'left', minWidth: '150px' }}>
                              <strong style={{ color: '#029E47', fontSize: '13px' }}>{branch.name}</strong>
                              <div style={{ fontSize: '11px', color: '#666', margin: '4px 0' }}>{branch.address}</div>
                              <div style={{ fontSize: '11px', fontWeight: 600, color: '#FF8A00' }}>Tipo: {branch.type}</div>
                              <button 
                                onClick={() => {
                                  setOrigen(branch.name);
                                  setOrigenCoords([branch.lat, branch.lng]);
                                  setShowStarkenPointsModal(false);
                                }}
                                style={{
                                  marginTop: '8px',
                                  width: '100%',
                                  background: '#029E47',
                                  color: 'white',
                                  border: 'none',
                                  borderRadius: '4px',
                                  padding: '6px 8px',
                                  fontSize: '11px',
                                  fontWeight: 600,
                                  cursor: 'pointer'
                                }}
                              >
                                Seleccionar Sucursal
                              </button>
                            </div>
                          </Popup>
                        </Marker>
                      );
                    })}
                    <MapUpdater coords={starkenMapCoords} zoom={starkenMapZoom} />
                  </MapContainer>
                </div>

                {/* Branch List Column */}
                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px', paddingRight: '4px' }}>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#666', textAlign: 'left', marginBottom: '4px' }}>
                    Sucursales encontradas ({getFilteredBranches().length})
                  </div>
                  {getFilteredBranches().map(branch => {
                    const isSelected = selectedStarkenPoint?.id === branch.id;
                    const typeColors = {
                      '24/7': { bg: '#e0f2fe', text: '#0369a1' },
                      'Alianzas': { bg: '#fef2f2', text: '#b91c1c' },
                      'TRADICIONAL': { bg: '#dcfce7', text: '#15803d' },
                      'Puntos Soy Starken': { bg: '#ffeedd', text: '#c2410c' }
                    };
                    const colors = typeColors[branch.type] || { bg: '#f3f4f6', text: '#374151' };

                    return (
                      <div 
                        key={branch.id} 
                        onClick={() => {
                          setSelectedStarkenPoint(branch);
                          setStarkenMapCoords([branch.lat, branch.lng]);
                          setStarkenMapZoom(14);
                        }}
                        style={{ 
                          border: isSelected ? '2px solid #029E47' : '1px solid #eee', 
                          borderRadius: '8px', 
                          padding: '12px', 
                          textAlign: 'left', 
                          cursor: 'pointer',
                          background: isSelected ? '#f6fdf9' : 'white',
                          transition: 'all 0.2s',
                          boxShadow: isSelected ? '0 4px 10px rgba(13,122,71,0.1)' : 'none'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '6px' }}>
                          <strong style={{ color: '#333', fontSize: '13.5px' }}>{branch.name}</strong>
                          <span style={{ 
                            fontSize: '10px', 
                            fontWeight: 700, 
                            padding: '2px 6px', 
                            borderRadius: '4px', 
                            background: colors.bg, 
                            color: colors.text 
                          }}>
                            {branch.type}
                          </span>
                        </div>
                        <div style={{ fontSize: '11.5px', color: '#666', marginBottom: '8px' }}>{branch.address}</div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ 
                            fontSize: '10px', 
                            fontWeight: 600, 
                            color: branch.status === 'ABIERTO AHORA' ? '#15803d' : '#b91c1c' 
                          }}>
                            ● {branch.status} {branch.statusText && `(${branch.statusText})`}
                          </span>
                          
                          <button 
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOrigen(branch.name);
                              setOrigenCoords([branch.lat, branch.lng]);
                              setShowStarkenPointsModal(false);
                            }}
                            style={{
                              background: '#029E47',
                              color: 'white',
                              border: 'none',
                              borderRadius: '4px',
                              padding: '6px 12px',
                              fontSize: '11px',
                              fontWeight: 600,
                              cursor: 'pointer'
                            }}
                          >
                            Seleccionar
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Footer */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #eaeaea', paddingTop: '12px', marginTop: '16px' }}>
                <div style={{ fontSize: '13px', color: '#666' }}>
                  {selectedStarkenPoint ? (
                    <span>Seleccionado: <strong style={{ color: '#333' }}>{selectedStarkenPoint.name}</strong></span>
                  ) : (
                    <span>Selecciona una sucursal del listado o del mapa</span>
                  )}
                </div>
                
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button 
                    onClick={() => setShowStarkenPointsModal(false)}
                    style={{ padding: '8px 16px', borderRadius: '4px', background: '#ccc', border: 'none', color: '#333', fontWeight: 600, cursor: 'pointer' }}
                  >
                    Cancelar
                  </button>
                  {selectedStarkenPoint && (
                    <button 
                      onClick={() => {
                        setOrigen(selectedStarkenPoint.name);
                        setOrigenCoords([selectedStarkenPoint.lat, selectedStarkenPoint.lng]);
                        setShowStarkenPointsModal(false);
                      }}
                      style={{ padding: '8px 16px', borderRadius: '4px', background: '#029E47', border: 'none', color: 'white', fontWeight: 600, cursor: 'pointer' }}
                    >
                      Confirmar Punto
                    </button>
                  )}
                </div>
              </div>

            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default Cotizador;

