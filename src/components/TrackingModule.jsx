import React, { useState, useMemo } from 'react';
import './TrackingModule.css';

// Dataset realista con órdenes repartidas en meses (Agosto, Julio, Junio)
const allOrdersDatabase = [
  // ==================== AGOSTO 2026 ====================
  {
    id: '222583926',
    date: '26/08/2026 09:15',
    period: '2026-08',
    recipient: 'Agrícola Norte S.A.',
    rut: '76.452.120-K',
    origin: 'Santiago',
    destination: 'Antofagasta',
    deliveryType: 'Domicilio',
    status: 'incident',
    statusLabel: 'Incidencia',
    incidentReason: 'Dirección incompleta / Falta N° de local',
    service: 'Starken Express',
    payment: 'Cta Cte',
    total: '$18.450',
    steps: [
      { name: 'Solicitud Creada', date: '26 Ago, 09:15', done: true },
      { name: 'Recepcionado Starken HUB Enea', date: '26 Ago, 14:30', done: true },
      { name: 'En Tránsito Interurbano', date: '26 Ago, 22:00', done: true },
      { name: 'Arribo a Sucursal Antofagasta', date: '27 Ago, 08:30', done: true },
      { name: 'En Reparto a Domicilio', date: '27 Ago, 09:45', done: true },
      { name: 'Incidencia en Entrega', date: '27 Ago, 11:20', alert: true, note: 'Dirección no encontrada por móvil 14.' }
    ]
  },
  {
    id: '222583927',
    date: '26/08/2026 10:40',
    period: '2026-08',
    recipient: 'Retail SpA (Sucursal Centro)',
    rut: '77.890.340-5',
    origin: 'Santiago',
    destination: 'Concepción',
    deliveryType: 'Sucursal',
    status: 'transit',
    statusLabel: 'En Camino',
    incidentReason: '',
    service: 'Starken Normal',
    payment: 'Cta Cte',
    total: '$9.200',
    steps: [
      { name: 'Solicitud Creada', date: '26 Ago, 10:40', done: true },
      { name: 'Recepcionado Starken HUB Enea', date: '26 Ago, 16:00', done: true },
      { name: 'En Tránsito a Concepción', date: '26 Ago, 23:15', active: true },
      { name: 'Disponible en Sucursal', date: 'Estimado 28 Ago', pending: true },
      { name: 'Retirado por Cliente', date: '--', pending: true }
    ]
  },
  {
    id: '222583928',
    date: '26/08/2026 11:05',
    period: '2026-08',
    recipient: 'Importadora Valle Central',
    rut: '78.112.990-2',
    origin: 'Valparaíso',
    destination: 'La Serena',
    deliveryType: 'Domicilio',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Starken Express',
    payment: 'Cta Cte',
    total: '$14.600',
    steps: [
      { name: 'Solicitud Creada', date: '25 Ago, 08:30', done: true },
      { name: 'Recepcionado Valparaíso Encomiendas', date: '25 Ago, 11:00', done: true },
      { name: 'En Tránsito Interurbano', date: '25 Ago, 19:00', done: true },
      { name: 'En Reparto a Domicilio', date: '26 Ago, 09:10', done: true },
      { name: 'Entregado a Destinatario', date: '26 Ago, 11:05', done: true, note: 'Recibido por Carlos Pinto (RUT: 15.441.234-9)' }
    ]
  },
  {
    id: '222583929',
    date: '26/08/2026 11:30',
    period: '2026-08',
    recipient: 'Comercializadora Sur Ltda.',
    rut: '76.908.432-1',
    origin: 'Santiago',
    destination: 'Puerto Montt',
    deliveryType: 'Domicilio',
    status: 'hub',
    statusLabel: 'En HUB Starken',
    incidentReason: '',
    service: 'Carga Pesada',
    payment: 'Cta Cte',
    total: '$34.500',
    steps: [
      { name: 'Solicitud Creada', date: '26 Ago, 11:30', done: true },
      { name: 'Recepcionado HUB San Bernardo', date: '26 Ago, 15:40', active: true },
      { name: 'En Tránsito Interurbano', date: 'Estimado 27 Ago', pending: true }
    ]
  },
  {
    id: '222583930',
    date: '26/08/2026 12:10',
    period: '2026-08',
    recipient: 'Distribuidora Los Lagos',
    rut: '79.223.411-8',
    origin: 'Temuco',
    destination: 'Osorno',
    deliveryType: 'Domicilio',
    status: 'created',
    statusLabel: 'Creado / Listo',
    incidentReason: '',
    service: 'Starken Normal',
    payment: 'Cta Cte',
    total: '$7.800',
    steps: [
      { name: 'Solicitud Creada por Empresa', date: '26 Ago, 12:10', active: true },
      { name: 'Pendiente de Retiro / Entrega en Sucursal', date: '--', pending: true }
    ]
  },
  {
    id: '222583931',
    date: '25/08/2026 15:45',
    period: '2026-08',
    recipient: 'Laboratorios Andinos S.A.',
    rut: '76.102.304-4',
    origin: 'Santiago',
    destination: 'Iquique',
    deliveryType: 'Domicilio',
    status: 'incident',
    statusLabel: 'Incidencia',
    incidentReason: 'Destinatario no responde teléfono ni timbre',
    service: 'Starken Express',
    payment: 'Cta Cte',
    total: '$22.100',
    steps: [
      { name: 'Solicitud Creada', date: '24 Ago, 10:00', done: true },
      { name: 'Recepcionado HUB Enea', date: '24 Ago, 14:00', done: true },
      { name: '1er Intento de Entrega Fallido', date: '25 Ago, 15:45', alert: true, note: 'Sin morador en horario de visita.' }
    ]
  },
  {
    id: '222583932',
    date: '25/08/2026 16:20',
    period: '2026-08',
    recipient: 'Constructora del Maule',
    rut: '77.301.889-0',
    origin: 'Rancagua',
    destination: 'Talca',
    deliveryType: 'Domicilio',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Starken Normal',
    payment: 'Cta Cte',
    total: '$11.300',
    steps: [
      { name: 'Solicitud Creada', date: '24 Ago, 16:00', done: true },
      { name: 'Entregado en Obra', date: '25 Ago, 16:20', done: true }
    ]
  },

  // ==================== JULIO 2026 ====================
  {
    id: '222581100',
    date: '29/07/2026 10:00',
    period: '2026-07',
    recipient: 'Tecnologías del Pacífico SpA',
    rut: '76.221.800-4',
    origin: 'Santiago',
    destination: 'Rancagua',
    deliveryType: 'Domicilio',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Starken Express',
    payment: 'Cta Cte',
    total: '$8.900',
    steps: [
      { name: 'Solicitud Creada', date: '29 Jul, 10:00', done: true },
      { name: 'Entregado a Destinatario', date: '30 Jul, 11:30', done: true }
    ]
  },
  {
    id: '222581101',
    date: '25/07/2026 14:20',
    period: '2026-07',
    recipient: 'Agrocomercial Los Andes',
    rut: '77.554.123-9',
    origin: 'Talca',
    destination: 'Curicó',
    deliveryType: 'Sucursal',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Starken Normal',
    payment: 'Cta Cte',
    total: '$6.500',
    steps: [
      { name: 'Solicitud Creada', date: '25 Jul, 14:20', done: true },
      { name: 'Entregado en Sucursal Curicó', date: '26 Jul, 16:00', done: true }
    ]
  },
  {
    id: '222581102',
    date: '20/07/2026 09:30',
    period: '2026-07',
    recipient: 'Inversiones Mineras del Norte',
    rut: '78.990.112-6',
    origin: 'Santiago',
    destination: 'Calama',
    deliveryType: 'Domicilio',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Carga Pesada',
    payment: 'Cta Cte',
    total: '$48.000',
    steps: [
      { name: 'Solicitud Creada', date: '20 Jul, 09:30', done: true },
      { name: 'Entregado en Faena', date: '22 Jul, 15:00', done: true }
    ]
  },

  // ==================== JUNIO 2026 ====================
  {
    id: '222579001',
    date: '18/06/2026 11:15',
    period: '2026-06',
    recipient: 'Distribuidora Austral',
    rut: '76.887.332-1',
    origin: 'Santiago',
    destination: 'Punta Arenas',
    deliveryType: 'Domicilio',
    status: 'delivered',
    statusLabel: 'Entregado',
    incidentReason: '',
    service: 'Starken Express',
    payment: 'Cta Cte',
    total: '$38.200',
    steps: [
      { name: 'Solicitud Creada', date: '18 Jun, 11:15', done: true },
      { name: 'Entregado a Destinatario', date: '21 Jun, 12:40', done: true }
    ]
  }
];

