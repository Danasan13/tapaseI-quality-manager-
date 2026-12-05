import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardList,
  Edit3,
  FileText,
  Plus,
  Search,
  X,
} from 'lucide-react';
import {
  AsesoriaCalidad,
  ETAPAS_FLUJO_ASESORIA,
  EstadoEtapa,
  TAPASELQMState,
} from '../../types/qm';
import {
  esEstadoFinal,
  getPermisosEfectivosQM,
  puedeCompletarOCerrarAsesoria,
  QM_TODAY,
} from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface AsesoriasViewProps {
  state: TAPASELQMState;
  initialSelectedId?: string;
  prefillProceso?: string;
  onClearPrefill?: () => void;
  onGoToCaracterizacion?: () => void;
  onCreateAsesoria: (
    data: Omit<
      AsesoriaCalidad,
      'id' | 'codigo' | 'etapas' | 'etapaActualIndex' | 'esDemostracion'
    >
  ) => void;
  onUpdateAsesoria: (
    id: string,
    updates: Partial<AsesoriaCalidad>
  ) => { ok: boolean; error?: string };
  onUpdateEtapa: (
    asesoriaId: string,
    etapaIndex: number,
    nuevoEstado: EstadoEtapa,
    nota?: string
  ) => { ok: boolean; error?: string };
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];

