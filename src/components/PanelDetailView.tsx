import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileCheck2,
  FileText,
  Lock,
  Plus,
  Printer,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  DisposicionNC,
  EjecucionInspeccion,
  EstadoNC,
  EstadoTablero,
  NoConformidad,
  QMSState,
  RequisitoYPlano,
  TableroElectrico,
  UsuarioSistema,
} from '../types/qms';
import {
  detectarPlanosObsoletosEnTablero,
  ESTADOS_FLUJO_ORDENADOS,
  evaluarCompuertaLiberacion,
  evaluarValidacionNormativaOrden,
  exportarCSV,
  getPermisosRol,
} from '../utils/rulesEngine';
import { EstadoNormaTag, EstadoNCTag, EstadoPlanoTag, EstadoTableroTag } from './StatusText';

export type TabFicha360 =
  | 'resumen'
  | 'planos'
  | 'normas'
  | 'recepcion'
  | 'proceso'
  | 'finales'
  | 'nc'
  | 'liberacion';

interface PanelDetailViewProps {
  tablero: TableroElectrico;
  state: QMSState;
  usuario: UsuarioSistema;
  onBack: () => void;
  onUpdateOrdenPais: (ordenId: string, paisId: string | null) => void;
  onAdvanceEstado: (tableroId: string, nuevoEstado: EstadoTablero) => void;
  onAddOrApprovePlano: (payload: {
    tableroId: string;
    codigoPlano: string;
    titulo: string;
    tipo: RequisitoYPlano['tipo'];
    revision: string;
    archivoRef: string;
    notasCambio: string;
    aprobarInmediatamente: boolean;
  }) => void;
  onApprovePlanoExistente: (planoId: string) => void;
  onAddRecepcionMaterial: (payload: {
    tableroId: string;
    componente: string;
    referenciaFabricante: string;
    lote: string;
    proveedorInterno: string;
    certificadoRef: string;
    cantidad: number;
    resultado: 'Conforme' | 'No conforme' | 'Cuarentena';
    observaciones: string;
  }) => void;
  onOpenConsolaConTablero: (tableroId: string, puntoId?: string, reinspeccionDeId?: string) => void;
  onCreateNC: (payload: {
    tableroId: string;
    etapaDeteccion: string;
    descripcionHallazgo: string;
    severidad: NoConformidad['severidad'];
    contencionInmediata: string;
  }) => void;
  onUpdateNC: (
    ncId: string,
    updates: Partial<Pick<NoConformidad, 'estado' | 'disposicion' | 'causaRaiz' | 'planRetrabajo' | 'accionCorrectivaCAPA'>>
  ) => void;
  onToggleDocumentoDossier: (tableroId: string, docId: string, archivoRef?: string) => void;
  onLiberarTablero: (tableroId: string) => void;
  onLiberarPorExcepcion: (
    tableroId: string,
    justificacion: string,
    referenciaConcesion: string
  ) => void;
  onOpenDossierPrint: (tableroId: string) => void;
}