const periodStatsMap = {
  '2026-08': { all: 2988, created: 320, hub: 410, transit: 390, delivered: 1850, incident: 18 },
  '2026-07': { all: 3120, created: 0, hub: 0, transit: 0, delivered: 3105, incident: 15 },
  '2026-06': { all: 2840, created: 0, hub: 0, transit: 0, delivered: 2828, incident: 12 },
  'custom': { all: 3050, created: 320, hub: 410, transit: 390, delivered: 1912, incident: 18 }
};

const TrackingModule = () => {
  const [database, setDatabase] = useState(allOrdersDatabase);
  const [selectedPeriod, setSelectedPeriod] = useState('2026-08');
  const [activeKpiFilter, setActiveKpiFilter] = useState('all'); // all, created, hub, transit, delivered, incident
  
  // Buscador Global de OFs
  const [globalOfSearch, setGlobalOfSearch] = useState('');
  const [directSearchFound, setDirectSearchFound] = useState(null);

  // Filtros internos de la tabla
  const [tableSearch, setTableSearch] = useState('');
  const [deliveryTypeFilter, setDeliveryTypeFilter] = useState('all'); // all, Domicilio, Sucursal
  
  // Drawer lateral de detalle
  const [selectedOrder, setSelectedOrder] = useState(null);
  
  // Modal de búsqueda masiva
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [bulkInput, setBulkInput] = useState('');

  // Formulario de resolución de incidencia en Drawer
  const [resolveNote, setResolveNote] = useState('');
  const [isResolvedSuccess, setIsResolvedSuccess] = useState(false);

  // KPIs dinámicos según el período seleccionado
  const currentKpiStats = useMemo(() => {
    return periodStatsMap[selectedPeriod] || periodStatsMap['2026-08'];
  }, [selectedPeriod]);

  // Manejador de búsqueda global de OF
  const handleGlobalSearch = (e) => {
    if (e) e.preventDefault();
    if (!globalOfSearch.trim()) {
      setDirectSearchFound(null);
      return;
    }
    const q = globalOfSearch.trim().toLowerCase();
    const found = database.find(o => o.id.toLowerCase().includes(q));
    if (found) {
      setDirectSearchFound(found);
      setSelectedOrder(found); // Abre directamente el drawer
    } else {
      setDirectSearchFound('not_found');
    }
  };

  const handleClearGlobalSearch = () => {
    setGlobalOfSearch('');
    setDirectSearchFound(null);
  };

  const handleBulkSubmit = () => {
    if (!bulkInput.trim()) return;
    const ids = bulkInput.split(/[\n, ]+/).filter(Boolean);
    if (ids.length > 0) {
      setGlobalOfSearch(ids[0]);
      const found = database.find(o => o.id.includes(ids[0]));
      if (found) {
        setDirectSearchFound(found);
        setSelectedOrder(found);
      }
    }
    setIsBulkModalOpen(false);
  };

  // Filtrado de órdenes para la tabla
  const displayedOrders = useMemo(() => {
    // Si hay una búsqueda global directa activa, mostramos la orden buscada
    if (directSearchFound && directSearchFound !== 'not_found') {
      return [directSearchFound];
    }

    return database.filter(order => {
      // 1. Filtro por Período / Mes
      if (selectedPeriod !== 'custom' && order.period !== selectedPeriod) {
        return false;
      }

      // 2. Filtro por KPI activo
      if (activeKpiFilter !== 'all' && order.status !== activeKpiFilter) {
        return false;
      }

      // 3. Filtro por Modalidad (Domicilio / Sucursal)
      if (deliveryTypeFilter !== 'all' && order.deliveryType !== deliveryTypeFilter) {
        return false;
      }

      // 4. Filtro por texto en tabla (Cliente, RUT o Destino)
      if (tableSearch.trim()) {
        const q = tableSearch.toLowerCase().trim();
        const matchId = order.id.toLowerCase().includes(q);
        const matchRec = order.recipient.toLowerCase().includes(q);
        const matchRut = order.rut.toLowerCase().includes(q);
        const matchDest = order.destination.toLowerCase().includes(q);
        if (!matchId && !matchRec && !matchRut && !matchDest) return false;
      }

      return true;
    });
  }, [database, selectedPeriod, activeKpiFilter, deliveryTypeFilter, tableSearch, directSearchFound]);

  const handleKpiClick = (filterKey) => {
    setDirectSearchFound(null);
    if (activeKpiFilter === filterKey) {
      setActiveKpiFilter('all');
    } else {
      setActiveKpiFilter(filterKey);
    }
  };

  const handleResetFilters = () => {
    setActiveKpiFilter('all');
    setTableSearch('');
    setDeliveryTypeFilter('all');
    setDirectSearchFound(null);
    setGlobalOfSearch('');
  };

  const handleResolveIncident = (orderId) => {
    if (!resolveNote.trim()) return;
    setDatabase(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status: 'transit',
          statusLabel: 'Reagendado en Ruta',
          incidentReason: '',
          steps: [
            ...o.steps,
            { name: 'Incidencia Subsanada por Empresa', date: 'Hoy, ahora', done: true, note: resolveNote }
          ]
        };
      }
      return o;
    }));
    setIsResolvedSuccess(true);
    setTimeout(() => {
      setIsResolvedSuccess(false);
      setResolveNote('');
      setSelectedOrder(prev => prev ? {
        ...prev,
        status: 'transit',
        statusLabel: 'Reagendado en Ruta',
        incidentReason: ''
      } : null);
    }, 1500);
  };

  const exportToCSV = () => {
    const headers = "N° OF,Fecha,Destinatario,RUT,Origen,Destino,Tipo Entrega,Estado,Servicio,Total\n";
    const rows = displayedOrders.map(o => 
      `"${o.id}","${o.date}","${o.recipient}","${o.rut}","${o.origin}","${o.destination}","${o.deliveryType}","${o.statusLabel}","${o.service}","${o.total}"`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `reporte_seguimiento_starken_${selectedPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getPeriodLabel = (p) => {
    if (p === '2026-08') return 'Agosto 2026';
    if (p === '2026-07') return 'Julio 2026';
    if (p === '2026-06') return 'Junio 2026';
    return 'Últimos 30 días';
  };

  return (
    <div className="tm-container">
      {/* 1. HEADER / TOOLBAR SUPERIOR */}
      <div className="tm-header-toolbar">
        <div className="tm-title-group">
          <h2>
            <svg viewBox="0 0 24 24" width="22" height="22" stroke="#6366f1" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"></circle>
              <polyline points="12 6 12 12 16 14"></polyline>
            </svg>
            Seguimiento y Control de Envíos
          </h2>
          <p>Supervisa el ciclo de vida de tus órdenes de flete en tiempo real y gestiona incidencias</p>
        </div>

        <button className="tm-btn-export" onClick={exportToCSV} title="Descargar reporte en formato Excel/CSV">
          <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          Exportar Reporte CSV
        </button>
      </div>

      {/* 2. BUSCADOR GLOBAL DE OFs (RASTREO DIRECTO EN TODO EL HISTORIAL) */}
      <div className="tm-search-card">
        <form className="tm-search-form" onSubmit={handleGlobalSearch}>
          <div className="tm-search-input-wrapper">
            <svg className="tm-search-icon" viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            <input 
              type="text"
              className="tm-search-input"
              placeholder="Rastrear N° de OF directa (ej: 222583926) - Búsqueda global en todo el historial..."
              value={globalOfSearch}
              onChange={(e) => setGlobalOfSearch(e.target.value)}
            />
            {globalOfSearch && (
              <button type="button" className="tm-clear-btn" onClick={handleClearGlobalSearch} title="Limpiar búsqueda">
                ✕
              </button>
            )}
          </div>

          <button type="submit" className="tm-btn-primary">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
            Buscar OF
          </button>

          <button type="button" className="tm-btn-bulk" onClick={() => setIsBulkModalOpen(true)} title="Buscar múltiples órdenes pegando lista de OFs">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
            </svg>
            Búsqueda Masiva
          </button>
        </form>

        {directSearchFound && directSearchFound !== 'not_found' && (
          <div className="tm-direct-search-banner">
            <span>
              ✓ <strong>OF #{directSearchFound.id}</strong> localizada en el historial ({getPeriodLabel(directSearchFound.period)}).
            </span>
            <button type="button" onClick={handleClearGlobalSearch}>
              Ver listado mensual de {getPeriodLabel(selectedPeriod)}
            </button>
          </div>
        )}

        {directSearchFound === 'not_found' && (
          <div className="tm-direct-search-banner" style={{ background: '#fef2f2', borderColor: '#fca5a5', color: '#991b1b' }}>
            <span>
              ✕ No se encontró ninguna orden con el número <strong>"{globalOfSearch}"</strong> en el historial.
            </span>
            <button type="button" style={{ color: '#dc2626' }} onClick={handleClearGlobalSearch}>
              Limpiar
            </button>
          </div>
        )}
      </div>

      {/* 3. BLOQUE DE RESUMEN MENSUAL Y KPIS COMPACTOS */}
      <div className="tm-kpi-container">
        <div className="tm-kpi-header-row">
          <div className="tm-kpi-section-title">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="#6366f1" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
              <line x1="16" y1="2" x2="16" y2="6"></line>
              <line x1="8" y1="2" x2="8" y2="6"></line>
              <line x1="3" y1="10" x2="21" y2="10"></line>
            </svg>
            <span>Rendimiento y Estados del Período</span>
          </div>

          <div className="tm-kpi-controls">
            <div className="tm-period-selector">
              <span>📅 Período:</span>
              <select 
                value={selectedPeriod} 
                onChange={(e) => {
                  setSelectedPeriod(e.target.value);
                  setDirectSearchFound(null);
                }}
              >
                <option value="2026-08">Agosto 2026 (Mes actual)</option>
                <option value="2026-07">Julio 2026</option>
                <option value="2026-06">Junio 2026</option>
                <option value="custom">Últimos 30 días</option>
              </select>
            </div>

            <div className="tm-stat-pill">
              <span>Total Período:</span>
              <strong>{currentKpiStats.all.toLocaleString()} OFs</strong>
            </div>
          </div>
        </div>

        {/* Grid de 6 KPI Cards Compactas */}
        <div className="tm-kpi-grid">
          {/* Todas */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'all' && !directSearchFound ? 'active' : ''}`}
            onClick={() => handleKpiClick('all')}
            title="Ver todas las órdenes del mes"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-all">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <line x1="8" y1="6" x2="21" y2="6"></line>
                <line x1="8" y1="12" x2="21" y2="12"></line>
                <line x1="8" y1="18" x2="21" y2="18"></line>
                <line x1="3" y1="6" x2="3.01" y2="6"></line>
                <line x1="3" y1="12" x2="3.01" y2="12"></line>
                <line x1="3" y1="18" x2="3.01" y2="18"></line>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value">{currentKpiStats.all.toLocaleString()}</span>
              <span className="tm-kpi-label">Todas las OFs</span>
              <span className="tm-kpi-sub">{getPeriodLabel(selectedPeriod)}</span>
            </div>
            {activeKpiFilter === 'all' && !directSearchFound && <div className="tm-kpi-active-indicator" />}
          </div>

          {/* Creadas */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'created' ? 'active' : ''}`}
            onClick={() => handleKpiClick('created')}
            title="Filtrar por órdenes creadas / listas para retiro"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-created">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value">{currentKpiStats.created}</span>
              <span className="tm-kpi-label">Creadas</span>
              <span className="tm-kpi-sub">Listas para retiro</span>
            </div>
            {activeKpiFilter === 'created' && <div className="tm-kpi-active-indicator" />}
          </div>

          {/* En HUB Starken */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'hub' ? 'active' : ''}`}
            onClick={() => handleKpiClick('hub')}
            title="Filtrar por órdenes recepcionadas en Starken"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-hub">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value">{currentKpiStats.hub}</span>
              <span className="tm-kpi-label">En Starken</span>
              <span className="tm-kpi-sub">Recepcionadas</span>
            </div>
            {activeKpiFilter === 'hub' && <div className="tm-kpi-active-indicator" />}
          </div>

          {/* En Ruta / Reparto */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'transit' ? 'active' : ''}`}
            onClick={() => handleKpiClick('transit')}
            title="Filtrar por órdenes en ruta / transporte"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-transit">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <rect x="1" y="3" width="15" height="13"></rect>
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value">{currentKpiStats.transit}</span>
              <span className="tm-kpi-label">En Ruta</span>
              <span className="tm-kpi-sub">Hacia destino</span>
            </div>
            {activeKpiFilter === 'transit' && <div className="tm-kpi-active-indicator" />}
          </div>

          {/* Entregadas */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'delivered' ? 'active' : ''}`}
            onClick={() => handleKpiClick('delivered')}
            title="Filtrar por órdenes entregadas"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-delivered">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                <polyline points="22 4 12 14.01 9 11.01"></polyline>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value">{currentKpiStats.delivered.toLocaleString()}</span>
              <span className="tm-kpi-label">Entregadas</span>
              <span className="tm-kpi-sub">98.2% a tiempo</span>
            </div>
            {activeKpiFilter === 'delivered' && <div className="tm-kpi-active-indicator" />}
          </div>

          {/* Incidencias */}
          <div 
            className={`tm-kpi-card ${activeKpiFilter === 'incident' ? 'active' : ''}`}
            onClick={() => handleKpiClick('incident')}
            title="Filtrar por órdenes con incidencia activa"
          >
            <div className="tm-kpi-icon-box tm-kpi-icon-incidents">
              <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2" fill="none">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
              </svg>
            </div>
            <div className="tm-kpi-content">
              <span className="tm-kpi-value" style={{ color: '#dc2626' }}>{currentKpiStats.incident}</span>
              <span className="tm-kpi-label" style={{ color: '#b91c1c' }}>Incidencias</span>
              <span className="tm-kpi-sub">Requiere acción</span>
            </div>
            {activeKpiFilter === 'incident' && <div className="tm-kpi-active-indicator" />}
          </div>
        </div>
      </div>

      {/* 4. DATA TABLE Y FILTROS CONTEXTUALES */}
      <div className="tm-table-card">
        <div className="tm-table-header-bar">
          <div className="tm-table-filter-info">
            <span>Listado de {getPeriodLabel(selectedPeriod)}:</span>
            <span className="tm-filter-badge">
              {activeKpiFilter === 'all' && 'Todas'}
              {activeKpiFilter === 'created' && 'Creadas / Por Retirar'}
              {activeKpiFilter === 'hub' && 'En HUB Starken'}
              {activeKpiFilter === 'transit' && 'En Ruta'}
              {activeKpiFilter === 'delivered' && 'Entregadas'}
              {activeKpiFilter === 'incident' && 'Con Incidencia'}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}>
              ({displayedOrders.length} {displayedOrders.length === 1 ? 'registro' : 'registros'})
            </span>
          </div>

          <div className="tm-table-controls-group">
            {/* Buscador interno por cliente, RUT o comuna */}
            <div className="tm-table-quick-search">
              <svg viewBox="0 0 24 24" width="14" height="14" stroke="#94a3b8" strokeWidth="2" fill="none">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input 
                type="text" 
                placeholder="Filtrar por cliente, RUT o destino..."
                value={tableSearch}
                onChange={(e) => setTableSearch(e.target.value)}
              />
            </div>

            {/* Dropdown de Modalidad */}
            <select 
              className="tm-select-delivery"
              value={deliveryTypeFilter}
              onChange={(e) => setDeliveryTypeFilter(e.target.value)}
            >
              <option value="all">Modalidad: Todas</option>
              <option value="Domicilio">A Domicilio</option>
              <option value="Sucursal">A Sucursal</option>
            </select>

            {(activeKpiFilter !== 'all' || tableSearch || deliveryTypeFilter !== 'all' || directSearchFound) && (
              <button className="tm-btn-reset-filters" onClick={handleResetFilters}>
                Limpiar filtros
              </button>
            )}
          </div>
        </div>

        <div className="tm-table-wrapper">
          <table className="tm-table">
            <thead>
              <tr>
                <th>N° OF</th>
                <th>Fecha Emisión</th>
                <th>Destinatario / RUT</th>
                <th>Ruta</th>
                <th>Modalidad</th>
                <th>Estado Actual</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {displayedOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                      <svg viewBox="0 0 24 24" width="36" height="36" stroke="#cbd5e1" strokeWidth="1.5" fill="none">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                      </svg>
                      <strong>No se encontraron órdenes para este filtro en {getPeriodLabel(selectedPeriod)}.</strong>
                      <span style={{ fontSize: '0.75rem' }}>Prueba cambiando el mes, seleccionando otra tarjeta o limpiando el filtro de búsqueda.</span>
                      <button 
                        className="tm-btn-bulk" 
                        style={{ marginTop: '8px', height: '32px', fontSize: '0.75rem' }} 
                        onClick={handleResetFilters}
                      >
                        Restablecer filtros
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                displayedOrders.map(order => (
                  <tr key={order.id} className={selectedOrder?.id === order.id ? 'selected' : ''}>
                    <td>
                      <span className="tm-of-cell" onClick={() => setSelectedOrder(order)}>
                        #{order.id}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.75rem', color: '#64748b' }}>
                      {order.date}
                    </td>
                    <td>
                      <div className="tm-dest-cell">
                        <strong>{order.recipient}</strong>
                        <span>{order.rut}</span>
                      </div>
                    </td>
                    <td>
                      <div className="tm-route-cell">
                        <span>{order.origin}</span>
                        <span className="tm-route-arrow">→</span>
                        <strong>{order.destination}</strong>
                      </div>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: order.deliveryType === 'Domicilio' ? '#0369a1' : '#7c3aed' }}>
                        {order.deliveryType}
                      </span>
                    </td>
                    <td>
                      <span className={`tm-status-badge tm-status-${order.status}`}>
                        <span className="tm-status-dot" />
                        {order.statusLabel}
                      </span>
                      {order.incidentReason && (
                        <div style={{ fontSize: '0.6875rem', color: '#dc2626', marginTop: '2px', fontWeight: 500 }}>
                          {order.incidentReason}
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="tm-row-actions">
                        <button 
                          className="tm-btn-action tm-btn-action-primary"
                          onClick={() => setSelectedOrder(order)}
                          title="Ver traza completa en panel lateral"
                        >
                          <svg viewBox="0 0 24 24" width="12" height="12" stroke="currentColor" strokeWidth="2.5" fill="none">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                          Ver Traza
                        </button>
                        {order.status === 'incident' && (
                          <button 
                            className="tm-btn-action tm-btn-action-warning"
                            onClick={() => setSelectedOrder(order)}
                            title="Gestionar y corregir incidencia"
                          >
                            ⚡ Resolver
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Paginación */}
        <div className="tm-pagination-bar">
          <span>Mostrando {displayedOrders.length} de {currentKpiStats.all.toLocaleString()} órdenes registradas</span>
          <div className="tm-pagination-btns">
            <button className="tm-page-btn" disabled>«</button>
            <button className="tm-page-btn active">1</button>
            <button className="tm-page-btn" disabled>»</button>
          </div>
        </div>
      </div>

      {/* 5. MODAL DE BÚSQUEDA MASIVA */}
      {isBulkModalOpen && (
        <div className="tm-bulk-modal-backdrop" onClick={() => setIsBulkModalOpen(false)}>
          <div className="tm-bulk-modal" onClick={e => e.stopPropagation()}>
            <h3>Búsqueda Masiva de OFs</h3>
            <p>Ingresa hasta 50 números de seguimiento separados por coma, espacio o salto de línea:</p>
            <textarea 
              className="tm-bulk-textarea"
              placeholder="Ejemplo:&#10;222583926&#10;222583927&#10;222581100"
              value={bulkInput}
              onChange={e => setBulkInput(e.target.value)}
            />
            <div className="tm-bulk-actions">
              <button className="tm-btn-bulk" onClick={() => setIsBulkModalOpen(false)}>Cancelar</button>
              <button className="tm-btn-primary" onClick={handleBulkSubmit}>Buscar Lote</button>
            </div>
          </div>
        </div>
      )}

      {/* 6. DRAWER LATERAL DE TRAZA (SLIDE-OVER PANEL) */}
      {selectedOrder && (
        <div className="tm-drawer-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="tm-drawer-panel" onClick={e => e.stopPropagation()}>
            <div className="tm-drawer-header">
              <div className="tm-drawer-title-group">
                <h3>
                  <svg viewBox="0 0 24 24" width="20" height="20" stroke="#6366f1" strokeWidth="2.5" fill="none">
                    <circle cx="12" cy="12" r="10"></circle>
                    <polyline points="12 6 12 12 16 14"></polyline>
                  </svg>
                  Orden de Flete #{selectedOrder.id}
                </h3>
                <p>{selectedOrder.origin} → {selectedOrder.destination} • {selectedOrder.service}</p>
              </div>
              <button className="tm-drawer-close" onClick={() => setSelectedOrder(null)} title="Cerrar panel">
                ✕
              </button>
            </div>

            <div className="tm-drawer-body">
              {/* Tarjeta Resumen */}
              <div className="tm-drawer-meta-card">
                <div className="tm-meta-item">
                  <label>Destinatario</label>
                  <span>{selectedOrder.recipient}</span>
                </div>
                <div className="tm-meta-item">
                  <label>RUT Receptor</label>
                  <span>{selectedOrder.rut}</span>
                </div>
                <div className="tm-meta-item">
                  <label>Modalidad</label>
                  <span>{selectedOrder.deliveryType}</span>
                </div>
                <div className="tm-meta-item">
                  <label>Forma de Pago</label>
                  <span>{selectedOrder.payment} ({selectedOrder.total})</span>
                </div>
              </div>

              {/* Formulario de resolución si tiene incidencia */}
              {selectedOrder.status === 'incident' && (
                <div className="tm-drawer-incident-box">
                  <h4>
                    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth="2.5" fill="none">
                      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>
                    </svg>
                    Incidencia Detectada
                  </h4>
                  <p>{selectedOrder.incidentReason}</p>
                  
                  {isResolvedSuccess ? (
                    <div style={{ color: '#15803d', fontWeight: 700, fontSize: '0.8125rem', padding: '6px 0' }}>
                      ✓ ¡Instrucción guardada exitosamente! El despacho se ha reactivado.
                    </div>
                  ) : (
                    <div className="tm-incident-form">
                      <label style={{ fontSize: '0.6875rem', fontWeight: 700, color: '#9f1239' }}>Instrucción o corrección para el transportista:</label>
                      <input 
                        type="text" 
                        placeholder="Ej: Corregir a Depto 402B / Entregar a conserjería"
                        value={resolveNote}
                        onChange={e => setResolveNote(e.target.value)}
                      />
                      <button 
                        className="tm-btn-primary" 
                        style={{ height: '36px', fontSize: '0.75rem', marginTop: '4px' }}
                        onClick={() => handleResolveIncident(selectedOrder.id)}
                      >
                        Confirmar y Reactivar Despacho
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Timeline Vertical Paso a Paso */}
              <div>
                <h4 style={{ margin: '0 0 14px 0', fontSize: '0.875rem', fontWeight: 800, color: '#0f172a' }}>
                  Historial de Movimientos (Traza Oficial)
                </h4>
                
                <div className="tm-timeline">
                  {selectedOrder.steps.map((step, idx) => {
                    const isLast = idx === selectedOrder.steps.length - 1;
                    return (
                      <div key={idx} className={`tm-timeline-step ${step.done ? 'completed' : ''}`}>
                        {!isLast && <div className="tm-timeline-line" />}
                        
                        <div className={`tm-timeline-dot ${step.done ? 'done' : step.active ? 'active' : step.alert ? 'alert' : 'pending'}`}>
                          {step.done ? '✓' : step.alert ? '!' : (idx + 1)}
                        </div>

                        <div className="tm-timeline-info">
                          <h4>{step.name}</h4>
                          {step.note && (
                            <p style={{ color: step.alert ? '#dc2626' : '#475569', fontWeight: 500 }}>
                              {step.note}
                            </p>
                          )}
                          <span className="tm-timeline-time">{step.date}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Comprobante / Etiqueta */}
              <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', paddingTop: '16px', borderTop: '1px solid #e2e8f0' }}>
                <button 
                  className="tm-btn-bulk" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => alert(`Descargando Etiqueta digital para OF #${selectedOrder.id}...`)}
                >
                  📄 Descargar Etiqueta
                </button>
                <button 
                  className="tm-btn-primary" 
                  style={{ flex: 1, justifyContent: 'center' }}
                  onClick={() => setSelectedOrder(null)}
                >
                  Listo
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TrackingModule;