export const AsesoriasView: React.FC<AsesoriasViewProps> = ({
  state,
  initialSelectedId,
  prefillProceso,
  onClearPrefill,
  onGoToCaracterizacion,
  onCreateAsesoria,
  onUpdateAsesoria,
  onUpdateEtapa,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [filtroArea, setFiltroArea] = useState<string>('Todas');
  const [selectedId, setSelectedId] = useState<string>(
    initialSelectedId || state.asesorias[0]?.id || ''
  );

  const [showForm, setShowForm] = useState(Boolean(prefillProceso));
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [bloqueoMsg, setBloqueoMsg] = useState<string | null>(null);
  const [notaEtapa, setNotaEtapa] = useState('');

  // Form fields
  const [titulo, setTitulo] = useState('');
  const [motivo, setMotivo] = useState('');
  const [areaSolicitante, setAreaSolicitante] = useState('');
  const [procesoRelacionado, setProcesoRelacionado] = useState(
    prefillProceso ||
      'PR-TAPA-001 · Fabricación, Armado y Ensamble de Tableros Eléctricos'
  );
  const [solicitante, setSolicitante] = useState(usuarioActivo.nombre);
  const [responsable, setResponsable] = useState('Asesor Calidad TAP-AL-002 (DEMOSTRACIÓN)');
  const [fechaSolicitud, setFechaSolicitud] = useState(QM_TODAY);
  const [fechaObjetivo, setFechaObjetivo] = useState('2026-12-20');
  const [prioridad, setPrioridad] = useState<'Alta' | 'Media' | 'Baja'>('Media');
  const [estadoForm, setEstadoForm] = useState<EstadoEtapa>('Pendiente');

  useEffect(() => {
    if (initialSelectedId) {
      setSelectedId(initialSelectedId);
    }
  }, [initialSelectedId]);

  useEffect(() => {
    if (prefillProceso) {
      setEditingId(null);
      setProcesoRelacionado(prefillProceso);
      setAreaSolicitante('Gestión y Mejoramiento de la Calidad');
      setShowForm(true);
      onClearPrefill?.();
    }
  }, [prefillProceso, onClearPrefill]);

  const areasUnicas = useMemo(() => {
    const set = new Set(state.asesorias.map((a) => a.areaSolicitante));
    return ['Todas', ...Array.from(set)];
  }, [state.asesorias]);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.asesorias.filter((a) => {
      if (filtroEstado !== 'Todos' && a.estado !== filtroEstado) return false;
      if (filtroArea !== 'Todas' && a.areaSolicitante !== filtroArea) return false;
      if (!q) return true;
      return (
        a.codigo.toLowerCase().includes(q) ||
        a.titulo.toLowerCase().includes(q) ||
        a.motivo.toLowerCase().includes(q) ||
        a.areaSolicitante.toLowerCase().includes(q) ||
        a.responsable.toLowerCase().includes(q)
      );
    });
  }, [state.asesorias, busqueda, filtroEstado, filtroArea]);

  const seleccionada =
    state.asesorias.find((a) => a.id === selectedId) || filtradas[0] || state.asesorias[0];

  const validacionCierre = seleccionada
    ? puedeCompletarOCerrarAsesoria(seleccionada.id, state)
    : null;

  const abrirNuevo = () => {
    setEditingId(null);
    setTitulo('');
    setMotivo('');
    setAreaSolicitante('');
    setProcesoRelacionado('PR-TAPA-001 · Fabricación, Armado y Ensamble de Tableros Eléctricos');
    setSolicitante(usuarioActivo.nombre);
    setResponsable('Asesor Calidad TAP-AL-002 (DEMOSTRACIÓN)');
    setFechaSolicitud(QM_TODAY);
    setFechaObjetivo('2026-12-20');
    setPrioridad('Media');
    setEstadoForm('Pendiente');
    setFormError(null);
    setShowForm(true);
  };

  const abrirEditar = (a: AsesoriaCalidad) => {
    setEditingId(a.id);
    setTitulo(a.titulo);
    setMotivo(a.motivo);
    setAreaSolicitante(a.areaSolicitante);
    setProcesoRelacionado(a.procesoRelacionado);
    setSolicitante(a.solicitante);
    setResponsable(a.responsable);
    setFechaSolicitud(a.fechaSolicitud);
    setFechaObjetivo(a.fechaObjetivo);
    setPrioridad(a.prioridad);
    setEstadoForm(a.estado);
    setFormError(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !titulo.trim() ||
      !motivo.trim() ||
      !areaSolicitante.trim() ||
      !procesoRelacionado.trim() ||
      !solicitante.trim() ||
      !responsable.trim() ||
      !fechaSolicitud ||
      !fechaObjetivo
    ) {
      setFormError('Todos los campos marcados con * son obligatorios.');
      return;
    }
    if (fechaObjetivo < fechaSolicitud) {
      setFormError('La fecha objetivo no puede ser anterior a la fecha de solicitud.');
      return;
    }

    if (editingId) {
      const res = onUpdateAsesoria(editingId, {
        titulo: titulo.trim(),
        motivo: motivo.trim(),
        areaSolicitante: areaSolicitante.trim(),
        procesoRelacionado: procesoRelacionado.trim(),
        solicitante: solicitante.trim(),
        responsable: responsable.trim(),
        fechaSolicitud,
        fechaObjetivo,
        prioridad,
        estado: estadoForm,
      });
      if (!res.ok) {
        setFormError(res.error || 'No se pudo actualizar la asesoría.');
        return;
      }
    } else {
      onCreateAsesoria({
        titulo: titulo.trim(),
        motivo: motivo.trim(),
        areaSolicitante: areaSolicitante.trim(),
        procesoRelacionado: procesoRelacionado.trim(),
        solicitante: solicitante.trim(),
        responsable: responsable.trim(),
        fechaSolicitud,
        fechaObjetivo,
        prioridad,
        estado: 'Pendiente',
      });
    }
    setShowForm(false);
    setFormError(null);
  };

  const handleChangeEstadoAsesoria = (asesoriaId: string, nuevoEstado: EstadoEtapa) => {
    setBloqueoMsg(null);
    const res = onUpdateAsesoria(asesoriaId, { estado: nuevoEstado });
    if (!res.ok) {
      setBloqueoMsg(res.error || 'Operación bloqueada por regla de calidad.');
    }
  };

  const handleChangeEtapa = (asesoriaId: string, idx: number, nuevoEstado: EstadoEtapa) => {
    setBloqueoMsg(null);
    const res = onUpdateEtapa(asesoriaId, idx, nuevoEstado, notaEtapa.trim() || undefined);
    if (!res.ok) {
      setBloqueoMsg(res.error || 'Operación bloqueada por regla de calidad.');
    } else if (notaEtapa.trim()) {
      setNotaEtapa('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Gestión de Asesorías de Calidad
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Registro de solicitudes, control de responsables, flujo de 11 etapas y compuerta de cierre sin pendientes.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto">
            {onGoToCaracterizacion && (
              <button
                type="button"
                onClick={onGoToCaracterizacion}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
              >
                <FileText className="w-4 h-4" />
                <span>Ver Caracterización {state.caracterizacion.codigoProceso}</span>
              </button>
            )}
            {permisos.crearAsesoria && (
              <button
                type="button"
                onClick={abrirNuevo}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
              >
                <Plus className="w-4 h-4" />
                <span>Nueva solicitud de asesoría</span>
              </button>
            )}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por código, título, motivo, área o responsable..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as 'Todos' | EstadoEtapa)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            >
              <option value="Todos">Todos los estados</option>
              {ESTADOS.map((es) => (
                <option key={es} value={es}>
                  {es}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroArea}
              onChange={(e) => setFiltroArea(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            >
              {areasUnicas.map((area) => (
                <option key={area} value={area}>
                  {area === 'Todas' ? 'Todas las áreas' : area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Form Modal / Panel */}
      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Editar solicitud de asesoría' : 'Registrar solicitud de asesoría'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-slate-500 hover:text-slate-900 rounded"
              aria-label="Cerrar formulario"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título de la asesoría *
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Estandarización de pruebas dieléctricas en tableros de media/baja tensión"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Motivo / Alcance de la asesoría *
              </label>
              <textarea
                rows={3}
                value={motivo}
                onChange={(e) => setMotivo(e.target.value)}
                placeholder="Describa la necesidad operativa, desviación observada o requisito normativo a asesorar..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Área solicitante *
              </label>
              <input
                type="text"
                value={areaSolicitante}
                onChange={(e) => setAreaSolicitante(e.target.value)}
                placeholder="Ej. Ensamble de Tableros Eléctricos"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Proceso relacionado *
              </label>
              <select
                value={procesoRelacionado}
                onChange={(e) => setProcesoRelacionado(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
              >
                <option value="PR-CALA-001 · Gestión y Mejoramiento de la Calidad (Asesoría de Calidad)">
                  PR-CALA-001 · Gestión y Mejoramiento de la Calidad (Asesoría de Calidad)
                </option>
                <option value="PR-TAPA-001 · Fabricación, Armado y Ensamble de Tableros Eléctricos">
                  PR-TAPA-001 · Fabricación, Armado y Ensamble de Tableros Eléctricos
                </option>
                <option value="PR-TAPS-001 · Producción y Fabricación (Soldadura)">
                  PR-TAPS-001 · Producción y Fabricación (Soldadura)
                </option>
                <option value="CIUO-08 A.C. · Control de Calidad y Pruebas Eléctricas">
                  CIUO-08 A.C. · Control de Calidad y Pruebas Eléctricas
                </option>
                <option value="PR-CARC-001 · Gestión de Compras y Abastecimiento">
                  PR-CARC-001 · Gestión de Compras y Abastecimiento
                </option>
                <option value="PR-CALA-001 · Gestión y Mejoramiento de la Calidad">
                  PR-CALA-001 · Gestión y Mejoramiento de la Calidad
                </option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Solicitante *
              </label>
              <input
                type="text"
                value={solicitante}
                onChange={(e) => setSolicitante(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Responsable asignado *
              </label>
              <select
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
              >
                {state.usuarios.map((u) => (
                  <option key={u.id} value={u.nombre}>
                    {u.nombre} ({u.rol})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha solicitud *
                </label>
                <input
                  type="date"
                  value={fechaSolicitud}
                  onChange={(e) => setFechaSolicitud(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha objetivo *
                </label>
                <input
                  type="date"
                  value={fechaObjetivo}
                  onChange={(e) => setFechaObjetivo(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Prioridad *
                </label>
                <select
                  value={prioridad}
                  onChange={(e) => setPrioridad(e.target.value as 'Alta' | 'Media' | 'Baja')}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </div>
              {editingId && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estado general *
                  </label>
                  <select
                    value={estadoForm}
                    onChange={(e) => setEstadoForm(e.target.value as EstadoEtapa)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                  >
                    {ESTADOS.map((es) => (
                      <option key={es} value={es}>
                        {es}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="md:col-span-2 flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
              >
                {editingId ? 'Guardar cambios' : 'Registrar solicitud'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Main Split View: Table + 11-stage Workflow */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Table */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <span className="text-sm font-bold text-slate-900">
              Solicitudes de Asesoría ({filtradas.length})
            </span>
            <span className="text-[11px] text-slate-500">Seleccione una fila para gestionar etapas</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Código</th>
                  <th className="py-2.5 px-3 font-semibold">Título y Área</th>
                  <th className="py-2.5 px-3 font-semibold">Objetivo</th>
                  <th className="py-2.5 px-3 font-semibold">Estado</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filtradas.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No se encontraron asesorías con los filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  filtradas.map((a) => {
                    const isSelected = seleccionada?.id === a.id;
                    const completadas = a.etapas.filter((et) => esEstadoFinal(et.estado)).length;
                    return (
                      <tr
                        key={a.id}
                        onClick={() => {
                          setSelectedId(a.id);
                          setBloqueoMsg(null);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-3 font-mono font-semibold text-[#0B3B28] whitespace-nowrap align-top">
                          <div>{a.codigo}</div>
                          <div className="text-[11px] font-sans font-normal text-slate-500 mt-0.5">
                            Prioridad {a.prioridad}
                          </div>
                        </td>
                        <td className="py-3 px-3 align-top">
                          <div className="font-semibold text-slate-900">{a.titulo}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {a.areaSolicitante} · Resp.: {a.responsable}
                          </div>
                          <div className="text-[11px] text-slate-600 font-mono tabular-nums mt-0.5">
                            Flujo: {completadas}/{ETAPAS_FLUJO_ASESORIA.length} etapas
                          </div>
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap align-top">
                          {a.fechaObjetivo}
                        </td>
                        <td className="py-3 px-3 align-top">
                          <QMStatusText estado={a.estado} />
                        </td>
                        <td
                          className="py-3 px-3 text-right align-top"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {permisos.editarAsesoria && (
                            <button
                              type="button"
                              onClick={() => abrirEditar(a)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Editar</span>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* 11-Stage Process Workflow */}
        <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
          {!seleccionada ? (
            <div className="py-12 text-center text-xs text-slate-500">
              Seleccione o cree una asesoría para visualizar el flujo de 11 etapas.
            </div>
          ) : (
            <>
              <div className="border-b border-slate-200 pb-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono font-semibold text-[#0B3B28]">
                      {seleccionada.codigo} · {seleccionada.procesoRelacionado}
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">
                      {seleccionada.titulo}
                    </h2>
                  </div>
                  <QMStatusText estado={seleccionada.estado} />
                </div>

                <p className="text-xs text-slate-600">{seleccionada.motivo}</p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-[11px] text-slate-600">
                  <div>
                    <span className="font-semibold text-slate-800">Solicitante:</span>{' '}
                    {seleccionada.solicitante}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Responsable:</span>{' '}
                    {seleccionada.responsable}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Fechas:</span>{' '}
                    <span className="font-mono tabular-nums">
                      {seleccionada.fechaSolicitud} → {seleccionada.fechaObjetivo}
                    </span>
                  </div>
                </div>

                {/* Overall Status Control + Closure Gate Feedback */}
                {permisos.editarAsesoria && (
                  <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-700">
                        Estado de la asesoría:
                      </span>
                      <select
                        value={seleccionada.estado}
                        onChange={(e) =>
                          handleChangeEstadoAsesoria(
                            seleccionada.id,
                            e.target.value as EstadoEtapa
                          )
                        }
                        className="px-2.5 py-1.5 text-xs font-medium border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                      >
                        {ESTADOS.map((es) => (
                          <option
                            key={es}
                            value={es}
                            disabled={
                              (es === 'Completada' || es === 'Cerrada') && !permisos.cerrarAsesoria
                            }
                          >
                            {es}
                          </option>
                        ))}
                      </select>
                    </div>

                    {validacionCierre && !validacionCierre.permitido && (
                      <div className="text-[11px] text-amber-800 font-medium flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          Cierre bloqueado: {validacionCierre.actividadesPendientes} act. y{' '}
                          {validacionCierre.compromisosPendientes} comp. pendientes
                        </span>
                      </div>
                    )}
                    {validacionCierre && validacionCierre.permitido && (
                      <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Lista para completar o cerrar (sin pendientes)</span>
                      </div>
                    )}
                  </div>
                )}

                {bloqueoMsg && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-semibold">Regla de cierre de calidad</div>
                      <div>{bloqueoMsg}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Stage note input */}
              {permisos.editarAsesoria && (
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={notaEtapa}
                    onChange={(e) => setNotaEtapa(e.target.value)}
                    placeholder="Nota opcional de trazabilidad al actualizar etapa..."
                    className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                  />
                </div>
              )}

              {/* 11 Stages List */}
              <div className="divide-y divide-slate-200">
                {seleccionada.etapas.map((etapa, idx) => (
                  <div
                    key={etapa.orden}
                    className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B3B28] tabular-nums w-6">
                          {String(etapa.orden).padStart(2, '0')}.
                        </span>
                        <span className="text-xs font-semibold text-slate-900">
                          {etapa.nombre}
                        </span>
                      </div>
                      {(etapa.fechaActualizacion || etapa.nota) && (
                        <div className="pl-8 text-[11px] text-slate-500 mt-0.5">
                          {etapa.fechaActualizacion && (
                            <span className="font-mono">{etapa.fechaActualizacion}</span>
                          )}
                          {etapa.responsable && <span> · {etapa.responsable}</span>}
                          {etapa.nota && <span className="block text-slate-700">{etapa.nota}</span>}
                        </div>
                      )}
                    </div>

                    <div className="pl-8 sm:pl-0 flex items-center gap-2 shrink-0">
                      {permisos.editarAsesoria ? (
                        <select
                          aria-label={`Estado etapa ${etapa.nombre}`}
                          value={etapa.estado}
                          onChange={(e) =>
                            handleChangeEtapa(
                              seleccionada.id,
                              idx,
                              e.target.value as EstadoEtapa
                            )
                          }
                          className="px-2 py-1 text-xs border border-slate-300 rounded bg-white focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                        >
                          {ESTADOS.map((es) => (
                            <option
                              key={es}
                              value={es}
                              disabled={
                                idx === 10 &&
                                (es === 'Completada' || es === 'Cerrada') &&
                                !permisos.cerrarAsesoria
                              }
                            >
                              {es}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <QMStatusText estado={etapa.estado} />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
};
