import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Edit3,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { EstadoEtapa, HallazgoCalidad, TAPASELQMState } from '../../types/qm';
import { getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface HallazgosViewProps {
  state: TAPASELQMState;
  onCreateHallazgo: (
    data: Omit<HallazgoCalidad, 'id' | 'codigo' | 'esDemostracion'>
  ) => void;
  onUpdateHallazgo: (id: string, updates: Partial<HallazgoCalidad>) => void;
  onEscalarAPlanMejora: (hallazgo: HallazgoCalidad) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];
const TIPOS: HallazgoCalidad['tipo'][] = [
  'No conformidad',
  'Observación',
  'Oportunidad de mejora',
];
const SEVERIDADES: HallazgoCalidad['severidad'][] = ['Crítica', 'Mayor', 'Menor'];

export const HallazgosView: React.FC<HallazgosViewProps> = ({
  state,
  onCreateHallazgo,
  onUpdateHallazgo,
  onEscalarAPlanMejora,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'Todos' | HallazgoCalidad['tipo']>('Todos');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [procesoArea, setProcesoArea] = useState('');
  const [tipo, setTipo] = useState<HallazgoCalidad['tipo']>('No conformidad');
  const [severidad, setSeveridad] = useState<HallazgoCalidad['severidad']>('Mayor');
  const [descripcionIncumplimiento, setDescripcionIncumplimiento] = useState('');
  const [causaRaiz, setCausaRaiz] = useState('');
  const [accionPropuesta, setAccionPropuesta] = useState('');
  const [responsable, setResponsable] = useState('Responsable Ensamble (DEMOSTRACIÓN)');
  const [fechaDeteccion, setFechaDeteccion] = useState(QM_TODAY);
  const [estado, setEstado] = useState<EstadoEtapa>('Pendiente');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.hallazgos.filter((h) => {
      if (filtroTipo !== 'Todos' && h.tipo !== filtroTipo) return false;
      if (filtroEstado !== 'Todos' && h.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        h.codigo.toLowerCase().includes(q) ||
        h.procesoArea.toLowerCase().includes(q) ||
        h.descripcionIncumplimiento.toLowerCase().includes(q) ||
        h.causaRaiz.toLowerCase().includes(q)
      );
    });
  }, [state.hallazgos, busqueda, filtroTipo, filtroEstado]);

  const abrirNuevo = () => {
    const primera = state.asesorias[0];
    setEditingId(null);
    setAsesoriaId(primera?.id || '');
    setProcesoArea(primera?.procesoRelacionado || '');
    setTipo('No conformidad');
    setSeveridad('Mayor');
    setDescripcionIncumplimiento('');
    setCausaRaiz('');
    setAccionPropuesta('');
    setResponsable('Responsable Ensamble (DEMOSTRACIÓN)');
    setFechaDeteccion(QM_TODAY);
    setEstado('Pendiente');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (h: HallazgoCalidad) => {
    setEditingId(h.id);
    setAsesoriaId(h.asesoriaId);
    setProcesoArea(h.procesoArea);
    setTipo(h.tipo);
    setSeveridad(h.severidad);
    setDescripcionIncumplimiento(h.descripcionIncumplimiento);
    setCausaRaiz(h.causaRaiz);
    setAccionPropuesta(h.accionPropuesta);
    setResponsable(h.responsable);
    setFechaDeteccion(h.fechaDeteccion);
    setEstado(h.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !procesoArea.trim() ||
      !descripcionIncumplimiento.trim() ||
      !causaRaiz.trim() ||
      !accionPropuesta.trim() ||
      !responsable.trim() ||
      !fechaDeteccion
    ) {
      setErrorMsg('Todos los campos del hallazgo son obligatorios.');
      return;
    }

    const payload = {
      asesoriaId,
      procesoArea: procesoArea.trim(),
      tipo,
      severidad,
      descripcionIncumplimiento: descripcionIncumplimiento.trim(),
      causaRaiz: causaRaiz.trim(),
      accionPropuesta: accionPropuesta.trim(),
      responsable: responsable.trim(),
      fechaDeteccion,
      estado,
    };

    if (editingId) {
      onUpdateHallazgo(editingId, payload);
    } else {
      onCreateHallazgo(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Gestión de Hallazgos</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Registro de incumplimientos, observaciones de proceso, análisis de causa raíz, acciones propuestas y derivación a planes CAPA.
            </p>
          </div>
          {permisos.gestionarHallazgos && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar hallazgo</span>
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
              placeholder="Buscar por código, proceso, incumplimiento o causa raíz..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroTipo}
              onChange={(e) =>
                setFiltroTipo(e.target.value as 'Todos' | HallazgoCalidad['tipo'])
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
              {editingId ? 'Editar hallazgo de calidad' : 'Registrar hallazgo de calidad'}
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
                onChange={(e) => {
                  const sel = state.asesorias.find((a) => a.id === e.target.value);
                  setAsesoriaId(e.target.value);
                  if (sel && !editingId) setProcesoArea(sel.procesoRelacionado);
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
                Proceso o área *
              </label>
              <input
                type="text"
                value={procesoArea}
                onChange={(e) => setProcesoArea(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo *</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as HallazgoCalidad['tipo'])}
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
                  Severidad *
                </label>
                <select
                  value={severidad}
                  onChange={(e) => setSeveridad(e.target.value as HallazgoCalidad['severidad'])}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {SEVERIDADES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estado *</label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as EstadoEtapa)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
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
                      {u.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha detección *
                </label>
                <input
                  type="date"
                  value={fechaDeteccion}
                  onChange={(e) => setFechaDeteccion(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Descripción del incumplimiento o problema detectado *
              </label>
              <textarea
                rows={2}
                value={descripcionIncumplimiento}
                onChange={(e) => setDescripcionIncumplimiento(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Análisis de causa raíz *
              </label>
              <textarea
                rows={3}
                value={causaRaiz}
                onChange={(e) => setCausaRaiz(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Acción propuesta *
              </label>
              <textarea
                rows={3}
                value={accionPropuesta}
                onChange={(e) => setAccionPropuesta(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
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
                {editingId ? 'Guardar cambios' : 'Registrar hallazgo'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Findings List */}
      <section className="space-y-4">
        {filtrados.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
            No se encontraron hallazgos con los filtros seleccionados.
          </div>
        ) : (
          filtrados.map((hal) => {
            const asesoria = state.asesorias.find((a) => a.id === hal.asesoriaId);
            const planVinculado = state.planesMejora.find((p) => p.hallazgoId === hal.id);

            return (
              <article
                key={hal.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#0B3B28]">{hal.codigo}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-slate-800">{hal.tipo}</span>
                      <span className="text-slate-400">·</span>
                      <span
                        className={`font-semibold ${
                          hal.severidad === 'Crítica'
                            ? 'text-red-700'
                            : hal.severidad === 'Mayor'
                            ? 'text-amber-800'
                            : 'text-slate-600'
                        }`}
                      >
                        Severidad {hal.severidad}
                      </span>
                      <span className="text-slate-400">·</span>
                      <span className="font-mono text-slate-500">{hal.fechaDeteccion}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {hal.procesoArea} · Asesoría {asesoria?.codigo || 'N/A'} · Resp.:{' '}
                      {hal.responsable}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <QMStatusText estado={hal.estado} />

                    {permisos.gestionarMejora && !planVinculado && (
                      <button
                        type="button"
                        onClick={() => onEscalarAPlanMejora(hal)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Generar plan CAPA</span>
                      </button>
                    )}

                    {planVinculado && (
                      <span className="font-mono text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded">
                        Vinculado a {planVinculado.codigo}
                      </span>
                    )}

                    {permisos.gestionarHallazgos && (
                      <button
                        type="button"
                        onClick={() => abrirEditar(hal)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded-md"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">
                      Descripción del hallazgo
                    </div>
                    <p className="text-slate-700 leading-relaxed">
                      {hal.descripcionIncumplimiento}
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">Causa raíz</div>
                    <p className="text-slate-600 leading-relaxed">{hal.causaRaiz}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#0B3B28] mb-1">Acción propuesta</div>
                    <p className="text-slate-700 leading-relaxed">{hal.accionPropuesta}</p>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
};
