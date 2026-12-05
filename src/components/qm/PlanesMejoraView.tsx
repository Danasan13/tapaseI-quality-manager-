import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Edit3, Plus, Search, X } from 'lucide-react';
import { AccionMejoramiento, EstadoEtapa, TAPASELQMState } from '../../types/qm';
import {
  calcularDiasDiferencia,
  esEstadoFinal,
  getPermisosEfectivosQM,
  QM_TODAY,
} from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface PlanesMejoraViewProps {
  state: TAPASELQMState;
  onCreatePlan: (
    data: Omit<AccionMejoramiento, 'id' | 'codigo' | 'esDemostracion'>
  ) => void;
  onUpdatePlan: (id: string, updates: Partial<AccionMejoramiento>) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];
const TIPOS: AccionMejoramiento['tipoAccion'][] = ['Correctiva', 'Preventiva', 'De mejora'];

export const PlanesMejoraView: React.FC<PlanesMejoraViewProps> = ({
  state,
  onCreatePlan,
  onUpdatePlan,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'Todos' | AccionMejoramiento['tipoAccion']>(
    'Todos'
  );
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [hallazgoId, setHallazgoId] = useState('');
  const [tipoAccion, setTipoAccion] = useState<AccionMejoramiento['tipoAccion']>('Correctiva');
  const [descripcion, setDescripcion] = useState('');
  const [responsable, setResponsable] = useState('Responsable Ensamble (DEMOSTRACIÓN)');
  const [fechaInicio, setFechaInicio] = useState(QM_TODAY);
  const [fechaCumplimiento, setFechaCumplimiento] = useState('2026-12-15');
  const [verificacionEficacia, setVerificacionEficacia] = useState('');
  const [estado, setEstado] = useState<EstadoEtapa>('Pendiente');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.planesMejora.filter((p) => {
      if (filtroTipo !== 'Todos' && p.tipoAccion !== filtroTipo) return false;
      if (filtroEstado !== 'Todos' && p.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        p.codigo.toLowerCase().includes(q) ||
        p.descripcion.toLowerCase().includes(q) ||
        p.responsable.toLowerCase().includes(q) ||
        p.verificacionEficacia.toLowerCase().includes(q)
      );
    });
  }, [state.planesMejora, busqueda, filtroTipo, filtroEstado]);

  const abrirNuevo = () => {
    setEditingId(null);
    setAsesoriaId(state.asesorias[0]?.id || '');
    setHallazgoId('');
    setTipoAccion('Correctiva');
    setDescripcion('');
    setResponsable(usuarioActivo.nombre);
    setFechaInicio(QM_TODAY);
    setFechaCumplimiento('2026-12-18');
    setVerificacionEficacia('');
    setEstado('Pendiente');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (p: AccionMejoramiento) => {
    setEditingId(p.id);
    setAsesoriaId(p.asesoriaId);
    setHallazgoId(p.hallazgoId || '');
    setTipoAccion(p.tipoAccion);
    setDescripcion(p.descripcion);
    setResponsable(p.responsable);
    setFechaInicio(p.fechaInicio);
    setFechaCumplimiento(p.fechaCumplimiento);
    setVerificacionEficacia(p.verificacionEficacia);
    setEstado(p.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !descripcion.trim() ||
      !responsable.trim() ||
      !fechaInicio ||
      !fechaCumplimiento
    ) {
      setErrorMsg('Complete todos los campos obligatorios del plan de mejoramiento.');
      return;
    }
    if (fechaCumplimiento < fechaInicio) {
      setErrorMsg('La fecha de cumplimiento no puede ser anterior a la fecha de inicio.');
      return;
    }

    const payload: Omit<AccionMejoramiento, 'id' | 'codigo' | 'esDemostracion'> = {
      asesoriaId,
      hallazgoId: hallazgoId || undefined,
      tipoAccion,
      descripcion: descripcion.trim(),
      responsable: responsable.trim(),
      fechaInicio,
      fechaCumplimiento,
      verificacionEficacia: verificacionEficacia.trim() || 'Pendiente de verificación de eficacia.',
      estado,
    };

    if (editingId) {
      onUpdatePlan(editingId, payload);
    } else {
      onCreatePlan(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">
              Planes de Mejoramiento (Acciones CAPA)
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Gestión de acciones correctivas, preventivas y de mejora derivadas de asesorías y hallazgos, con verificación de eficacia.
            </p>
          </div>
          {permisos.gestionarMejora && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo plan CAPA</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
          <div className="md:col-span-6 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por código CAPA, descripción, responsable o verificación..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroTipo}
              onChange={(e) =>
                setFiltroTipo(e.target.value as 'Todos' | AccionMejoramiento['tipoAccion'])
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todos">Todos los tipos</option>
              {TIPOS.map((t) => (
                <option key={t} value={t}>
                  {t}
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
              {editingId ? 'Editar acción de mejoramiento' : 'Registrar acción de mejoramiento'}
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
                Asesoría relacionada *
              </label>
              <select
                value={asesoriaId}
                onChange={(e) => setAsesoriaId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                required
              >
                {state.asesorias.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.codigo} — {a.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tipo de acción *
                </label>
                <select
                  value={tipoAccion}
                  onChange={(e) =>
                    setTipoAccion(e.target.value as AccionMejoramiento['tipoAccion'])
                  }
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {TIPOS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Hallazgo origen
                </label>
                <select
                  value={hallazgoId}
                  onChange={(e) => setHallazgoId(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="">Sin hallazgo asociado</option>
                  {state.hallazgos.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.codigo}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Descripción de la acción de mejoramiento *
              </label>
              <textarea
                rows={3}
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
              <input
                type="text"
                value={responsable}
                onChange={(e) => setResponsable(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Inicio *</label>
                <input
                  type="date"
                  value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)}
                  className="w-full px-2 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cumplimiento *
                </label>
                <input
                  type="date"
                  value={fechaCumplimiento}
                  onChange={(e) => setFechaCumplimiento(e.target.value)}
                  className="w-full px-2 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estado *</label>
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
                Verificación de eficacia
              </label>
              <textarea
                rows={2}
                value={verificacionEficacia}
                onChange={(e) => setVerificacionEficacia(e.target.value)}
                placeholder="Evidencia de comprobación de eficacia tras la implementación..."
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
                {editingId ? 'Guardar cambios' : 'Registrar plan CAPA'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* CAPA Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Código / Tipo</th>
                <th className="py-3 px-4 font-semibold">Acción y Verificación de Eficacia</th>
                <th className="py-3 px-4 font-semibold">Origen</th>
                <th className="py-3 px-4 font-semibold">Plazo</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No se encontraron planes de mejoramiento con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filtrados.map((plan) => {
                  const ase = state.asesorias.find((a) => a.id === plan.asesoriaId);
                  const hal = state.hallazgos.find((h) => h.id === plan.hallazgoId);
                  const dias = calcularDiasDiferencia(plan.fechaCumplimiento);
                  const alertaPlazo = !esEstadoFinal(plan.estado) && dias <= 7;

                  return (
                    <tr key={plan.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono font-bold text-[#0B3B28]">{plan.codigo}</div>
                        <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                          {plan.tipoAccion}
                        </div>
                      </td>
                      <td className="py-3 px-4 align-top max-w-md space-y-1">
                        <div className="font-semibold text-slate-900">{plan.descripcion}</div>
                        <div className="text-[11px] text-slate-600">
                          <span className="font-semibold text-slate-700">Eficacia:</span>{' '}
                          {plan.verificacionEficacia}
                        </div>
                        <div className="text-[11px] text-slate-500">Resp.: {plan.responsable}</div>
                      </td>
                      <td className="py-3 px-4 align-top font-mono text-[11px] text-slate-700 whitespace-nowrap">
                        <div>{ase?.codigo || 'N/A'}</div>
                        {hal && <div className="text-slate-500">{hal.codigo}</div>}
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        <div className="font-mono tabular-nums text-slate-700">
                          {plan.fechaCumplimiento}
                        </div>
                        {alertaPlazo && (
                          <div
                            className={`text-[11px] font-semibold mt-0.5 ${
                              dias < 0 ? 'text-red-700' : 'text-amber-700'
                            }`}
                          >
                            {dias < 0 ? `Vencida (${Math.abs(dias)}d)` : `Vence en ${dias}d`}
                          </div>
                        )}
                        {esEstadoFinal(plan.estado) && (
                          <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 mt-0.5">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verificada</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 align-top whitespace-nowrap">
                        {permisos.gestionarMejora ? (
                          <select
                            aria-label={`Estado ${plan.codigo}`}
                            value={plan.estado}
                            onChange={(e) =>
                              onUpdatePlan(plan.id, {
                                estado: e.target.value as EstadoEtapa,
                              })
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
                          <QMStatusText estado={plan.estado} />
                        )}
                      </td>
                      <td className="py-3 px-4 align-top text-right">
                        {permisos.gestionarMejora && (
                          <button
                            type="button"
                            onClick={() => abrirEditar(plan)}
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