export const PanelDetailView: React.FC<PanelDetailViewProps> = ({
  tablero,
  state,
  usuario,
  onBack,
  onUpdateOrdenPais,
  onAdvanceEstado,
  onAddOrApprovePlano,
  onApprovePlanoExistente,
  onAddRecepcionMaterial,
  onOpenConsolaConTablero,
  onCreateNC,
  onUpdateNC,
  onToggleDocumentoDossier,
  onLiberarTablero,
  onLiberarPorExcepcion,
  onOpenDossierPrint,
}) => {
  const [activeTab, setActiveTab] = useState<TabFicha360>('resumen');
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  // Drawing modal/form state
  const [showPlanoForm, setShowPlanoForm] = useState(false);
  const [codigoPlano, setCodigoPlano] = useState('PL-EL-014-01');
  const [tituloPlano, setTituloPlano] = useState('');
  const [tipoPlano, setTipoPlano] = useState<RequisitoYPlano['tipo']>('Eléctrico');
  const [revPlano, setRevPlano] = useState('Rev. B');
  const [notasPlano, setNotasPlano] = useState('');

  // Material Receiving Form State
  const [showRecForm, setShowRecForm] = useState(false);
  const [recComp, setRecComp] = useState('');
  const [recRef, setRecRef] = useState('');
  const [recLote, setRecLote] = useState('');
  const [recProv, setRecProv] = useState('');
  const [recCert, setRecCert] = useState('');
  const [recCant, setRecCant] = useState(1);
  const [recRes, setRecRes] = useState<'Conforme' | 'No conforme' | 'Cuarentena'>('Conforme');
  const [recObs, setRecObs] = useState('');

  // NC Form State
  const [showNCForm, setShowNCForm] = useState(false);
  const [ncEtapa, setNcEtapa] = useState('Inspección en Proceso');
  const [ncDesc, setNcDesc] = useState('');
  const [ncSev, setNcSev] = useState<NoConformidad['severidad']>('Mayor');
  const [ncCont, setNcCont] = useState('');

  // Exception Modal State (RN-04)
  const [showExcepcionModal, setShowExcepcionModal] = useState(false);
  const [excJustificacion, setExcJustificacion] = useState('');
  const [excConcesion, setExcConcesion] = useState('');
  const [excError, setExcError] = useState('');

  const permisos = getPermisosRol(usuario.rol);
  const esAuditor = usuario.rol === 'Auditor/Cliente';
  const orden = state.ordenes.find((o) => o.id === tablero.ordenId);
  const pais = state.paises.find((p) => p.id === orden?.paisId);
  const familia = state.familias.find((f) => f.id === tablero.familiaId);
  const itp = state.planesInspeccion.find((p) => p.id === tablero.planInspeccionId);
  const dossier = state.dossiers.find((d) => d.tableroId === tablero.id);

  const normStatus = evaluarValidacionNormativaOrden(orden, state.normas);
  const compuerta = evaluarCompuertaLiberacion(tablero, state);
  const advertenciasPlanos = detectarPlanosObsoletosEnTablero(tablero.id, state);

  const planosTablero = state.requisitosPlanos.filter((p) => p.tableroId === tablero.id);
  const recepcionesTablero = state.recepcionesMaterial.filter((r) => r.tableroId === tablero.id);
  const ejecucionesProceso = state.ejecuciones.filter(
    (e) => e.tableroId === tablero.id && e.etapa === 'Proceso'
  );
  const ejecucionesFinales = state.ejecuciones.filter(
    (e) => e.tableroId === tablero.id && e.etapa === 'Final'
  );
  const ncTablero = state.noConformidades.filter((nc) => nc.tableroId === tablero.id);

  const normasPaisFamilia = orden?.paisId
    ? state.normas.filter(
        (n) =>
          n.entorno === tablero.entorno &&
          n.paisId === orden.paisId &&
          n.familiaIds.includes(tablero.familiaId)
      )
    : [];

  const tableroBloqueado = tablero.estado === 'Liberado' || tablero.estado === 'Entregado';

  const handleIntentarCambioEstado = (nuevoEstado: EstadoTablero) => {
    setErrorBanner(null);
    // RN-01 check when advancing to Plan de inspección aprobado or Liberado
    if (
      (nuevoEstado === 'Plan de inspección aprobado' || nuevoEstado === 'Liberado') &&
      !normStatus.valida
    ) {
      setErrorBanner(
        normStatus.motivo ||
          'Normativa legal: Pendiente de validación. No se puede aprobar el plan ni liberar el tablero sin país y normas vigentes (RN-01).'
      );
      return;
    }
    if (nuevoEstado === 'Liberado') {
      if (!compuerta.puedeLiberarNormal) {
        setErrorBanner(
          `Compuerta de Liberación bloqueada (RN-03): ${compuerta.impedimentos.join(' ')}`
        );
        return;
      }
      onLiberarTablero(tablero.id);
      return;
    }
    onAdvanceEstado(tablero.id, nuevoEstado);
  };

  const handleExportCSVTablero = () => {
    if (esAuditor && !tableroBloqueado) {
      setErrorBanner('Auditor/Cliente solo puede exportar expedientes en estado Liberado o Entregado (RN-08).');
      return;
    }
    const ejecs = state.ejecuciones.filter((e) => e.tableroId === tablero.id);
    const headers = [
      'Entorno',
      'Orden',
      'Serie',
      'Lote',
      'Etapa',
      'CodigoPunto',
      'Criterio',
      'Plano',
      'RevisionPlano',
      'Instrumento',
      'CalibracionInstrumento',
      'ValorMedido',
      'Unidad',
      'Resultado',
      'Inspector',
      'HoraCierre',
      'ReinspeccionDe',
    ];
    const rows = ejecs.map((e) => [
      e.entorno,
      tablero.numeroOF,
      e.numeroSerie,
      e.lote,
      e.etapa,
      e.puntoCodigo,
      e.criterioAceptacion,
      e.codigoPlano,
      e.revisionPlano,
      e.instrumentoCodigo || 'N/A',
      e.instrumentoFechaCalibracion || 'N/A',
      e.valorMedido ?? 'N/A',
      e.unidad || '',
      e.resultado,
      e.inspectorNombre,
      e.horaCierre,
      e.reinspeccionDeId || '',
    ]);
    exportarCSV(`Trazabilidad_${tablero.numeroOF}_${tablero.numeroSerie}.csv`, headers, rows);
  };

  const handleConfirmExcepcion = (e: React.FormEvent) => {
    e.preventDefault();
    if (excJustificacion.trim().length < 20) {
      setExcError('La justificación formal debe tener al menos 20 caracteres (RN-04).');
      return;
    }
    if (!excConcesion.trim()) {
      setExcError('Debe indicar el código o referencia de concesión autorizada.');
      return;
    }
    setExcError('');
    onLiberarPorExcepcion(tablero.id, excJustificacion.trim(), excConcesion.trim());
    setShowExcepcionModal(false);
    setExcJustificacion('');
    setExcConcesion('');
  };

  const tabs: { id: TabFicha360; label: string }[] = [
    { id: 'resumen', label: 'Resumen y Flujo' },
    { id: 'planos', label: `Requisitos y Planos (${planosTablero.length})` },
    { id: 'normas', label: 'Normas Aplicables' },
    { id: 'recepcion', label: `Recepción Materiales (${recepcionesTablero.length})` },
    { id: 'proceso', label: `Inspección en Proceso (${ejecucionesProceso.length})` },
    { id: 'finales', label: `Pruebas Finales (${ejecucionesFinales.length})` },
    { id: 'nc', label: `Incumplimientos (${ncTablero.length})` },
    { id: 'liberacion', label: 'Liberación y Dossier' },
  ];

  const renderEjecucionTable = (rows: EjecucionInspeccion[], etapaLabel: 'Proceso' | 'Final') => (
    <div className="overflow-x-auto border border-slate-200 rounded-lg bg-white">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
            <th className="py-3 px-4">Punto ITP</th>
            <th className="py-3 px-4">Plano / Rev.</th>
            <th className="py-3 px-4">Instrumento (Calib.)</th>
            <th className="py-3 px-4 text-right">Medición</th>
            <th className="py-3 px-4">Resultado</th>
            <th className="py-3 px-4">Inspector / Cierre</th>
            <th className="py-3 px-4 text-right">Inmutabilidad (RN-07)</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {rows.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-10 px-4 text-center text-slate-500">
                No hay registros de {etapaLabel.toLowerCase()} para este tablero.
              </td>
            </tr>
          ) : (
            rows.map((ej) => {
              const planoObj = planosTablero.find((p) => p.id === ej.planoId);
              const esPlanoObsoleto = planoObj?.estado === 'Obsoleto';
              const esAprobado = ej.resultado === 'De acuerdo a' && ej.bloqueado;
              return (
                <tr key={ej.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 align-top">
                    <div className="font-mono font-semibold text-slate-900 text-xs">
                      {ej.puntoCodigo}
                      {ej.reinspeccionDeId && (
                        <span className="ml-1.5 text-blue-700 font-sans font-medium">
                          (Reinspección)
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-700 mt-0.5 max-w-xs">
                      {ej.puntoDescripcion}
                    </div>
                  </td>
                  <td className="py-3 px-4 align-top font-mono text-xs">
                    <div className="text-slate-900">
                      {ej.codigoPlano} · {ej.revisionPlano}
                    </div>
                    {esPlanoObsoleto && (
                      <div className="text-amber-700 font-sans font-medium mt-0.5">
                        Plano actualizado posteriormente
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top text-xs">
                    {ej.instrumentoCodigo ? (
                      <div>
                        <div className="font-mono text-slate-900">{ej.instrumentoCodigo}</div>
                        <div className="text-slate-500 font-mono">
                          Cal: {ej.instrumentoFechaCalibracion}
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">No requiere</span>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top text-right font-mono tabular-nums text-xs">
                    {ej.valorMedido !== undefined ? (
                      <div>
                        <span className="font-semibold text-slate-900">
                          {ej.valorMedido} {ej.unidad}
                        </span>
                        <div className="text-slate-500">
                          [{ej.toleranciaMin}..{ej.toleranciaMax}]
                        </div>
                      </div>
                    ) : (
                      <span className="text-slate-400">Atributo</span>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap ${
                        ej.resultado === 'De acuerdo a'
                          ? 'text-emerald-700'
                          : ej.resultado === 'No conforme'
                            ? 'text-red-700'
                            : 'text-slate-600'
                      }`}
                    >
                      {ej.resultado === 'De acuerdo a' && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {ej.resultado === 'No conforme' && <XCircle className="w-3.5 h-3.5" />}
                      <span>{ej.resultado === 'De acuerdo a' ? 'APROBADO' : ej.resultado}</span>
                    </span>
                    {ej.evidencias.length > 0 && (
                      <div className="text-[11px] text-blue-700 mt-0.5">
                        {ej.evidencias.length} evidencia(s) adjunta(s)
                      </div>
                    )}
                  </td>
                  <td className="py-3 px-4 align-top text-xs">
                    <div className="text-slate-900">{ej.inspectorNombre}</div>
                    <div className="text-slate-500 font-mono tabular-nums">{ej.horaCierre}</div>
                  </td>
                  <td className="py-3 px-4 align-top text-right">
                    {esAprobado ? (
                      <div className="inline-flex flex-col items-end gap-1">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600">
                          <Lock className="w-3.5 h-3.5 text-slate-500" />
                          <span>Inmutable</span>
                        </span>
                        {!esAuditor &&
                          !tableroBloqueado &&
                          (etapaLabel === 'Proceso'
                            ? permisos.inspeccionProceso.crear
                            : permisos.pruebasFinales.crear) && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenConsolaConTablero(tablero.id, ej.puntoControlId, ej.id)
                              }
                              className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Nueva Reinspección</span>
                            </button>
                          )}
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500">Registro cerrado</span>
                    )}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Back button & Header */}
      <div className="space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver al Tablero de Control</span>
        </button>

        <div className="bg-white border border-slate-200 rounded-lg p-6">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-mono tabular-nums">
                <span className="font-semibold text-slate-900">{tablero.numeroOF}</span>
                <span aria-hidden="true">·</span>
                <span>Serie: {tablero.numeroSerie}</span>
                <span aria-hidden="true">·</span>
                <span>Lote: {tablero.lote}</span>
                <span aria-hidden="true">·</span>
                <span>Entorno: {tablero.entorno}</span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                {tablero.nombreTablero}
              </h1>
              <div className="text-sm text-slate-600">
                Cliente: <span className="font-medium text-slate-900">{orden?.cliente}</span> ·
                Familia: <span className="font-medium text-slate-900">{familia?.nombre}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="text-right">
                <div className="text-xs text-slate-500">Estado Actual</div>
                <div className="mt-1">
                  <EstadoTableroTag
                    estado={tablero.estado}
                    conExcepcion={tablero.conExcepcion}
                  />
                </div>
              </div>
              <div className="text-right pl-4 border-l border-slate-200">
                <div className="text-xs text-slate-500">País / Normativa</div>
                <div className="mt-1 text-xs font-medium text-slate-900">
                  {pais ? `${pais.codigo} (${pais.nombre})` : 'Sin país asignado'}
                </div>
                <div
                  className={`text-xs ${
                    normStatus.valida ? 'text-emerald-700' : 'text-red-700 font-semibold'
                  }`}
                >
                  {normStatus.valida
                    ? normStatus.etiqueta
                    : 'Normativa legal: Pendiente de validación'}
                </div>
              </div>
            </div>
          </div>

          {/* Explicit Alerts (RN-01, RN-06, Error Banner) */}
          {!normStatus.valida && (
            <div className="mt-4 p-3.5 bg-red-50 border border-red-200 rounded-md flex items-start gap-2.5 text-sm text-red-900">
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Normativa legal: Pendiente de validación.</span>{' '}
                {normStatus.motivo}
              </div>
            </div>
          )}

          {advertenciasPlanos.length > 0 && (
            <div className="mt-3 p-3.5 bg-amber-50 border border-amber-200 rounded-md flex items-start gap-2.5 text-sm text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  Alerta de Cambio de Plano en Planta (RN-06):
                </div>
                <ul className="list-disc pl-5 mt-1 space-y-0.5 text-xs">
                  {advertenciasPlanos.map((adv, idx) => (
                    <li key={idx}>{adv}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {errorBanner && (
            <div className="mt-3 p-3.5 bg-red-50 border border-red-300 rounded-md flex items-start justify-between gap-3 text-sm text-red-900">
              <div className="flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                <span>{errorBanner}</span>
              </div>
              <button
                type="button"
                onClick={() => setErrorBanner(null)}
                className="text-xs font-medium text-red-700 hover:underline shrink-0"
              >
                Cerrar
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Horizontal Scrollable Clean Tabs */}
      <div className="border-b border-slate-200 overflow-x-auto">
        <div className="flex items-center gap-6 min-w-max">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setErrorBanner(null);
                }}
                className={`py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-blue-700 text-blue-700'
                    : 'border-transparent text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Resumen y Flujo */}
      {activeTab === 'resumen' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-lg p-6 space-y-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Flujo de Estados y Compuertas de Control
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Progresión E2E desde la recepción del pedido hasta la entrega conforme.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ESTADOS_FLUJO_ORDENADOS.map((st, idx) => {
                const isCurrent = tablero.estado === st;
                const currentIdx = ESTADOS_FLUJO_ORDENADOS.indexOf(tablero.estado);
                const isPast = currentIdx > idx;
                return (
                  <div
                    key={st}
                    className={`p-3 rounded-md border text-xs ${
                      isCurrent
                        ? 'border-blue-700 bg-blue-50/70 text-blue-950 font-semibold'
                        : isPast
                          ? 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                          : 'border-slate-200 bg-slate-50/50 text-slate-500'
                    }`}
                  >
                    <div className="font-mono text-[11px] opacity-75">
                      {String(idx + 1).padStart(2, '0')}
                    </div>
                    <div className="mt-0.5">{st}</div>
                  </div>
                );
              })}
            </div>

            {/* State Transition Controls */}
            {!esAuditor && !tableroBloqueado && (
              <div className="pt-4 border-t border-slate-200">
                <div className="text-xs font-medium text-slate-700 mb-2">
                  Transición de Estado de Flujo:
                </div>
                <div className="flex flex-wrap gap-2">
                  {tablero.estado === 'Pedido recibido' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('Requisitos en revisión')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Pasar a: Requisitos en revisión
                    </button>
                  )}
                  {tablero.estado === 'Requisitos en revisión' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('Plan de inspección aprobado')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Aprobar Plan de Inspección (ITP)
                    </button>
                  )}
                  {tablero.estado === 'Plan de inspección aprobado' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('En fabricación')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Iniciar Fabricación en Planta
                    </button>
                  )}
                  {tablero.estado === 'En fabricación' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('Inspección en proceso')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Pasar a: Inspección en proceso
                    </button>
                  )}
                  {tablero.estado === 'Inspección en proceso' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('Pendiente de pruebas finales')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Pasar a: Pendiente de pruebas finales
                    </button>
                  )}
                  {tablero.estado === 'Pendiente de pruebas finales' && (
                    <button
                      type="button"
                      onClick={() => handleIntentarCambioEstado('Pendiente de liberación')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Enviar a Compuerta de Liberación
                    </button>
                  )}
                  {tablero.estado === 'Pendiente de liberación' && (
                    <button
                      type="button"
                      onClick={() => setActiveTab('liberacion')}
                      className="px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                    >
                      Ir a Compuerta de Liberación y Dossier
                    </button>
                  )}
                </div>
              </div>
            )}

            {tablero.estado === 'Liberado' && !esAuditor && permisos.liberacion.aprobar && (
              <div className="pt-4 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => handleIntentarCambioEstado('Entregado')}
                  className="px-3.5 py-2 text-xs font-medium bg-emerald-700 text-white rounded-md hover:bg-emerald-800"
                >
                  Registrar Despacho y Entrega al Cliente
                </button>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900">Datos de la Orden</h2>
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-slate-500">Proyecto</dt>
                <dd className="text-slate-900 mt-0.5">{orden?.descripcionProyecto}</dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Plan ITP Vinculado</dt>
                <dd className="font-mono text-xs text-slate-900 mt-0.5">
                  {itp?.codigo} ({itp?.version}) — {itp?.nombre}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Fecha Compromiso</dt>
                <dd className="font-mono text-slate-900 mt-0.5 tabular-nums">
                  {orden?.fechaEntregaCompromiso}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-slate-500">Progreso Puntos Obligatorios ITP</dt>
                <dd className="font-mono font-semibold text-slate-900 mt-0.5 tabular-nums">
                  {compuerta.inspeccionesObligatoriasOK} / {compuerta.inspeccionesObligatoriasTotal}{' '}
                  conformes
                </dd>
              </div>
              {/* Confidential Internal Data Hidden from Auditor/Cliente per RN-08 */}
              {!esAuditor && (
                <>
                  <div className="pt-3 border-t border-slate-200">
                    <dt className="text-xs text-slate-500">Costo Interno Estimado (Confidencial)</dt>
                    <dd className="font-mono text-slate-900 mt-0.5 tabular-nums">
                      $ {(orden?.costoInternoCOP || 0).toLocaleString('es-CO')} COP
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-slate-500">Comentarios Internos de Producción</dt>
                    <dd className="text-xs text-slate-700 mt-0.5">
                      {tablero.comentariosInternosProduccion}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          </div>
        </div>
      )}

      {/* TAB 2: Requisitos y Planos (RN-06) */}
      {activeTab === 'planos' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Control de Revisiones de Planos (RN-06)
              </h2>
              <p className="text-xs text-slate-500">
                Al aprobar una nueva revisión de plano, la revisión previa pasa automáticamente a
                Obsoleto.
              </p>
            </div>
            {permisos.planos.crear && !tableroBloqueado && (
              <button
                type="button"
                onClick={() => setShowPlanoForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Emitir Nueva Revisión</span>
              </button>
            )}
          </div>

          {showPlanoForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!codigoPlano.trim() || !tituloPlano.trim()) return;
                onAddOrApprovePlano({
                  tableroId: tablero.id,
                  codigoPlano: codigoPlano.trim(),
                  titulo: tituloPlano.trim(),
                  tipo: tipoPlano,
                  revision: revPlano.trim(),
                  archivoRef: `${codigoPlano.trim()}_${revPlano.replace(/\s+/g, '')}.pdf`,
                  notasCambio: notasPlano.trim(),
                  aprobarInmediatamente: true,
                });
                setShowPlanoForm(false);
                setTituloPlano('');
                setNotasPlano('');
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Código del Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={codigoPlano}
                    onChange={(e) => setCodigoPlano(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tipo</label>
                  <select
                    value={tipoPlano}
                    onChange={(e) => setTipoPlano(e.target.value as RequisitoYPlano['tipo'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  >
                    <option value="Eléctrico">Eléctrico</option>
                    <option value="Mecánico">Mecánico</option>
                    <option value="Unifilar">Unifilar</option>
                    <option value="Disposición General">Disposición General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Nueva Revisión *
                  </label>
                  <input
                    type="text"
                    required
                    value={revPlano}
                    onChange={(e) => setRevPlano(e.target.value)}
                    placeholder="Ej. Rev. B"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Título del Plano *
                  </label>
                  <input
                    type="text"
                    required
                    value={tituloPlano}
                    onChange={(e) => setTituloPlano(e.target.value)}
                    placeholder="Ej. Esquema Eléctrico Potencia"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Control de Cambios / Motivo de Revisión
                </label>
                <input
                  type="text"
                  value={notasPlano}
                  onChange={(e) => setNotasPlano(e.target.value)}
                  placeholder="Detalle técnico del cambio respecto a la revisión anterior..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowPlanoForm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                >
                  Emitir y Aprobar en Vigor (Obsoleta previa)
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Título y Notas de Cambio</th>
                  <th className="py-3 px-4">Tipo</th>
                  <th className="py-3 px-4">Revisión</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Aprobado por</th>
                  <th className="py-3 px-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {planosTablero.map((pl) => (
                  <tr key={pl.id} className={pl.estado === 'Obsoleto' ? 'bg-slate-50/70' : ''}>
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                      {pl.codigoPlano}
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-900 font-medium">{pl.titulo}</div>
                      {pl.notasCambio && (
                        <div className="text-xs text-slate-500 mt-0.5">{pl.notasCambio}</div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{pl.tipo}</td>
                    <td className="py-3 px-4 font-mono text-xs font-semibold">{pl.revision}</td>
                    <td className="py-3 px-4">
                      <EstadoPlanoTag estado={pl.estado} />
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600">
                      {pl.aprobadoPor || 'Pendiente'}
                      {pl.fechaAprobacion && (
                        <div className="font-mono text-[11px] text-slate-400">
                          {pl.fechaAprobacion}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {pl.estado === 'Borrador' && permisos.planos.aprobar && !tableroBloqueado && (
                        <button
                          type="button"
                          onClick={() => onApprovePlanoExistente(pl.id)}
                          className="text-xs font-medium text-blue-700 hover:underline"
                        >
                          Aprobar en Vigor
                        </button>
                      )}
                      {pl.estado !== 'Borrador' && (
                        <span className="font-mono text-xs text-slate-500">{pl.archivoRef}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Normas Aplicables (RN-01) */}
      {activeTab === 'normas' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Matriz de Normas Aplicables por País y Familia (RN-01)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {normStatus.valida
                  ? `Normativa validada para ${pais?.nombre}: ${normStatus.normasVigentes.length} norma(s) vigente(s).`
                  : 'Pendiente de validación: asigne el país de destino para vincular las normas aplicables.'}
              </p>
            </div>

            {permisos.ordenes.editar && orden && !tableroBloqueado && (
              <div className="flex items-center gap-2">
                <label htmlFor="pais-orden-select" className="text-xs font-medium text-slate-700">
                  País destino:
                </label>
                <select
                  id="pais-orden-select"
                  value={orden.paisId || ''}
                  onChange={(e) => onUpdateOrdenPais(orden.id, e.target.value || null)}
                  className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="">-- Sin país asignado --</option>
                  {state.paises.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.codigo} — {p.nombre}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Código</th>
                  <th className="py-3 px-4">Norma / Reglamento</th>
                  <th className="py-3 px-4">Entidad Emisora / Edición</th>
                  <th className="py-3 px-4">Estado</th>
                  <th className="py-3 px-4">Aprobador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {normasPaisFamilia.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 px-4 text-center text-slate-500">
                      No hay normas vinculadas. Asigne un país con normas aprobadas vigentes.
                    </td>
                  </tr>
                ) : (
                  normasPaisFamilia.map((n) => (
                    <tr key={n.id}>
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                        {n.codigo}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{n.titulo}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{n.alcance}</div>
                      </td>
                      <td className="py-3 px-4 text-xs">
                        <div>{n.entidadEmisora}</div>
                        <div className="font-mono text-slate-500">Ed. {n.edicionAnio}</div>
                      </td>
                      <td className="py-3 px-4">
                        <EstadoNormaTag estado={n.estado} />
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-700">
                        {n.aprobadoPor || 'Sin aprobar'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Recepción de Materiales */}
      {activeTab === 'recepcion' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Inspección de Recepción de Materiales Críticos
              </h2>
              <p className="text-xs text-slate-500">
                Trazabilidad de lote y certificado para interruptores, barras, relés y envolventes.
              </p>
            </div>
            {permisos.recepcion.crear && !tableroBloqueado && (
              <button
                type="button"
                onClick={() => setShowRecForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar Recepción</span>
              </button>
            )}
          </div>

          {showRecForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!recComp.trim() || !recLote.trim()) return;
                onAddRecepcionMaterial({
                  tableroId: tablero.id,
                  componente: recComp.trim(),
                  referenciaFabricante: recRef.trim(),
                  lote: recLote.trim(),
                  proveedorInterno: recProv.trim() || 'Proveedor Homologado',
                  certificadoRef: recCert.trim(),
                  cantidad: recCant,
                  resultado: recRes,
                  observaciones: recObs.trim(),
                });
                setShowRecForm(false);
                setRecComp('');
                setRecRef('');
                setRecLote('');
                setRecProv('');
                setRecCert('');
                setRecObs('');
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Componente Crítico *
                  </label>
                  <input
                    type="text"
                    required
                    value={recComp}
                    onChange={(e) => setRecComp(e.target.value)}
                    placeholder="Ej. Interruptor Termomagnético 250A"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Referencia Fabricante
                  </label>
                  <input
                    type="text"
                    value={recRef}
                    onChange={(e) => setRecRef(e.target.value)}
                    placeholder="Ej. Schneider NSX250F"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Lote *</label>
                  <input
                    type="text"
                    required
                    value={recLote}
                    onChange={(e) => setRecLote(e.target.value)}
                    placeholder="Ej. LT-SCH-9012"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Proveedor Interno
                  </label>
                  <input
                    type="text"
                    value={recProv}
                    onChange={(e) => setRecProv(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Certificado Calidad / RETIE
                  </label>
                  <input
                    type="text"
                    value={recCert}
                    onChange={(e) => setRecCert(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Cantidad</label>
                  <input
                    type="number"
                    min={1}
                    value={recCant}
                    onChange={(e) => setRecCant(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Resultado</label>
                  <select
                    value={recRes}
                    onChange={(e) =>
                      setRecRes(e.target.value as 'Conforme' | 'No conforme' | 'Cuarentena')
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  >
                    <option value="Conforme">Conforme</option>
                    <option value="Cuarentena">Cuarentena</option>
                    <option value="No conforme">No conforme</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRecForm(false)}
                  className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                >
                  Guardar Recepción
                </button>
              </div>
            </form>
          )}

          <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                  <th className="py-3 px-4">Componente / Ref.</th>
                  <th className="py-3 px-4">Lote</th>
                  <th className="py-3 px-4">Certificado</th>
                  {!esAuditor && <th className="py-3 px-4">Proveedor Interno</th>}
                  <th className="py-3 px-4 text-right">Cant.</th>
                  <th className="py-3 px-4">Resultado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {recepcionesTablero.length === 0 ? (
                  <tr>
                    <td colSpan={esAuditor ? 5 : 6} className="py-10 px-4 text-center text-slate-500">
                      Sin materiales críticos registrados en recepción.
                    </td>
                  </tr>
                ) : (
                  recepcionesTablero.map((r) => (
                    <tr key={r.id}>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{r.componente}</div>
                        <div className="text-xs text-slate-500 font-mono">{r.referenciaFabricante}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">{r.lote}</td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-700">{r.certificadoRef}</td>
                      {!esAuditor && (
                        <td className="py-3 px-4 text-xs text-slate-600">{r.proveedorInterno}</td>
                      )}
                      <td className="py-3 px-4 text-right font-mono tabular-nums">{r.cantidad}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-medium ${
                            r.resultado === 'Conforme'
                              ? 'text-emerald-700'
                              : r.resultado === 'No conforme'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }`}
                        >
                          {r.resultado}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: Inspección en Proceso */}
      {activeTab === 'proceso' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Inspecciones de Montaje y en Proceso (RN-07 Inmutabilidad)
              </h2>
              <p className="text-xs text-slate-500">
                Los registros aprobados quedan bloqueados contra edición; una nueva evaluación genera
                un registro hijo de reinspección.
              </p>
            </div>
            {permisos.inspeccionProceso.crear && !tableroBloqueado && (
              <button
                type="button"
                onClick={() => onOpenConsolaConTablero(tablero.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Abrir Consola de Planta</span>
              </button>
            )}
          </div>
          {renderEjecucionTable(ejecucionesProceso, 'Proceso')}
        </div>
      )}

      {/* TAB 6: Pruebas Finales */}
      {activeTab === 'finales' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Pruebas Finales Eléctricas y Metrología (RN-05 / RN-07)
              </h2>
              <p className="text-xs text-slate-500">
                Vinculación obligatoria a instrumentos de medición calibrados y vigentes.
              </p>
            </div>
            {permisos.pruebasFinales.crear && !tableroBloqueado && (
              <button
                type="button"
                onClick={() => onOpenConsolaConTablero(tablero.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800 whitespace-nowrap"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Registrar Prueba Final</span>
              </button>
            )}
          </div>
          {renderEjecucionTable(ejecucionesFinales, 'Final')}
        </div>
      )}

      {/* TAB 7: Incumplimientos (NC / CAPA) */}
      {activeTab === 'nc' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                No Conformidades (NC), Disposición y CAPA
              </h2>
              <p className="text-xs text-slate-500">
                Cualquier NC abierta impide la liberación del tablero (Compuerta RN-03).
              </p>
            </div>
            {permisos.noConformidades.crear && !tableroBloqueado && (
              <button
                type="button"
                onClick={() => setShowNCForm((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-red-700 text-white rounded-md hover:bg-red-800 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar No Conformidad</span>
              </button>
            )}
          </div>

          {showNCForm && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!ncDesc.trim()) return;
                onCreateNC({
                  tableroId: tablero.id,
                  etapaDeteccion: ncEtapa,
                  descripcionHallazgo: ncDesc.trim(),
                  severidad: ncSev,
                  contencionInmediata: ncCont.trim() || 'Tablero retenido en área de contención.',
                });
                setShowNCForm(false);
                setNcDesc('');
                setNcCont('');
              }}
              className="bg-white border border-slate-200 rounded-lg p-5 space-y-4 text-sm"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Etapa de Detección
                  </label>
                  <input
                    type="text"
                    value={ncEtapa}
                    onChange={(e) => setNcEtapa(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Severidad</label>
                  <select
                    value={ncSev}
                    onChange={(e) => setNcSev(e.target.value as NoConformidad['severidad'])}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  >
                    <option value="Crítica">Crítica</option>
                    <option value="Mayor">Mayor</option>
                    <option value="Menor">Menor</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Descripción del Hallazgo *
                </label>
                <textarea
                  required
                  rows={2}
                  value={ncDesc}
                  onChange={(e) => setNcDesc(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Acción de Contención Inmediata
                </label>
                <input
                  type="text"
                  value={ncCont}
                  onChange={(e) => setNcCont(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowNCForm(false)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-xs font-medium bg-red-700 text-white rounded-md hover:bg-red-800"
                >
                  Abrir NC y Poner en Contención
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3">
            {ncTablero.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-lg p-10 text-center text-sm text-slate-500">
                0 No Conformidades registradas para este tablero.
              </div>
            ) : (
              ncTablero.map((nc) => (
                <div key={nc.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-mono font-bold text-slate-900">{nc.codigoNC}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-xs font-medium text-slate-700">
                        Severidad: {nc.severidad}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="text-xs text-slate-500">{nc.etapaDeteccion}</span>
                    </div>
                    <EstadoNCTag estado={nc.estado} />
                  </div>

                  <p className="text-sm text-slate-800">{nc.descripcionHallazgo}</p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-slate-100 text-xs">
                    <div>
                      <span className="font-medium text-slate-500 block">Contención:</span>
                      <span className="text-slate-800">{nc.contencionInmediata}</span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-500 block">Disposición / Retrabajo:</span>
                      <span className="text-slate-800">
                        {nc.disposicion} — {nc.planRetrabajo || 'Por definir'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium text-slate-500 block">Acción Correctiva (CAPA):</span>
                      <span className="text-slate-800">{nc.accionCorrectivaCAPA || 'Por definir'}</span>
                    </div>
                  </div>

                  {!esAuditor && nc.estado !== 'Cerrada' && (
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      {permisos.noConformidades.editar && nc.estado === 'Abierta' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNC(nc.id, {
                              estado: 'En retrabajo',
                              disposicion: 'Retrabajo' as DisposicionNC,
                            })
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-slate-800 text-white rounded-md hover:bg-slate-900"
                        >
                          Ejecutar Retrabajo
                        </button>
                      )}
                      {permisos.noConformidades.editar && nc.estado === 'En retrabajo' && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNC(nc.id, { estado: 'Pendiente de reinspección' as EstadoNC })
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-blue-700 text-white rounded-md hover:bg-blue-800"
                        >
                          Enviar a Reinspección
                        </button>
                      )}
                      {permisos.noConformidades.aprobar && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateNC(nc.id, {
                              estado: 'Cerrada',
                              accionCorrectivaCAPA:
                                nc.accionCorrectivaCAPA ||
                                'Verificación ejecutada y eficacia comprobada en planta.',
                            })
                          }
                          className="px-3 py-1.5 text-xs font-medium bg-emerald-700 text-white rounded-md hover:bg-emerald-800"
                        >
                          Aprobar Reinspección y Cerrar NC
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 8: Liberación y Dossier (RN-03, RN-04, UAT-03, UAT-04, UAT-09) */}
      {activeTab === 'liberacion' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Automatic Prerequisite Gate Checklist */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Compuerta Automática de Prerrequisitos (RN-03)
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Verificación binaria en tiempo real antes de autorizar la liberación del tablero.
                  </p>
                </div>
                {compuerta.puedeLiberarNormal ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Apta para Liberación</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Compuerta Bloqueada</span>
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                <div className="p-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-700">Inspecciones obligatorias del ITP OK</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      compuerta.inspeccionesObligatoriasOK === compuerta.inspeccionesObligatoriasTotal &&
                      compuerta.inspeccionesObligatoriasTotal > 0
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {compuerta.inspeccionesObligatoriasOK} / {compuerta.inspeccionesObligatoriasTotal}
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-700">No Conformidades abiertas / en retrabajo</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      compuerta.ncAbiertasCount === 0 ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {compuerta.ncAbiertasCount} abiertas
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-700">Checklist documental obligatorio aprobado</span>
                  <span
                    className={`font-mono font-semibold tabular-nums ${
                      compuerta.documentosObligatoriosOK === compuerta.documentosObligatoriosTotal
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {compuerta.documentosObligatoriosOK} / {compuerta.documentosObligatoriosTotal}
                  </span>
                </div>
                <div className="p-3.5 flex items-center justify-between text-sm">
                  <span className="text-slate-700">Estándar normativo del país de destino</span>
                  <span
                    className={`font-semibold text-xs ${
                      compuerta.normativaValidada ? 'text-emerald-700' : 'text-red-700'
                    }`}
                  >
                    {compuerta.normativaValidada ? 'Validado' : 'Pendiente de validación'}
                  </span>
                </div>
              </div>

              {compuerta.impedimentos.length > 0 && (
                <div className="p-3.5 bg-red-50 border border-red-200 rounded-md text-xs text-red-900 space-y-1">
                  <div className="font-semibold">Impedimentos activos para liberación:</div>
                  <ul className="list-disc pl-4 space-y-0.5">
                    {compuerta.impedimentos.map((imp, idx) => (
                      <li key={idx}>{imp}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Documental Checklist */}
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                Checklist Documental del Dossier
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                {(dossier?.checklistDocumentos || []).map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div>
                      <div className="font-medium text-slate-900">
                        <span className="font-mono text-xs text-slate-500 mr-2">
                          {doc.codigoFormato}
                        </span>
                        {doc.nombre}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {doc.aprobado
                          ? `Aprobado por ${doc.aprobadoPor || 'Calidad'} · Ref: ${doc.archivoRef}`
                          : 'Documento pendiente de carga/aprobación'}
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`text-xs font-medium ${
                          doc.aprobado ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {doc.aprobado ? 'Aprobado' : 'Pendiente'}
                      </span>
                      {(permisos.liberacion.cargarDocs || permisos.liberacion.aprobar) &&
                        !tableroBloqueado && (
                          <button
                            type="button"
                            onClick={() =>
                              onToggleDocumentoDossier(
                                tablero.id,
                                doc.id,
                                doc.archivoRef || `${doc.codigoFormato}_${tablero.numeroOF}.pdf`
                              )
                            }
                            className="px-2.5 py-1 text-xs font-medium border border-slate-300 rounded hover:bg-slate-50"
                          >
                            {doc.aprobado ? 'Revocar' : 'Aprobar / Adjuntar'}
                          </button>
                        )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Release Action & Dossier Export Panel */}
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
              <h3 className="text-base font-semibold text-slate-900">
                Acción de Liberación y Emisión
              </h3>

              {tablero.estado === 'Liberado' || tablero.estado === 'Entregado' ? (
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-md space-y-2 text-xs text-emerald-950">
                  <div className="font-semibold flex items-center gap-1.5 text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-700" />
                    <span>
                      {tablero.conExcepcion
                        ? 'Tablero Liberado (Con Excepción Auditada)'
                        : 'Tablero Liberado Conforme'}
                    </span>
                  </div>
                  <div>Autorizado por: {tablero.autorizadoPor}</div>
                  <div className="font-mono">Fecha: {tablero.fechaLiberacion}</div>
                  {tablero.conExcepcion && (
                    <div className="pt-2 border-t border-emerald-200 text-amber-900 space-y-1">
                      <div className="font-semibold">
                        Concesión: {tablero.referenciaConcesion}
                      </div>
                      <div>Justificación: {tablero.justificacionExcepcion}</div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {permisos.liberacion.aprobar ? (
                    <>
                      <button
                        type="button"
                        disabled={!compuerta.puedeLiberarNormal}
                        onClick={() => onLiberarTablero(tablero.id)}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-emerald-700 hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 rounded-md transition-colors flex items-center justify-center gap-2"
                      >
                        <FileCheck2 className="w-4 h-4" />
                        <span>Liberar Tablero</span>
                      </button>

                      {!compuerta.puedeLiberarNormal && permisos.liberacion.excepcion && (
                        <button
                          type="button"
                          onClick={() => setShowExcepcionModal(true)}
                          className="w-full py-2 px-4 text-xs font-medium text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-md transition-colors"
                        >
                          Solicitar Liberación por Excepción (RN-04)
                        </button>
                      )}
                    </>
                  ) : (
                    <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-600">
                      Solo el rol <span className="font-semibold">Resp. Calidad</span> puede
                      ejecutar la liberación formal o autorizar excepciones.
                    </div>
                  )}
                </div>
              )}

              {/* Controlled Export CSV & PDF/Print */}
              <div className="pt-4 border-t border-slate-200 space-y-2.5">
                <div className="text-xs font-medium text-slate-700">
                  Exportación Controlada de Dossier
                </div>

                {esAuditor && !tableroBloqueado ? (
                  <div className="text-xs text-slate-500">
                    La descarga de Dossier PDF y CSV para Auditor/Cliente se habilita únicamente
                    cuando el tablero alcanza el estado Liberado.
                  </div>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenDossierPrint(tablero.id)}
                      className="w-full py-2 px-3.5 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md flex items-center justify-center gap-2"
                    >
                      <Printer className="w-4 h-4" />
                      <span>Vista Impresión / PDF Dossier</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleExportCSVTablero}
                      className="w-full py-2 px-3.5 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-md flex items-center justify-center gap-2"
                    >
                      <Download className="w-4 h-4" />
                      <span>Exportar Trazabilidad CSV (UTF-8)</span>
                    </button>
                  </>
                )}

                {tablero.entorno === 'MANIFESTACIÓN' && (
                  <div className="text-[11px] text-amber-700 flex items-start gap-1.5 pt-1">
                    <FileText className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>
                      Aviso: El Dossier emitido en entorno MANIFESTACIÓN incluirá marca visible de
                      datos de demostración.
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Liberación por Excepción Auditada (RN-04) */}
      {showExcepcionModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                Autorizar Liberación por Excepción (RN-04)
              </h3>
              <p className="text-xs text-slate-600 mt-1">
                Esta acción quedará registrada de forma inmutable en la Bitácora de Auditoría y
                generará una advertencia visible en el Dossier de Calidad PDF.
              </p>
            </div>

            <form onSubmit={handleConfirmExcepcion} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Referencia de Concesión / Aval Técnico *
                </label>
                <input
                  type="text"
                  required
                  value={excConcesion}
                  onChange={(e) => setExcConcesion(e.target.value)}
                  placeholder="Ej. CONC-2026-019 · Aval Ingeniería + Cliente"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Justificación Formal (mínimo 20 caracteres) *
                </label>
                <textarea
                  required
                  rows={3}
                  value={excJustificacion}
                  onChange={(e) => setExcJustificacion(e.target.value)}
                  placeholder="Describa la desviación, análisis de riesgo eléctrico/seguridad y compromiso de cierre..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
                <div className="text-[11px] text-slate-500 mt-1 tabular-nums">
                  Longitud actual: {excJustificacion.trim().length} / 20 caracteres mínimo
                </div>
              </div>

              {excError && (
                <div className="p-2.5 bg-red-50 border border-red-200 rounded text-xs text-red-800">
                  {excError}
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowExcepcionModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-amber-600 text-white hover:bg-amber-700 rounded-md"
                >
                  Confirmar Liberación con Excepción
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
