import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Edit3, Plus, Search, X } from 'lucide-react';
import { CompromisoSeguimiento, EstadoEtapa, TAPASELQMState } from '../../types/qm';
import {
  calcularDiasDiferencia,
  esEstadoFinal,
  getPermisosEfectivosQM,
  QM_TODAY,
} from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface SeguimientoViewProps {
  state: TAPASELQMState;
  onCreateCompromiso: (
    data: Omit<CompromisoSeguimiento, 'id' | 'codigo' | 'esDemostracion'>
  ) => void;
  onUpdateCompromiso: (id: string, updates: Partial<CompromisoSeguimiento>) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];

export const SeguimientoView: React.FC<SeguimientoViewProps> = ({
  state,
  onCreateCompromiso,
  onUpdateCompromiso,
}) => {
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroAsesoria, setFiltroAsesoria] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [descripcion, setDescripcion] = useState('');
  const [areaResponsable, setAreaResponsable] = useState('');
  const [responsable, setResponsable] = useState('Responsable Ensamble (DEMOSTRACIÓN)');
  const [fechaCompromiso, setFechaCompromiso] = useState('2026-12-12');
  const [avancePorcentaje, setAvancePorcentaje] = useState(0);
  const [evidenciaVerificacion, setEvidenciaVerificacion] = useState('');
  const [estado, setEstado] = useState<EstadoEtapa>('Pendiente');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.compromisos.filter((c) => {
      if (filtroAsesoria !== 'Todas' && c.asesoriaId !== filtroAsesoria) return false;
      if (filtroEstado !== 'Todos' && c.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        c.codigo.toLowerCase().includes(q) ||
        c.descripcion.toLowerCase().includes(q) ||
        c.areaResponsable.toLowerCase().includes(q) ||
        c.responsable.toLowerCase().includes(q)
      );
    });
  }, [state.compromisos, busqueda, filtroAsesoria, filtroEstado]);

  const abrirNuevo = () => {
    const primera = state.asesorias[0];
    setEditingId(null);
    setAsesoriaId(primera?.id || '');
    setDescripcion('');
    setAreaResponsable(primera?.areaSolicitante || '');
    setResponsable('Responsable Ensamble (DEMOSTRACIÓN)');
    setFechaCompromiso('2026-12-12');
    setAvancePorcentaje(0);
    setEvidenciaVerificacion('');
    setEstado('Pendiente');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (c: CompromisoSeguimiento) => {
    setEditingId(c.id);
    setAsesoriaId(c.asesoriaId);
    setDescripcion(c.descripcion);
    setAreaResponsable(c.areaResponsable);
    setResponsable(c.responsable);
    setFechaCompromiso(c.fechaCompromiso);
    setAvancePorcentaje(c.avancePorcentaje);
    setEvidenciaVerificacion(c.evidenciaVerificacion);
    setEstado(c.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !descripcion.trim() ||
      !areaResponsable.trim() ||
      !responsable.trim() ||
      !fechaCompromiso
    ) {
      setErrorMsg('Complete todos los campos obligatorios del compromiso.');
      return;
    }

    const avanceNormalizado = Math.max(0, Math.min(100, Number(avancePorcentaje) || 0));
    if (esEstadoFinal(estado) && !evidenciaVerificacion.trim()) {
      setErrorMsg('Para completar o cerrar un compromiso debe registrar la evidencia de verificación.');
      return;
    }

    const payload = {
      asesoriaId,
      descripcion: descripcion.trim(),
      areaResponsable: areaResponsable.trim(),
      responsable: responsable.trim(),
      fechaCompromiso,
      avancePorcentaje: esEstadoFinal(estado) ? 100 : avanceNormalizado,
      evidenciaVerificacion:
        evidenciaVerificacion.trim() || 'Seguimiento programado sin evidencia final aún.',
      estado,
    };

    if (editingId) {
      onUpdateCompromiso(editingId, payload);
    } else {
      onCreateCompromiso(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      {/* Process Progress Overview */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Seguimiento de Procesos y Compromisos
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Consulta consolidada de avance por asesoría, verificación de cumplimiento de compromisos y control de plazos.
            </p>
          </div>
          {permisos.actualizarSeguimiento && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo compromiso</span>
            </button>
          )}
        </div>

        {/* Progress cards by advisory */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {state.asesorias.map((ase) => {
            const etapasDone = ase.etapas.filter((et) => esEstadoFinal(et.estado)).length;
            const acts = state.actividades.filter((ac) => ac.asesoriaId === ase.id);
            const actsDone = acts.filter((ac) => esEstadoFinal(ac.estado)).length;
            const comps = state.compromisos.filter((co) => co.asesoriaId === ase.id);
            const compsDone = comps.filter((co) => esEstadoFinal(co.estado)).length;
            const pct = Math.round((etapasDone / ase.etapas.length) * 100);

            return (
              <div key={ase.id} className="border border-slate-200 rounded-md p-3.5 bg-slate-50/70 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[#0B3B28]">{ase.codigo}</span>
                  <QMStatusText estado={ase.estado} />
                </div>
                <div className="text-xs font-semibold text-slate-900 line-clamp-2">{ase.titulo}</div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-600 font-mono tabular-nums">
                    <span>Flujo etapas</span>
                    <span>
                      {etapasDone}/{ase.etapas.length} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded overflow-hidden">
                    <div className="h-full bg-[#0B3B28]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
                <div className="flex justify-between text-[11px] text-slate-600 font-mono tabular-nums pt-1">
                  <span>
                    Act.: {actsDone}/{acts.length}
                  </span>
                  <span>
                    Comp.: {compsDone}/{comps.length}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filters */}
      <section className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar compromiso por código, descripción, área o responsable..."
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
      </section>

      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Actualizar compromiso y verificación' : 'Registrar nuevo compromiso'}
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
                onChange={(e) => {
                  const sel = state.asesorias.find((a) => a.id === e.target.value);
                  setAsesoriaId(e.target.value);
                  if (sel && !editingId) setAreaResponsable(sel.areaSolicitante);
                }}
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
                Área responsable *
              </label>
              <input
                type="text"
                value={areaResponsable}
                onChange={(e) => setAreaResponsable(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Descripción del compromiso *
              </label>
              <textarea
                rows={2}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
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

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha límite *
                </label>
                <input
                  type="date"
                  value={fechaCompromiso}
                  onChange={(e) => setFechaCompromiso(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Avance (%) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={avancePorcentaje}
                  onChange={(e) => setAvancePorcentaje(Number(e.target.value))}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estado *
                </label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoEtapa)}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Evidencia / Nota de verificación de cumplimiento
              </label>
              <textarea
                rows={2}
                value={evidenciaVerificacion}
                onChange={(e) => setEvidenciaVerificacion(e.target.value)}
                placeholder="Detalle los resultados observados o registros verificados en planta..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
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
                {editingId ? 'Guardar seguimiento' : 'Registrar compromiso'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Commitments Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Código / Asesoría</th>
                <th className="py-3 px-4 font-semibold">Compromiso y Evidencia</th>
                <th className="py-3 px-4 font-semibold">Responsable</th>
                <th className="py-3 px-4 font-semibold">Vencimiento</th>
                <th className="py-3 px-4 font-semibold">Avance</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No se encontraron compromisos registrados.
                  </td>
                </tr>
              ) : (
                filtrados.map((c) => {
                  const asesoria = state.asesorias.find((a) => a.id === c.asesoriaId);
                  const dias = calcularDiasDiferencia(c.fechaCompromiso, QM_TODAY);
                  const vencido = !esEstadoFinal(c.estado) && dias <= 7;

                  return (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-[#0B3B28]">{c.codigo}</div>
                        <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                          {asesoria?.codigo || 'N/A'}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-md">
                        <div className="font-semibold text-slate-900">{c.descripcion}</div>
                        <div className="text-[11px] text-slate-600 mt-1">
                          Verificación: {c.evidenciaVerificacion}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <div className="text-slate-800 font-medium">{c.responsable}</div>
                        <div className="text-[11px] text-slate-500">{c.areaResponsable}</div>
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap font-mono tabular-nums">
                        <div>{c.fechaCompromiso}</div>
                        {vencido && (
                          <div
                            className={`text-[11px] font-sans font-semibold mt-0.5 ${
                              dias < 0 ? 'text-red-700' : 'text-amber-800'
                            }`}
                          >
                            {dias < 0
                              ? `Vencido (${Math.abs(dias)}d)`
                              : dias === 0
                              ? 'Vence hoy'
                              : `En ${dias} día(s)`}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-slate-100 rounded overflow-hidden">
                            <div
                              className="h-full bg-[#0B3B28]"
                              style={{ width: `${c.avancePorcentaje}%` }}
                            />
                          </div>
                          <span className="font-mono font-semibold tabular-nums">
                            {c.avancePorcentaje}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top">
                        <QMStatusText estado={c.estado} />
                      </td>
                      <td className="py-3 px-4 align-top text-right space-x-1 whitespace-nowrap">
                        {permisos.actualizarSeguimiento && !esEstadoFinal(c.estado) && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateCompromiso(c.id, {
                                avancePorcentaje: 100,
                                estado: 'Completada',
                                evidenciaVerificacion: `${c.evidenciaVerificacion} (Verificado el ${QM_TODAY})`,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100"
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verificar 100%</span>
                          </button>
                        )}
                        {permisos.actualizarSeguimiento && (
                          <button
                            type="button"
                            onClick={() => abrirEditar(c)}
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
      </section>
    </div>
  );
};
