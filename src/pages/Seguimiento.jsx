import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import './Seguimiento.css';

const Seguimiento = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Parse query params to extract order number (OF)
  const getQueryParamOf = () => {
    const params = new URLSearchParams(location.search);
    return params.get('of') || '';
  };

  const initialOf = getQueryParamOf();
  const [trackingInput, setTrackingInput] = useState(initialOf);
  const [activeOf, setActiveOf] = useState(initialOf);
  const [showTooltip, setShowTooltip] = useState(false);
  const [isTimelineExpanded, setIsTimelineExpanded] = useState(false);
  const [showEvidenceModal, setShowEvidenceModal] = useState(false);
  const tooltipRef = useRef(null);

  // Synchronize state when query parameter changes (e.g., if user clicks shared link or searches)
  useEffect(() => {
    const ofParam = getQueryParamOf();
    setTrackingInput(ofParam);
    setActiveOf(ofParam);
  }, [location.search]);

  // Click outside tooltip handler to close it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target)) {
        setShowTooltip(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Determine user segment styles
  const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
  const userRole = localStorage.getItem('userRole') || 'Persona Natural';
  
  let themeClass = '';
  if (isLoggedIn) {
    if (userRole === 'Somos Partner') themeClass = 'theme-partner';
    else if (userRole === 'Empresas') themeClass = 'theme-empresas';
  }

  const handleSearch = (e) => {
    if (e) e.preventDefault();
    if (trackingInput.trim()) {
      setActiveOf(trackingInput.trim());
      navigate(`/seguimiento?of=${trackingInput.trim()}`);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  // Mock tracking database lookup
  const getTrackingData = (ofNumber) => {
    if (!ofNumber) return null;
    
    // Exact screenshot data for number 222583926
    if (ofNumber === '222583926') {
      return {
        ofNumber: '222583926',
        status: 'entregado',
        statusMessage: 'El envío ya fue entregado',
        destination: 'FRESIA',
        deliveryInfo: 'Entregado con fecha 12-02-2024 13:10:48.',
        deliveryAddress: 'Pasaje Las Rosas 425 Pobl Corvi . - Fresia',
        origin: 'Santiago',
        destinationCommune: 'Fresia',
        paymentType: 'Cta cte',
        paymentStatus: 'Pagado',
        activeStep: 5, // 0-indexed, meaning step 6 (Entregado) is complete
        timeline: [
          {
            date: 'Lunes, 12 de Febrero de 2024',
            events: [
              { time: '13:10', description: 'Entregado A Destinatario' },
              { time: '08:54', description: 'En Reparto A Domicilio' }
            ]
          },
          {
            date: 'Sábado, 10 de Febrero de 2024',
            events: [
              { time: '15:51', description: 'Saliendo A Reparto Desde Sucursal Puerto Varas Encomiendas' }
            ]
          },
          {
            date: 'Viernes, 9 de Febrero de 2024',
            events: [
              { time: '12:48', description: 'Recibido Para Reparto En Sucursal Puerto Varas Encomiendas' }
            ]
          },
          {
            date: 'Jueves, 8 de Febrero de 2024',
            events: [
              { time: '22:49', description: 'Saliendo Desde Sucursal Centro Distribucion Regional' },
              { time: '16:32', description: 'Recibido En Sucursal Centro Distribucion Regional' },
              { time: '12:29', description: 'Solicitud creada, pendiente de entrega en Starken.' }
            ]
          }
        ],
        evidence: {
          recipientName: 'MARIA GOMEZ SOTO',
          rut: '15.672.481-K',
          signatureUrl: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="150" height="60" viewBox="0 0 150 60"><path d="M 10 30 Q 30 10 50 40 T 90 20 T 130 50" fill="none" stroke="%23411C72" stroke-width="3" stroke-linecap="round"/></svg>',
          date: '12-02-2024 13:10:48',
          photoUrl: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?q=80&w=300&auto=format&fit=crop'
        }
      };
    }

    // Default mock data for any other number (In transit state for demonstration)
    return {
      ofNumber: ofNumber,
      status: 'en_transito',
      statusMessage: 'El envío se encuentra en tránsito',
      destination: 'CONCEPCION',
      deliveryInfo: 'En viaje hacia Sucursal Concepción Centro.',
      deliveryAddress: 'Av. O\'Higgins 842 Dpto 402 - Concepción',
      origin: 'Santiago',
      destinationCommune: 'Concepción',
      paymentType: 'Efectivo/Online',
      paymentStatus: 'Pagado',
      activeStep: 2, // 3rd step: En tránsito
      timeline: [
        {
          date: 'Hoy',
          events: [
            { time: '09:30', description: 'En tránsito hacia el centro de distribución Concepción' }
          ]
        },
        {
          date: 'Ayer',
          events: [
            { time: '18:15', description: 'Saliendo de Centro de Distribución Santiago Hub' },
            { time: '10:42', description: 'Recibido por Starken en Sucursal Providencia' },
            { time: '08:30', description: 'Solicitud creada, orden de flete registrada en Starken.' }
          ]
        }
      ],
      evidence: null
    };
  };

  const trackingData = getTrackingData(activeOf);

  // Stepper steps configuration
  const steps = [
    { label: 'Solicitud de Envío Creado', icon: 'create' },
    { label: 'Recibido por Starken', icon: 'received' },
    { label: 'En tránsito', icon: 'transit' },
    { label: 'En sucursal destino', icon: 'shop' },
    { label: 'En reparto', icon: 'delivery' },
    { label: 'Entregado', icon: 'delivered' }
  ];

  // Helper to render stepper SVG icons
  const renderStepIcon = (iconName) => {
    switch (iconName) {
      case 'create':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
        );
      case 'received':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        );
      case 'transit':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="1" y="3" width="15" height="13"></rect>
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
            <circle cx="5.5" cy="18.5" r="2.5"></circle>
            <circle cx="18.5" cy="18.5" r="2.5"></circle>
          </svg>
        );
      case 'shop':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
            <polyline points="9 22 9 12 15 12 15 22"></polyline>
          </svg>
        );
      case 'delivery':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="10" r="3"></circle>
            <path d="M12 21a24 24 0 0 0 7-13H5a24 24 0 0 0 7 13z"></path>
          </svg>
        );
      case 'delivered':
        return (
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
            <circle cx="12" cy="7" r="4"></circle>
          </svg>
        );
      default:
        return null;
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Enlace de seguimiento copiado al portapapeles.');
  };

  const formatDeliveryInfo = (info) => {
    if (!info) return '';
    const target = 'Sucursal Concepción Centro';
    if (info.includes(target)) {
      const parts = info.split(target);
      return (
        <>
          {parts[0]}
          <strong>{target}</strong>
          {parts[1]}
        </>
      );
    }
    return info;
  };

  return (
    <div className={`seguimiento-wrapper ${themeClass}`}>
      <div className="seguimiento-content-container">
        {/* Search Header area */}
        <div className="seg-search-box">
          <label className="seg-search-label">Realiza seguimiento en línea</label>
          <div className="seg-search-area">
            <input 
              type="text" 
              placeholder="Ingresa tu número de orden de flete (OF)" 
              className="seg-search-input-inside"
              value={trackingInput}
              maxLength={12}
              onChange={(e) => setTrackingInput(e.target.value.replace(/[^0-9]/g, ''))}
              onKeyDown={handleKeyPress}
            />
            <div className="seg-search-actions">
              {trackingInput.length > 0 && (
                <button 
                  className="seg-clear-btn-inside" 
                  onClick={() => setTrackingInput('')}
                  aria-label="Borrar"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="seg-icon-action gray">
                    <line x1="18" y1="6" x2="6" y2="18"></line>
                    <line x1="6" y1="6" x2="18" y2="18"></line>
                  </svg>
                </button>
              )}
              <button 
                className="seg-search-btn-inside" 
                onClick={handleSearch}
                aria-label="Buscar"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="seg-icon-action green">
                  <circle cx="11" cy="11" r="8"></circle>
                  <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
              </button>
            </div>
          </div>
          
          <div className="seg-help-row" ref={tooltipRef}>
            <span className="seg-help-text">¿No sabes cuál es el número de orden de flete?</span>
            <button 
              className="seg-help-icon-btn" 
              onClick={() => setShowTooltip(!showTooltip)}
              title="Ver dónde encontrar mi número de envío"
            >
              ?
            </button>
            
            {showTooltip && (
              <div className="seg-tooltip-popover">
                <div className="seg-tooltip-header">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="#FF8A00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}><circle cx="12" cy="12" r="10"></circle><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                  <h4>¿Dónde encuentro mi número de orden?</h4>
                </div>
                <div className="seg-tooltip-body">
                  <p>El número de envío es un código único de <strong>9 a 12 dígitos</strong> impreso en tu comprobante.</p>
                  <p>Lo encuentras en la sección superior o como <strong>Orden de Flete (OF)</strong> en el ticket entregado por Starken al despachar.</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Tracking Results */}
        {trackingData ? (
          <div className="seg-results-wrapper fade-in">
            {/* Green Header Banner */}
            <div className="seg-status-banner">
              ESTADO ORDEN DE FLETE Nº {trackingData.ofNumber}
            </div>

            {/* Steps Stepper & Status Details Card */}
            <div className="seg-stepper-container">
              <div className="seg-stepper-line-bg">
                <div 
                  className="seg-stepper-line-fill" 
                  style={{ width: `${(trackingData.activeStep / (steps.length - 1)) * 100}%` }}
                />
              </div>
              
              <div className="seg-steps-row">
                {steps.map((step, idx) => {
                  const isCompleted = idx <= trackingData.activeStep;
                  const isActive = idx === trackingData.activeStep;
                  
                  return (
                    <div key={idx} className={`seg-step-col ${isCompleted ? 'completed' : ''} ${isActive ? 'active' : ''}`}>
                      <div className="seg-step-circle-wrapper">
                        <div className="seg-step-circle">
                          {renderStepIcon(step.icon)}
                        </div>
                      </div>
                      <span className="seg-step-label">{step.label}</span>
                    </div>
                  );
                })}
              </div>

              {/* Stepper Status Callout Message */}
              <div className="seg-status-callout" style={{ marginTop: '24px', borderTop: '1px solid #f0f0f0', paddingTop: '20px' }}>
                <h2 className="seg-status-title" style={{ margin: '0 0 10px 0' }}>
                  {trackingData.statusMessage}
                  <span className="seg-info-circle-icon">i</span>
                </h2>
                <p className="seg-status-sub">Envío a <strong>{trackingData.destination}</strong></p>
                <p className="seg-status-time">{formatDeliveryInfo(trackingData.deliveryInfo)}</p>
              </div>

              {/* Share Action */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px', borderTop: '1px solid #f0f0f0', paddingTop: '16px' }}>
                <button className="seg-share-link" onClick={copyToClipboard} style={{ margin: 0 }}>
                  <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
                    <polyline points="16 6 12 2 8 6"></polyline>
                    <line x1="12" y1="2" x2="12" y2="15"></line>
                  </svg>
                  Compartir seguimiento
                </button>
              </div>
            </div>

            {/* Flete Card Info */}
            <div className="seg-info-card">
              <h3 className="seg-card-title">Datos de tu orden de flete</h3>
              <div className="seg-grid-layout">
                <div className="seg-grid-col">
                  <div className="seg-info-row">
                    <span className="seg-info-lbl">Entrega en</span>
                    <span className="seg-info-val">{trackingData.deliveryAddress}</span>
                  </div>
                  <div className="seg-info-row">
                    <span className="seg-info-lbl">Destino</span>
                    <span className="seg-info-val">{trackingData.destinationCommune}</span>
                  </div>
                  <div className="seg-info-row">
                    <span className="seg-info-lbl">Estado de pago</span>
                    <span className="seg-info-val status-green">{trackingData.paymentStatus}</span>
                  </div>
                </div>
                
                <div className="seg-grid-col">
                  <div className="seg-info-row">
                    <span className="seg-info-lbl">Origen</span>
                    <span className="seg-info-val">{trackingData.origin}</span>
                  </div>
                  <div className="seg-info-row">
                    <span className="seg-info-lbl">Tipo de pago</span>
                    <span className="seg-info-val">{trackingData.paymentType}</span>
                  </div>
                </div>
              </div>
              
              {trackingData.evidence && (
                <div className="seg-card-footer">
                  <button 
                    className="seg-evidence-btn"
                    onClick={() => setShowEvidenceModal(true)}
                  >
                    Ver evidencia de entrega
                  </button>
                </div>
              )}
            </div>

            {/* Collapsible detailed timeline */}
            <div className="seg-accordion-wrapper">
              <button 
                className={`seg-accordion-header ${isTimelineExpanded ? 'expanded' : ''}`}
                onClick={() => setIsTimelineExpanded(!isTimelineExpanded)}
              >
                <span>Detalle de Seguimiento</span>
                <svg 
                  className="seg-accordion-chevron"
                  viewBox="0 0 24 24" 
                  width="18" 
                  height="18" 
                  stroke="currentColor" 
                  strokeWidth="2.5" 
                  fill="none"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </button>
              
              <div className={`seg-accordion-body ${isTimelineExpanded ? 'expanded' : 'collapsed'}`}>
                <div className="seg-timeline-container">
                  <div className="seg-timeline-line"></div>
                  
                  <div className="seg-timeline-list">
                    {trackingData.timeline.map((day, dIdx) => (
                      <div key={dIdx} className="seg-timeline-day-block">
                        <h4 className="seg-timeline-date">{day.date}</h4>
                        
                        <div className="seg-day-events">
                          {day.events.map((evt, eIdx) => (
                            <div key={eIdx} className="seg-event-row">
                              <div className="seg-event-marker-col">
                                <div className="seg-event-circle-marker"></div>
                              </div>
                              <div className="seg-event-time">{evt.time}</div>
                              <div className="seg-event-separator">|</div>
                              <div className="seg-event-desc">{evt.description}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            {/* Bottom Actions */}
            <div className="seg-bottom-actions">
              <button 
                className="seg-btn-secondary"
                onClick={() => alert('¡Gracias por evaluar la información de tu orden!')}
              >
                Evalúa la información de tu OF
              </button>
            </div>
          </div>
        ) : (
          <div className="seg-empty-placeholder">
            <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#ccc" strokeWidth="1.5">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <p>Ingresa un número de orden para ver el estado de tu envío.</p>
          </div>
        )}
      </div>

      {/* Signature/Photo Evidence Modal */}
      {showEvidenceModal && trackingData.evidence && (
        <div className="seg-modal-backdrop" onClick={() => setShowEvidenceModal(false)}>
          <div className="seg-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="seg-modal-header">
              <h3>Evidencia Digital de Entrega</h3>
              <button className="seg-modal-close" onClick={() => setShowEvidenceModal(false)}>×</button>
            </div>
            
            <div className="seg-modal-body">
              <div className="seg-evidence-row-item">
                <span className="seg-ev-label">Recibido por:</span>
                <strong className="seg-ev-value">{trackingData.evidence.recipientName}</strong>
              </div>
              <div className="seg-evidence-row-item">
                <span className="seg-ev-label">RUT:</span>
                <span className="seg-ev-value">{trackingData.evidence.rut}</span>
              </div>
              <div className="seg-evidence-row-item">
                <span className="seg-ev-label">Fecha y Hora:</span>
                <span className="seg-ev-value">{trackingData.evidence.date}</span>
              </div>
              
              <div className="seg-signature-box">
                <span className="seg-signature-lbl">Firma Digital:</span>
                <div className="seg-signature-img-wrapper">
                  <img src={trackingData.evidence.signatureUrl} alt="Firma" style={{ height: '50px' }} />
                </div>
              </div>

              <div className="seg-photo-box">
                <span className="seg-photo-lbl">Fotografía de Entrega:</span>
                <img src={trackingData.evidence.photoUrl} alt="Foto del paquete entregado" className="seg-delivery-photo" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Seguimiento;
