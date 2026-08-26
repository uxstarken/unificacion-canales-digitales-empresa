import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { mockSucursales } from '../mockSucursales';
import './Emitir.css';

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

const AutocompleteInput = ({ label, placeholder, value, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState([]);
  const wrapperRef = React.useRef(null);
  const selectRef = React.useRef(false);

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
      <input 
        type="text" 
        value={value} 
        onChange={handleInputChange} 
        onFocus={() => value.length >= 2 && setIsOpen(true)}
        placeholder={placeholder}
        className="form-input"
      />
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

const tallasOptions = [
  { id: 'XS', weight: '0 - 850g', ref: '20×10×10 cm' },
  { id: 'S', weight: '0.8 - 3kg', ref: '30×20×15 cm' },
  { id: 'M', weight: '3 - 6kg', ref: '40×20×30 cm' },
  { id: 'L', weight: '6 - 10kg', ref: '60×25×25 cm' },
  { id: 'CUSTOM', title: '📐 Medidas personalizadas', desc: 'Ingresa largo, alto, ancho y peso manualmente' }
];

const CustomSelect = ({ options, value, onChange, placeholder, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = React.useRef(null);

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

const Emitir = () => {
  const [step, setStep] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState('IDLE'); // IDLE | PROCESSING | SUCCESS
  const [ofNumber, setOfNumber] = useState('');
  const [numeroBoleta, setNumeroBoleta] = useState('');
  
  // Step 1 State
  const [origen, setOrigen] = useState('');
  const [destino, setDestino] = useState('');
  const [valorDeclarado, setValorDeclarado] = useState('');
  const [talla, setTalla] = useState('');

  // Step 2 State
  const [rutRemitente, setRutRemitente] = useState('');
  const [nombreRemitente, setNombreRemitente] = useState('');
  const [telefonoRemitente, setTelefonoRemitente] = useState('');
  const [rutDestinatario, setRutDestinatario] = useState('');
  const [nombreDestinatario, setNombreDestinatario] = useState('');
  const [telefonoDestinatario, setTelefonoDestinatario] = useState('');
  const [tipoEnvioDestino, setTipoEnvioDestino] = useState('sucursal'); // 'sucursal' | 'domicilio'
  const [errors, setErrors] = useState({});
  const [sucursalSeleccionada, setSucursalSeleccionada] = useState('');
  const [searchSucursal, setSearchSucursal] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [mapCoords, setMapCoords] = useState([-33.4489, -70.6693]);
  const [mapZoom, setMapZoom] = useState(11);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState([]);
  
  const [showAddressModal, setShowAddressModal] = useState(false);
  const [activeModalField, setActiveModalField] = useState('domicilio'); // 'origen' | 'destino' | 'domicilio'
  const [googleMapsInput, setGoogleMapsInput] = useState('');
  const [modalAddressSearch, setModalAddressSearch] = useState('');
  const [modalAddressSuggestions, setModalAddressSuggestions] = useState([]);
  const [isModalSearchFocused, setIsModalSearchFocused] = useState(false);
  const [modalPostcode, setModalPostcode] = useState('');
  const [domicilioText, setDomicilioText] = useState('');
  const [domicilioCoords, setDomicilioCoords] = useState([-33.4489, -70.6693]);
  const [domicilioSearchInput, setDomicilioSearchInput] = useState('');
  const [domicilioSuggestions, setDomicilioSuggestions] = useState([]);
  const [isDomicilioSearchFocused, setIsDomicilioSearchFocused] = useState(false);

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
          const formatted = data.map(item => ({
            title: item.display_name.split(',')[0],
            fullTitle: formatAddressName(item),
            lat: parseFloat(item.lat),
            lng: parseFloat(item.lon)
          }));
          setDomicilioSuggestions(formatted);
        })
        .catch(console.error);
    }, 400);
    return () => clearTimeout(timer);
  }, [domicilioSearchInput]);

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

  const filteredSucursales = mockSucursales.filter(s => 
    s.name.toLowerCase().includes(searchSucursal.toLowerCase()) || 
    s.address.toLowerCase().includes(searchSucursal.toLowerCase())
  );

  // Derived Pricing
  const numericValor = parseInt(valorDeclarado) || 0;
  const requireBoleta = numericValor > 50000;
  
  // Delivery Validation
  const isDeliveryComplete = tipoEnvioDestino === 'sucursal' 
    ? !!sucursalSeleccionada 
    : (!!domicilioText && !!domicilioSearchInput);

  const isS1Complete = origen && destino && valorDeclarado && talla && (!requireBoleta || numeroBoleta) && isDeliveryComplete;
  
  const baseCost = 4500;
  const domicilioExtra = tipoEnvioDestino === 'domicilio' ? 1500 : 0;
  const subtotal = baseCost + domicilioExtra;
  const total = subtotal; // No discount code initially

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

  const handleNext = () => {
    if (step === 1) {
      const newErrors = {};
      if (!origen) newErrors.origen = 'Selecciona el origen';
      if (!destino) newErrors.destino = 'Selecciona el destino';
      if (!valorDeclarado) newErrors.valorDeclarado = 'Ingresa el valor declarado';
      if (!talla) newErrors.talla = 'Selecciona una talla';
      if (requireBoleta && !numeroBoleta) newErrors.numeroBoleta = 'Número de boleta obligatorio';
      
      if (tipoEnvioDestino === 'sucursal' && !sucursalSeleccionada) {
        newErrors.sucursal = 'Selecciona una sucursal';
      }
      if (tipoEnvioDestino === 'domicilio' && (!domicilioText || !domicilioSearchInput)) {
        newErrors.domicilio = 'Ingresa una dirección válida';
      }

      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) return;
    }
    if (step === 2) {
      const newErrors = {};
      const cleanRemitente = (rutRemitente || '').replace(/[^0-9kK]/g, '');
      if (!rutRemitente) {
        newErrors.rutRemitente = 'Ingresa un RUT válido';
      } else if (cleanRemitente.length < 8 || cleanRemitente.length > 9) {
        newErrors.rutRemitente = 'El RUT ingresado es incorrecto';
      }
      if (!nombreRemitente) newErrors.nombreRemitente = 'El nombre es obligatorio';
      if (!telefonoRemitente || telefonoRemitente.length < 9) newErrors.telefonoRemitente = 'Debe contener 9 dígitos';
      
      const cleanDestinatario = (rutDestinatario || '').replace(/[^0-9kK]/g, '');
      if (!rutDestinatario) {
        newErrors.rutDestinatario = 'Ingresa un RUT válido';
      } else if (cleanDestinatario.length < 8 || cleanDestinatario.length > 9) {
        newErrors.rutDestinatario = 'El RUT ingresado es incorrecto';
      }
      if (!nombreDestinatario) newErrors.nombreDestinatario = 'El nombre es obligatorio';
      if (!telefonoDestinatario || telefonoDestinatario.length < 9) newErrors.telefonoDestinatario = 'Debe contener 9 dígitos';
      
      setErrors(newErrors);
      if (Object.keys(newErrors).length > 0) return;
    }
    if (step < 3) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handlePay = () => {
    if (tipoEnvioDestino === 'sucursal' && !sucursalSeleccionada) {
      alert('Por favor selecciona una sucursal en el mapa.');
      return;
    }
    if (tipoEnvioDestino === 'domicilio' && !domicilioText) {
      alert('Por favor ingresa la dirección de domicilio.');
      return;
    }
    setPaymentStatus('PROCESSING');
    setTimeout(() => {
      setOfNumber(Math.floor(Math.random() * 900000000) + 100000000);
      setPaymentStatus('SUCCESS');
    }, 2000);
  };

  // SUCCESS VIEW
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

          <button 
            onClick={() => window.location.href = '/'} 
            style={{ background: '#4a4a4a', color: 'white', border: 'none', padding: '14px 48px', borderRadius: '6px', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="emitir-page">
      {paymentStatus === 'PROCESSING' && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(255,255,255,0.9)', zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '50px', height: '50px', border: '4px solid #f3f3f3', borderTop: '4px solid #029E47', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '20px' }}></div>
          <h3 style={{ color: '#303030' }}>Procesando tu pago en Webpay...</h3>
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
        </div>
      )}

      <div className="emitir-header">
        <h1>Asistente de emisión</h1>
        <p>Genera la etiqueta y paga tu envío en solo 3 pasos.</p>
      </div>

      {/* Indicador de Pasos */}
      <div className="stepper-container">
        <button 
          className={`step-item ${step === 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}
          onClick={() => setStep(1)}
        >
          <div className="step-number">1</div>
          <div className="step-label">Envío</div>
        </button>
        <div className={`step-divider ${step > 1 ? 'completed' : ''}`} />
        <button 
          className={`step-item ${step === 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}
          onClick={() => setStep(2)}
        >
          <div className="step-number">2</div>
          <div className="step-label">Contacto</div>
        </button>
        <div className={`step-divider ${step > 2 ? 'completed' : ''}`} />
        <button 
          className={`step-item ${step === 3 ? 'active' : ''}`}
          onClick={() => setStep(3)}
        >
          <div className="step-number">3</div>
          <div className="step-label">Emisión</div>
        </button>
      </div>

      <div className="wizard-step-container">
        
        {/* PASO 1: DETALLES DEL ENVÍO */}
        {step === 1 && (
          <div>
            <h3 className="wizard-step-title">Envío</h3>
            
            <div className="grid-2-cols">
              <AutocompleteInput 
                label="Origen" 
                placeholder="Ciudad origen" 
                value={origen} 
                onChange={(val, lat, lng) => { 
                  setOrigen(val); 
                  if (lat && lng) {
                    setActiveModalField('origen');
                    setDomicilioCoords([lat, lng]);
                    setDomicilioText(val);
                    setModalPostcode(generateChileanPostcode(lat, lng));
                    setShowAddressModal(true);
                  }
                }} 
              />
              <AutocompleteInput 
                label="Destino" 
                placeholder="Ciudad destino" 
                value={destino} 
                onChange={(val, lat, lng) => { 
                  setDestino(val); 
                  if (lat && lng) {
                    setActiveModalField('destino');
                    setDomicilioCoords([lat, lng]);
                    setDomicilioText(val);
                    setModalPostcode(generateChileanPostcode(lat, lng));
                    setShowAddressModal(true);
                  }
                }} 
              />
            </div>

            <div className="grid-2-cols">
              <div className="input-group">
                <label>Valor declarado (CLP)</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#888' }}>$</span>
                  <input 
                    type="text" 
                    className={`form-input ${errors.valorDeclarado ? 'input-error' : ''}`}
                    placeholder="0" 
                    value={valorDeclarado} 
                    onChange={(e) => { setValorDeclarado(e.target.value.replace(/\D/g, '')); setErrors({...errors, valorDeclarado: null}); }}
                    style={{ paddingLeft: '28px', width: '100%', boxSizing: 'border-box' }}
                  />
                </div>
                {errors.valorDeclarado && <span className="input-microcopy error">{errors.valorDeclarado}</span>}
              </div>

              <div className="input-group">
                <label>Talla</label>
                <CustomSelect 
                  options={tallasOptions} 
                  value={talla} 
                  onChange={(val) => { setTalla(val); setErrors({...errors, talla: null}); }} 
                  placeholder="Selecciona una talla" 
                />
                {errors.talla && <span className="input-microcopy error">{errors.talla}</span>}
              </div>
            </div>

            {(parseInt(valorDeclarado) || 0) > 50000 && (
              <div style={{ marginTop: '20px' }}>
                <div className="warning-banner compact">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                  <p>Valor {'>'} $50.000 requiere adjuntar número de boleta o factura al despachar.</p>
                </div>
                <div className="input-group" style={{ marginBottom: '20px' }}>
                  <label>Número de Boleta o Factura</label>
                  <input 
                    type="text" 
                    className={`form-input ${errors.numeroBoleta ? 'input-error' : ''}`}
                    placeholder="Ej: 123456" 
                    value={numeroBoleta}
                    onChange={(e) => { setNumeroBoleta(e.target.value); setErrors({...errors, numeroBoleta: null}); }}
                  />
                  {errors.numeroBoleta && <span className="input-microcopy error">{errors.numeroBoleta}</span>}
                </div>
              </div>
            )}
            
            <div className="input-group" style={{ gridColumn: '1 / -1', marginTop: '24px' }}>
                <label>Método de entrega en destino</label>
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

              <div className="input-group" style={{ gridColumn: '1 / -1' }}>
                <label>
                  {tipoEnvioDestino === 'sucursal' 
                    ? 'Sucursal de Destino' 
                    : 'Dirección exacta (Calle, Número, Depto)'}
                </label>
                {tipoEnvioDestino === 'sucursal' ? (
                  <div className="inline-map-container fade-in">
                    {/* Left Side: Real Map */}
                    <div className="map-visual-section" style={{ zIndex: 0 }}>
                      <MapContainer center={mapCoords} zoom={13} style={{ height: '100%', width: '100%' }}>
                        <TileLayer
                          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        />
                        {filteredSucursales.map(s => (
                          <Marker key={s.id} position={[s.lat, s.lng]} icon={getCustomPin(s.type)} />
                        ))}
                        <MapUpdater coords={mapCoords} zoom={mapZoom} />
                      </MapContainer>
                    </div>

                    {/* Right Side: Branch List */}
                    <div className="map-sidebar-section" style={{ display: 'flex', flexDirection: 'column' }}>
                      <div style={{ padding: '16px', background: 'white', position: 'relative' }}>
                        <div style={{ 
                          display: 'flex', alignItems: 'center', border: `2px solid ${isSearchFocused ? '#029E47' : '#ccc'}`, 
                          borderRadius: '6px', padding: '0 12px', height: '48px', transition: 'border-color 0.2s ease'
                        }}>
                          <svg viewBox="0 0 24 24" width="18" height="18" stroke="#888" strokeWidth="2" fill="none" style={{ flexShrink: 0 }}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
                          <input 
                            type="text" 
                            placeholder="Ingresa comuna, localidad o dirección" 
                            value={searchSucursal}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setTimeout(() => setIsSearchFocused(false), 200)}
                            onChange={(e) => setSearchSucursal(e.target.value)}
                            style={{ flex: 1, border: 'none', padding: '0 12px', outline: 'none', fontSize: '14px', color: '#333', background: 'transparent' }}
                          />
                        </div>

                        {/* Autocomplete Dropdown */}
                        {isSearchFocused && autocompleteSuggestions.length > 0 && (
                          <div style={{ 
                            position: 'absolute', top: '100%', left: '16px', right: '16px', 
                            background: 'white', border: '1px solid #eaeaea', borderRadius: '6px', 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 10, maxHeight: '300px', overflowY: 'auto'
                          }}>
                            {autocompleteSuggestions.map((item, i) => (
                              <div key={i} style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: i < autocompleteSuggestions.length - 1 ? '1px solid #eaeaea' : 'none', cursor: 'pointer' }}
                              onClick={() => {
                                setSearchSucursal(item.title);
                                setIsSearchFocused(false);
                                if (item.lat && item.lng) {
                                  setMapCoords([item.lat, item.lng]);
                                  setMapZoom(14);
                                }
                              }}>
                                <div style={{ marginRight: '12px', color: '#666' }}>
                                  <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path></svg>
                                </div>
                                <div style={{ flex: 1, fontSize: '14px', color: '#333' }}>{item.title}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                      
                      {/* List */}
                      <div style={{ background: 'white', padding: '16px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1, overflowY: 'auto' }}>
                        {filteredSucursales.map(s => (
                          <div 
                            key={s.id} 
                            style={{ 
                              padding: '16px', cursor: 'pointer', background: 'white', borderRadius: '12px', 
                              border: `1px solid ${sucursalSeleccionada === s.name ? '#029E47' : '#eaeaea'}`, 
                              display: 'flex', gap: '16px', boxShadow: sucursalSeleccionada === s.name ? '0 0 0 1px #029E47' : 'none'
                            }}
                            onClick={() => {
                              setSucursalSeleccionada(s.name);
                              setMapCoords([s.lat, s.lng]);
                            }}
                          >
                            <div style={{ width: '48px', height: '48px', flexShrink: 0 }}>
                              <img src={s.type === '24/7' ? '/card-247.png' : s.type === 'Puntos Soy Starken' ? '/card-soy-starken.png' : s.type === 'Alianzas' ? '/card-alianzas.png' : '/card-tradicional.png'} alt={s.type} style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                            </div>
                            <div style={{ flex: 1, position: 'relative' }}>
                              <div style={{ color: '#029E47', fontWeight: 600, fontSize: '12px', letterSpacing: '0.5px', marginBottom: '4px' }}>{s.type}</div>
                              <div style={{ fontWeight: 700, fontSize: '16px', color: '#1a1a1a', marginBottom: '4px', paddingRight: '20px' }}>{s.name}</div>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#666', fontSize: '13px', marginBottom: '10px' }}>{s.address}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div style={{ position: 'relative' }}>
                    <input 
                      type="text" 
                      className="form-input"
                      placeholder="Ej: Av. Las Condes 1234, Depto 5"
                      value={domicilioSearchInput}
                      onChange={(e) => setDomicilioSearchInput(e.target.value)}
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
                          <div key={i} style={{ padding: '12px 16px', borderBottom: '1px solid #eaeaea', cursor: 'pointer', fontSize: '14px', color: '#333' }}
                          onMouseDown={() => {
                            setDomicilioSearchInput(item.title);
                            setDomicilioCoords([item.lat, item.lng]);
                            setActiveModalField('domicilio');
                            updateAddressFromCoords(item.lat, item.lng, 'domicilio');
                            setShowAddressModal(true);
                            setIsDomicilioSearchFocused(false);
                          }}>
                            {item.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            
            <div className="wizard-navigation">
              <div></div> {/* Empty div to push next button to right */}
              <button 
                className="btn-wizard btn-wizard-next" 
                onClick={handleNext} 
              >
                Siguiente Paso →
              </button>
            </div>
          </div>
        )}

        {/* PASO 2: REMITENTE Y DESTINATARIO */}
        {step === 2 && (
          <div>
            <h3 className="wizard-step-title">¿Quién envía y quién recibe?</h3>
            
            <div className="grid-2-cols">
              <div className="input-group">
                <label>RUT Remitente</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.rutRemitente ? 'input-error' : ''}`}
                  placeholder="12.345.678-9" 
                  maxLength={12}
                  value={rutRemitente} 
                  onChange={e => { setRutRemitente(formatRut(e.target.value)); setErrors({...errors, rutRemitente: null}); }} 
                />
                {errors.rutRemitente && <span className="input-microcopy error">{errors.rutRemitente}</span>}
              </div>
              <div className="input-group">
                <label>Nombre Remitente</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.nombreRemitente ? 'input-error' : ''}`}
                  placeholder="Juan Pérez" 
                  value={nombreRemitente} 
                  onChange={e => { setNombreRemitente(e.target.value); setErrors({...errors, nombreRemitente: null}); }} 
                />
                {errors.nombreRemitente && <span className="input-microcopy error">{errors.nombreRemitente}</span>}
              </div>
              <div className="input-group">
                <label>Teléfono Remitente</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.telefonoRemitente ? 'input-error' : ''}`}
                  placeholder="912345678" 
                  maxLength={9}
                  value={telefonoRemitente} 
                  onChange={e => { setTelefonoRemitente(e.target.value.replace(/\D/g, '').slice(0,9)); setErrors({...errors, telefonoRemitente: null}); }} 
                />
                {errors.telefonoRemitente ? (
                  <span className="input-microcopy error">{errors.telefonoRemitente}</span>
                ) : (
                  <span className="input-microcopy">Máximo 9 números</span>
                )}
              </div>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid #eaeaea', margin: '24px 0' }} />

            <div className="grid-2-cols">
              <div className="input-group">
                <label>RUT Destinatario</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.rutDestinatario ? 'input-error' : ''}`}
                  placeholder="9.876.543-2" 
                  maxLength={12}
                  value={rutDestinatario} 
                  onChange={e => { setRutDestinatario(formatRut(e.target.value)); setErrors({...errors, rutDestinatario: null}); }} 
                />
                {errors.rutDestinatario && <span className="input-microcopy error">{errors.rutDestinatario}</span>}
              </div>
              <div className="input-group">
                <label>Nombre Destinatario</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.nombreDestinatario ? 'input-error' : ''}`}
                  placeholder="María González" 
                  value={nombreDestinatario} 
                  onChange={e => { setNombreDestinatario(e.target.value); setErrors({...errors, nombreDestinatario: null}); }} 
                />
                {errors.nombreDestinatario && <span className="input-microcopy error">{errors.nombreDestinatario}</span>}
              </div>
              <div className="input-group">
                <label>Teléfono Destinatario</label>
                <input 
                  type="text" 
                  className={`form-input ${errors.telefonoDestinatario ? 'input-error' : ''}`}
                  placeholder="987654321" 
                  maxLength={9}
                  value={telefonoDestinatario} 
                  onChange={e => { setTelefonoDestinatario(e.target.value.replace(/\D/g, '').slice(0,9)); setErrors({...errors, telefonoDestinatario: null}); }} 
                />
                {errors.telefonoDestinatario ? (
                  <span className="input-microcopy error">{errors.telefonoDestinatario}</span>
                ) : (
                  <span className="input-microcopy">Máximo 9 números</span>
                )}
              </div>
            </div>

            <div className="wizard-navigation">
              <button className="btn-wizard btn-wizard-back" onClick={handleBack}>
                ← Volver
              </button>
              <button 
                className="btn-wizard btn-wizard-next" 
                onClick={handleNext}
              >
                Siguiente Paso →
              </button>
            </div>
          </div>
        )}

        {/* PASO 3: RESUMEN Y PAGO */}
        {step === 3 && (
          <div>
            <h3 className="wizard-step-title">Confirma y Paga</h3>
            
            <div style={{ background: '#fff', border: '1px solid #029E47', borderRadius: '8px', padding: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '50%' }}>
                <svg viewBox="0 0 24 24" width="24" height="24" stroke="#029E47" strokeWidth="2" fill="none"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
              </div>
              <div>
                <div style={{ fontWeight: 600, color: '#303030', fontSize: '15px' }}>Envío desde {origen} a {destino}</div>
                <div style={{ color: '#5A6A62', fontSize: '13px' }}>Enviado por {nombreRemitente} hacia {nombreDestinatario}</div>
              </div>
            </div>

            <div className="resumen-wizard">
              <h4>Resumen de Cobros</h4>
              <div className="resumen-row">
                <span>Tarifa Base (Talla {talla})</span>
                <span>$4.500</span>
              </div>
              {tipoEnvioDestino === 'domicilio' && (
                <div className="resumen-row">
                  <span>Recargo por Domicilio</span>
                  <span>$1.500</span>
                </div>
              )}
              <div className="resumen-total">
                <span>Total a Pagar</span>
                <span>${total.toLocaleString('es-CL')}</span>
              </div>
            </div>

            <div className="wizard-navigation">
              <button className="btn-wizard btn-wizard-back" onClick={handleBack}>
                ← Volver
              </button>
              <button 
                className="btn-wizard btn-wizard-next" 
                onClick={handlePay}
              >
                Ir a Pagar
              </button>
            </div>
          </div>
        )}

      </div>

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
                    } else if (activeModalField === 'destino') {
                      setDestino(domicilioText);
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
    </div>
  );
};

export default Emitir;

