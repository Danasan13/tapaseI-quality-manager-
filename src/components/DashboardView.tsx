import React, { useMemo, useState } from 'react';
import { ArrowRight, Plus, Search, X } from 'lucide-react';
import { QMSState, TableroElectrico, UsuarioSistema } from '../types/qms';
import {
  evaluarValidacionNormativaOrden,
  getEstadoEquipo,
  getPermisosRol,
} from '../utils/rulesEngine';
import { EstadoTableroTag } from './StatusText';

interface DashboardViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  onSelectTablero: (tableroId: string) => void;
  onCreateOrdenYTablero: (payload: {
    numeroOF: string;
    cliente: string;
    nitCliente: string;
    paisId: string | null;
    familiaId: string;
    descripcionProyecto: string;
    fechaEntregaCompromiso: string;
    numeroSerie: string;
    lote: string;
    nombreTablero: string;
    autorizadoCliente: boolean;
  }) => void;
}

type FiltroEstado = 'Todos' | 'En proceso' | 'No conforme' | 'Pend. liberación' | 'Liberado';

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  usuario,
  onSelectTablero,
  onCreateOrdenYTablero,
}) => {
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState<FiltroEstado>('Todos');
  const [showNewModal, setShowNewModal] = useState(false);

  // New Order Form State
  const [numeroOF, setNumeroOF] = useState('OF-2026-018');
  const [cliente, setCliente] = useState('');
  const [nitCliente, setNitCliente] = useState('');
  const [paisId, setPaisId] = useState<string>('pais-co');
  const [familiaId, setFamiliaId] = useState<string>(state.familias[0]?.id || 'fam-ccm');
  const [descripcionProyecto, setDescripcionProyecto] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState('2026-12-30');
  const [numeroSerie, setNumeroSerie] = useState('TP-26-018-01');
  const [lote, setLote] = useState('LOTE-2026-12B');
  const [nombreTablero, setNombreTablero] = useState('');
  const [autorizadoCliente, setAutorizadoCliente] = useState(false);

  const permisos = getPermisosRol(usuario.rol);
  const esAuditor = usuario.rol === 'Auditor/Cliente';

  // Filter by environment and RN-08 Auditor/Cliente segregation
  const tablerosVisibles = useMemo(() => {
    return state.tableros.filter((t) => {
      if (t.entorno !== state.entornoActivo) return false;
      if (esAuditor) {
        const orden = state.ordenes.find((o) => o.id === t.ordenId);
        const enLista = usuario.ordenesAutorizadasIds?.includes(t.ordenId);
        return Boolean(t.autorizadoCliente && orden?.autorizadoCliente && enLista);
      }
      return true;
    });
  }, [state.tableros, state.ordenes, state.entornoActivo, esAuditor, usuario.ordenesAutorizadasIds]);

  const tablerosFiltrados = useMemo(() => {
    return tablerosVisibles.filter((t) => {
      const orden = state.ordenes.find((o) => o.id === t.ordenId);
      const q = busqueda.trim().toLowerCase();
      if (q) {
        const match =
          t.numeroOF.toLowerCase().includes(q) ||
          t.numeroSerie.toLowerCase().includes(q) ||
          t.lote.toLowerCase().includes(q) ||
          t.nombreTablero.toLowerCase().includes(q) ||
          (orden?.cliente.toLowerCase().includes(q) ?? false);
        if (!match) return false;
      }
      if (filtro === 'En proceso') {
        return (
          t.estado === 'En fabricación' ||
          t.estado === 'Inspección en proceso' ||
          t.estado === 'Plan de inspección aprobado' ||
          t.estado === 'Requisitos en revisión' ||
          t.estado === 'Pedido recibido' ||
          t.estado === 'Pendiente de pruebas finales'
        );
      }
      if (filtro === 'No conforme') {
        return t.estado === 'No conforme / en contención';
      }
      if (filtro === 'Pend. liberación') {
        return t.estado === 'Pendiente de liberación';
      }
      if (filtro === 'Liberado') {
        return t.estado === 'Liberado' || t.estado === 'Entregado';
      }
      return true;
    });
  }, [tablerosVisibles, state.ordenes, busqueda, filtro]);

  // Metrics (restricted for Auditor/Cliente per RN-08)
  const kpis = useMemo(() => {
    const enProceso = tablerosVisibles.filter(
      (t) => t.estado !== 'Liberado' && t.estado !== 'Entregado'
    ).length;
    const ncAbiertas = state.noConformidades.filter(
      (nc) => nc.entorno === state.entornoActivo && nc.estado !== 'Cerrada'
    ).length;
    const calibProxima = state.equiposMedicion.filter((eq) => {
      if (eq.entorno !== state.entornoActivo) return false;
      const st = getEstadoEquipo(eq);
      return st.estado === 'Próximo a vencer' || st.estado === 'Vencido';
    }).length;
    const listosLiberacion = tablerosVisibles.filter(
      (t) => t.estado === 'Pendiente de liberación'
    ).length;
    return { enProceso, ncAbiertas, calibProxima, listosLiberacion };
  }, [tablerosVisibles, state.noConformidades, state.equiposMedicion, state.entornoActivo]);

  const getProgresoTablero = (tablero: TableroElectrico) => {
    const itp = state.planesInspeccion.find((p) => p.id === tablero.planInspeccionId);
    const total = itp?.puntosControl.filter((p) => p.obligatorio).length || 0;
    const ejecs = state.ejecuciones.filter((e) => e.tableroId === tablero.id);
    const aprobados =
      itp?.puntosControl.filter((pt) => {
        if (!pt.obligatorio) return false;
        const evals = ejecs.filter((e) => e.puntoControlId === pt.id);
        const ult = evals[evals.length - 1];
        return ult && (ult.resultado === 'De acuerdo a' || ult.resultado === 'N / A');
      }).length || 0;
    return { aprobados, total };
  };

  const handleSubmitNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!numeroOF.trim() || !cliente.trim() || !numeroSerie.trim() || !nombreTablero.trim()) return;
    onCreateOrdenYTablero({
      numeroOF: numeroOF.trim(),
      cliente: cliente.trim(),
      nitCliente: nitCliente.trim() || '900100200-1',
      paisId: paisId === '' ? null : paisId,
      familiaId,
      descripcionProyecto: descripcionProyecto.trim() || `Fabricación ${nombreTablero}`,
      fechaEntregaCompromiso: fechaEntrega,
      numeroSerie: numeroSerie.trim(),
      lote: lote.trim(),
      nombreTablero: nombreTablero.trim(),
      autorizadoCliente,
    });
    setShowNewModal(false);
    setCliente('');
    setNombreTablero('');
    setDescripcionProyecto('');
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Action Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Tablero de Control de Calidad
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {esAuditor
              ? 'Vista autorizada de auditoría y seguimiento documental de órdenes asignadas.'
              : 'Trazabilidad E2E de órdenes de fabricación, tableros eléctricos, compuertas de calidad y liberación.'}
          </p>
        </div>

        {permisos.ordenes.crear && (
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Orden y Tablero</span>
          </button>
        )}
      </div>

      {/* KPI Strip — Hidden internal plant metrics for Auditor/Cliente per RN-08 */}
      {!esAuditor ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="text-xs font-medium text-slate-500">Tableros en Proceso</div>
            <div className="mt-2 text-3xl font-bold text-slate-900 tabular-nums font-mono">
              {kpis.enProceso}
            </div>
            <div className="mt-1 text-xs text-slate-500">Activos en planta / revisión</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="text-xs font-medium text-slate-500">NC Abiertas</div>
            <div
              className={`mt-2 text-3xl font-bold tabular-nums font-mono ${
                kpis.ncAbiertas > 0 ? 'text-red-700' : 'text-emerald-700'
              }`}
            >
              {kpis.ncAbiertas}
            </div>
            <div className="mt-1 text-xs text-slate-500">Bloquean liberación (RN-03)</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="text-xs font-medium text-slate-500">Calibración &lt; 30d / Venc.</div>
            <div
              className={`mt-2 text-3xl font-bold tabular-nums font-mono ${
                kpis.calibProxima > 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {kpis.calibProxima}
            </div>
            <div className="mt-1 text-xs text-slate-500">Equipos con alerta metrológica</div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="text-xs font-medium text-slate-500">Pendientes de Liberación</div>
            <div className="mt-2 text-3xl font-bold text-blue-700 tabular-nums font-mono">
              {kpis.listosLiberacion}
            </div>
            <div className="mt-1 text-xs text-slate-500">En compuerta de Dossier</div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-lg p-4 text-sm text-slate-700">
          Acceso restringido de Auditor / Cliente (RN-08): visualizando únicamente{' '}
          <span className="font-semibold tabular-nums">{tablerosVisibles.length}</span> orden(es)
          autorizada(s). Métricas internas de planta, costos y proveedores permanecen confidenciales.
        </div>
      )}

      {/* Filter & Search Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg">
        <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(['Todos', 'En proceso', 'No conforme', 'Pend. liberación', 'Liberado'] as FiltroEstado[]).map(
              (f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFiltro(f)}
                  className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
                    filtro === f
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f}
                </button>
              )
            )}
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por OF, Serie, Lote o Cliente..."
              aria-label="Buscar órdenes o tableros"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
            />
          </div>
        </div>

        {/* High-Density Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">OF / N° Serie / Lote</th>
                <th className="py-3 px-4">Tablero y Cliente</th>
                <th className="py-3 px-4">País / Normativa</th>
                <th className="py-3 px-4">Estado del Flujo</th>
                <th className="py-3 px-4 text-right">Progreso ITP</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {tablerosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                    No se encontraron tableros para los filtros aplicados en el entorno{' '}
                    <span className="font-mono font-medium">{state.entornoActivo}</span>.
                  </td>
                </tr>
              ) : (
                tablerosFiltrados.map((tablero) => {
                  const orden = state.ordenes.find((o) => o.id === tablero.ordenId);
                  const pais = state.paises.find((p) => p.id === orden?.paisId);
                  const normStatus = evaluarValidacionNormativaOrden(orden, state.normas);
                  const prog = getProgresoTablero(tablero);
                  const ncCount = state.noConformidades.filter(
                    (nc) => nc.tableroId === tablero.id && nc.estado !== 'Cerrada'
                  ).length;

                  return (
                    <tr
                      key={tablero.id}
                      onClick={() => onSelectTablero(tablero.id)}
                      className="hover:bg-slate-50 transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-mono font-semibold text-slate-900 tabular-nums">
                          {tablero.numeroOF}
                        </div>
                        <div className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                          {tablero.numeroSerie} · {tablero.lote}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="font-medium text-slate-900">{tablero.nombreTablero}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">
                          {orden?.cliente}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <div className="text-xs font-medium text-slate-900">
                          {pais ? `${pais.codigo} · ${pais.nombre}` : 'Sin país asignado'}
                        </div>
                        <div
                          className={`text-xs mt-0.5 ${
                            normStatus.valida ? 'text-emerald-700' : 'text-red-700 font-medium'
                          }`}
                        >
                          {normStatus.etiqueta}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top">
                        <EstadoTableroTag
                          estado={tablero.estado}
                          conExcepcion={tablero.conExcepcion}
                        />
                        {ncCount > 0 && (
                          <div className="text-xs text-red-700 mt-0.5 tabular-nums">
                            {ncCount} NC abierta(s)
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 align-top text-right font-mono tabular-nums">
                        <span className="font-semibold text-slate-900">
                          {prog.aprobados} / {prog.total}
                        </span>
                        <div className="w-24 ml-auto h-1.5 bg-slate-200 rounded-full mt-1.5 overflow-hidden">
                          <div
                            className="h-full bg-blue-700"
                            style={{
                              width: `${prog.total > 0 ? Math.round((prog.aprobados / prog.total) * 100) : 0}%`,
                            }}
                          />
                        </div>
                      </td>
                      <td className="py-3.5 px-4 align-top text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectTablero(tablero.id);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 hover:text-blue-800 hover:bg-blue-50 border border-slate-200 rounded-md whitespace-nowrap"
                        >
                          <span>Ficha 360°</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Nueva Orden y Tablero */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Registrar Orden de Fabricación y Tablero
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Entorno activo: <span className="font-mono">{state.entornoActivo}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md"
                aria-label="Cerrar modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitNew} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    N° Orden de Fabricación (OF) *
                  </label>
                  <input
                    type="text"
                    required
                    value={numeroOF}
                    onChange={(e) => setNumeroOF(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fecha Compromiso Entrega *
                  </label>
                  <input
                    type="date"
                    required
                    value={fechaEntrega}
                    onChange={(e) => setFechaEntrega(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Cliente / Razón Social *
                  </label>
                  <input
                    type="text"
                    required
                    value={cliente}
                    onChange={(e) => setCliente(e.target.value)}
                    placeholder="Ej. Industrias Eléctricas del Norte S.A."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    NIT / Identificación Fiscal
                  </label>
                  <input
                    type="text"
                    value={nitCliente}
                    onChange={(e) => setNitCliente(e.target.value)}
                    placeholder="Ej. 900451200-3"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    País / Mercado de Destino (RN-01)
                  </label>
                  <select
                    value={paisId}
                    onChange={(e) => setPaisId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    <option value="">-- Sin país asignado (Bloquea aprobación ITP) --</option>
                    {state.paises.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.codigo} — {p.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Familia de Tablero *
                  </label>
                  <select
                    value={familiaId}
                    onChange={(e) => setFamiliaId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  >
                    {state.familias.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.codigo} — {f.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nombre del Tablero *
                  </label>
                  <input
                    type="text"
                    required
                    value={nombreTablero}
                    onChange={(e) => setNombreTablero(e.target.value)}
                    placeholder="Ej. CCM-480V-P2"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    N° de Serie *
                  </label>
                  <input
                    type="text"
                    required
                    value={numeroSerie}
                    onChange={(e) => setNumeroSerie(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Lote *
                  </label>
                  <input
                    type="text"
                    required
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descripción Técnica del Proyecto
                </label>
                <input
                  type="text"
                  value={descripcionProyecto}
                  onChange={(e) => setDescripcionProyecto(e.target.value)}
                  placeholder="Alcance técnico y requerimientos de entrega..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 pt-1">
                <input
                  type="checkbox"
                  checked={autorizadoCliente}
                  onChange={(e) => setAutorizadoCliente(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Autorizar visibilidad en portal de Auditor/Cliente (RN-08)</span>
              </label>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md"
                >
                  Registrar Orden y Tablero
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
