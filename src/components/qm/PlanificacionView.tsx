import React, { useMemo, useState } from 'react';
import { AlertTriangle, Edit3, Plus, Search, X } from 'lucide-react';
import { ActividadPlanificada, EstadoEtapa, TAPASELQMState } from '../../types/qm';
import {
  calcularDiasDiferencia,
  esEstadoFinal,
  getPermisosEfectivosQM,
  QM_TODAY,
} from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface PlanificacionViewProps {
  state: TAPASELQMState;
  onCreateActividad: (
    data: Omit<ActividadPlanificada, 'id' | 'codigo' | 'esDemostracion'>
  ) => void;
  onUpdateActividad: (id: string, updates: Partial<ActividadPlanificada>) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];

export const PlanificacionView: React.FC<PlanificacionViewProps> = ({
  state,
  onCreateActividad,
  onUpdateActividad,
}) => {
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroAsesoria, setFiltroAsesoria] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [titulo, setTitulo] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [responsable, setResponsable] = useState('Asesor Calidad TAP-AL-002 (DEMOSTRACIÓN)');
  const [recursos, setRecursos] = useState('');
  const [fechaInicio, setFechaInicio] = useState(QM_TODAY);
  const [fechaLimite, setFechaLimite] = useState('2026-12-11');
  const [estado, setEstado] = useState<EstadoEtapa>('Pendiente');

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.actividades.filter((a) => {
      if (filtroAsesoria !== 'Todas' && a.asesoriaId !== filtroAsesoria) return false;
      if (filtroEstado !== 'Todos' && a.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        a.codigo.toLowerCase().includes(q) ||
        a.titulo.toLowerCase().includes(q) ||
        a.objetivo.toLowerCase().includes(q) ||
        a.responsable.toLowerCase().includes(q)
      );
    });
  }, [state.actividades, busqueda, filtroAsesoria, filtroEstado]);

  const abrirNuevo = () => {
    setEditingId(null);
    setAsesoriaId(state.asesorias[0]?.id || '');
    setTitulo('');
    setObjetivo('');
    setResponsable('Asesor Calidad TAP-AL-002 (DEMOSTRACIÓN)');
    setRecursos('');
    setFechaInicio(QM_TODAY);
    setFechaLimite('2026-12-11');
    setEstado('Pendiente');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (act: ActividadPlanificada) => {
    setEditingId(act.id);
    setAsesoriaId(act.asesoriaId);
    setTitulo(act.titulo);
    setObjetivo(act.objetivo);
    setResponsable(act.responsable);
    setRecursos(act.recursos);
    setFechaInicio(act.fechaInicio);
    setFechaLimite(act.fechaLimite);
    setEstado(act.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !titulo.trim() ||
      !objetivo.trim() ||
      !responsable.trim() ||
      !recursos.trim() ||
      !fechaInicio ||
      !fechaLimite
    ) {
      setErrorMsg('Todos los campos de planificación son obligatorios.');
      return;
    }
    if (fechaLimite < fechaInicio) {
      setErrorMsg('La fecha límite no puede ser anterior a la fecha de inicio.');
      return;
    }

    const payload = {
      asesoriaId,
      titulo: titulo.trim(),
      objetivo: objetivo.trim(),
      responsable: responsable.trim(),
      recursos: recursos.trim(),
      fechaInicio,
      fechaLimite,
      estado,
    };

    if (editingId) {
      onUpdateActividad(editingId, payload);
    } else {
      onCreateActividad(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Planificación de Actividades</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Organización de actividades, responsables, recursos asignados, objetivos y fechas límite por asesoría.
            </p>
          </div>
          {permisos.gestionarPlanificacion && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Planificar actividad</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por código, actividad, objetivo o responsable..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={filtroAsesoria}
              onChange={(e) => setFiltroAsesoria(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todas">Todas las asesorías</option>
              {state.asesorias.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.codigo} — {a.areaSolicitante}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value as 'Todos' | EstadoEtapa)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todos">Todos los estados</option>
              {ESTADOS.map((es) => (
                <option key={es} value={es}>
                  {es}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Editar actividad planificada' : 'Nueva actividad planificada'}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="p-1 text-slate-500 hover:text-slate-900 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Asesoría asociada *
              </label>
              <select
                value={asesoriaId}
                onChange={(e) => setAsesoriaId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                {state.asesorias.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.codigo} — {a.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Responsable *
              </label>
              <select
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                {state.usuarios.map((u) => (
                  <option key={u.id} value={u.nombre}>
                    {u.nombre} ({u.rol})
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Actividad planificada *
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. Verificación de calibración y prueba de rigidez dieléctrica en lote piloto"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Objetivo específico *
              </label>
              <textarea
                rows={2}
                value={objetivo}
                onChange={(e) => setObjetivo(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recursos requeridos *
              </label>
              <textarea
                rows={2}
                value={recursos}
                onChange={(e) => setRecursos(e.target.value)}
                placeholder="Ej. Torquímetro calibrado, planos unifilares, formato FOR-CAL-01"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha inicio *
                </label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha límite *
                </label>
                <input
                  type="date"
                  value={fechaLimite}
                  onChange={(e) => setFechaLimite(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Estado *</label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value as EstadoEtapa)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                {ESTADOS.map((es) => (
                  <option key={es} value={es}>
                    {es}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-slate-200">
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
                {editingId ? 'Guardar cambios' : 'Crear actividad'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Código / Asesoría</th>
                <th className="py-3 px-4 font-semibold">Actividad y Objetivo</th>
                <th className="py-3 px-4 font-semibold">Recursos</th>
                <th className="py-3 px-4 font-semibold">Responsable</th>
                <th className="py-3 px-4 font-semibold">Fechas</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Gestión</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtradas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No hay actividades planificadas con los filtros actuales.
                  </td>
                </tr>
              ) : (
                filtradas.map((act) => {
                  const asesoria = state.asesorias.find((a) => a.id === act.asesoriaId);
                  const dias = calcularDiasDiferencia(act.fechaLimite);
                  const alertaVencimiento = !esEstadoFinal(act.estado) && dias <= 7;

                  return (
                    <tr key={act.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-[#0B3B28]">{act.codigo}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          {asesoria?.codigo || 'N/A'}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-xs">
                        <div className="font-semibold text-slate-900">{act.titulo}</div>
                        <div className="text-[11px] text-slate-600 mt-0.5">{act.objetivo}</div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-xs text-slate-600">
                        {act.recursos}
                      </td>
                      <td className="py-3 px-4 align-top text-slate-700">{act.responsable}</td>
                      <td className="py-3 px-4 align-top whitespace-nowrap font-mono tabular-nums text-[11px]">
                        <div className="text-slate-600">Ini: {act.fechaInicio}</div>
                        <div className="text-slate-900 font-semibold">Lím: {act.fechaLimite}</div>
                        {alertaVencimiento && (
                          <div
                            className={`mt-0.5 font-sans font-semibold ${
                              dias < 0 ? 'text-red-700' : 'text-amber-800'
                            }`}
                          >
                            {dias < 0
                              ? `Vencida (${Math.abs(dias)}d)`
                              : dias === 0
                              ? 'Vence hoy'
                              : `Vence en ${dias}d`}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top">
                        {permisos.gestionarPlanificacion ? (
                          <select
                            aria-label={`Estado de ${act.codigo}`}
                            value={act.estado}
                            onChange={(e) =>
                              onUpdateActividad(act.id, { estado: e.target.value as EstadoEtapa })
                            }
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            {ESTADOS.map((es) => (
                              <option key={es} value={es}>
                                {es}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <QMStatusText estado={act.estado} />
                        )}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        {permisos.gestionarPlanificacion && (
                          <button
                            type="button"
                            onClick={() => abrirEditar(act)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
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
      </section>
    </div>
  );
};
