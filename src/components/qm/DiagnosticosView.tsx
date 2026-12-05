import React, { useMemo, useState } from 'react';
import { AlertTriangle, Edit3, Plus, Search, X } from 'lucide-react';
import { DiagnosticoProceso, EstadoEtapa, TAPASELQMState } from '../../types/qm';
import { getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface DiagnosticosViewProps {
  state: TAPASELQMState;
  onCreateDiagnostico: (
    data: Omit<DiagnosticoProceso, 'id' | 'codigo' | 'esDemostracion'>
  ) => void;
  onUpdateDiagnostico: (id: string, updates: Partial<DiagnosticoProceso>) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];

export const DiagnosticosView: React.FC<DiagnosticosViewProps> = ({
  state,
  onCreateDiagnostico,
  onUpdateDiagnostico,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | EstadoEtapa>('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [procesoEvaluado, setProcesoEvaluado] = useState('');
  const [area, setArea] = useState('');
  const [evaluador, setEvaluador] = useState(usuarioActivo.nombre);
  const [fechaDiagnostico, setFechaDiagnostico] = useState(QM_TODAY);
  const [nivelCumplimiento, setNivelCumplimiento] = useState(80);
  const [situacionActual, setSituacionActual] = useState('');
  const [necesidadesIdentificadas, setNecesidadesIdentificadas] = useState('');
  const [dificultadesDetectadas, setDificultadesDetectadas] = useState('');
  const [oportunidadesMejora, setOportunidadesMejora] = useState('');
  const [estado, setEstado] = useState<EstadoEtapa>('En proceso');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.diagnosticos.filter((d) => {
      if (filtroEstado !== 'Todos' && d.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        d.codigo.toLowerCase().includes(q) ||
        d.procesoEvaluado.toLowerCase().includes(q) ||
        d.area.toLowerCase().includes(q) ||
        d.necesidadesIdentificadas.toLowerCase().includes(q)
      );
    });
  }, [state.diagnosticos, busqueda, filtroEstado]);

  const abrirNuevo = () => {
    const primera = state.asesorias[0];
    setEditingId(null);
    setAsesoriaId(primera?.id || '');
    setProcesoEvaluado(primera?.procesoRelacionado || '');
    setArea(primera?.areaSolicitante || '');
    setEvaluador(usuarioActivo.nombre);
    setFechaDiagnostico(QM_TODAY);
    setNivelCumplimiento(80);
    setSituacionActual('');
    setNecesidadesIdentificadas('');
    setDificultadesDetectadas('');
    setOportunidadesMejora('');
    setEstado('En proceso');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (d: DiagnosticoProceso) => {
    setEditingId(d.id);
    setAsesoriaId(d.asesoriaId);
    setProcesoEvaluado(d.procesoEvaluado);
    setArea(d.area);
    setEvaluador(d.evaluador);
    setFechaDiagnostico(d.fechaDiagnostico);
    setNivelCumplimiento(d.nivelCumplimiento);
    setSituacionActual(d.situacionActual);
    setNecesidadesIdentificadas(d.necesidadesIdentificadas);
    setDificultadesDetectadas(d.dificultadesDetectadas);
    setOportunidadesMejora(d.oportunidadesMejora);
    setEstado(d.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !procesoEvaluado.trim() ||
      !area.trim() ||
      !evaluador.trim() ||
      !fechaDiagnostico ||
      !situacionActual.trim() ||
      !necesidadesIdentificadas.trim() ||
      !dificultadesDetectadas.trim() ||
      !oportunidadesMejora.trim()
    ) {
      setErrorMsg('Complete todos los campos obligatorios del diagnóstico.');
      return;
    }

    const payload = {
      asesoriaId,
      procesoEvaluado: procesoEvaluado.trim(),
      area: area.trim(),
      evaluador: evaluador.trim(),
      fechaDiagnostico,
      nivelCumplimiento: Math.max(0, Math.min(100, Number(nivelCumplimiento) || 0)),
      situacionActual: situacionActual.trim(),
      necesidadesIdentificadas: necesidadesIdentificadas.trim(),
      dificultadesDetectadas: dificultadesDetectadas.trim(),
      oportunidadesMejora: oportunidadesMejora.trim(),
      estado,
    };

    if (editingId) {
      onUpdateDiagnostico(editingId, payload);
    } else {
      onCreateDiagnostico(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Diagnóstico de Calidad</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Evaluación de la situación actual de los procesos de fabricación de tableros, necesidades, dificultades y oportunidades de mejora.
            </p>
          </div>
          {permisos.gestionarDiagnostico && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Nuevo diagnóstico</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por código, proceso evaluado, área o necesidad..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-4">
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
        </div>
      </section>

      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Editar diagnóstico de calidad' : 'Registrar diagnóstico de calidad'}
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
                  const selected = state.asesorias.find((a) => a.id === e.target.value);
                  setAsesoriaId(e.target.value);
                  if (selected && !editingId) {
                    setProcesoEvaluado(selected.procesoRelacionado);
                    setArea(selected.areaSolicitante);
                  }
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
                Proceso evaluado *
              </label>
              <input
                type="text"
                value={procesoEvaluado}
                onChange={(e) => setProcesoEvaluado(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Área *</label>
              <input
                type="text"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha *
                </label>
                <input
                  type="date"
                  value={fechaDiagnostico}
                  onChange={(e) => setFechaDiagnostico(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Cumplimiento (%) *
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={nivelCumplimiento}
                  onChange={(e) => setNivelCumplimiento(Number(e.target.value))}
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
                Evaluador *
              </label>
              <input
                type="text"
                value={evaluador}
                onChange={(e) => setEvaluador(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Situación actual del proceso *
              </label>
              <textarea
                rows={3}
                value={situacionActual}
                onChange={(e) => setSituacionActual(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Necesidades identificadas *
              </label>
              <textarea
                rows={3}
                value={necesidadesIdentificadas}
                onChange={(e) => setNecesidadesIdentificadas(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Dificultades detectadas *
              </label>
              <textarea
                rows={3}
                value={dificultadesDetectadas}
                onChange={(e) => setDificultadesDetectadas(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Oportunidades de mejora *
              </label>
              <textarea
                rows={3}
                value={oportunidadesMejora}
                onChange={(e) => setOportunidadesMejora(e.target.value)}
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
                {editingId ? 'Guardar cambios' : 'Registrar diagnóstico'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Diagnostics Cards List */}
      <section className="space-y-4">
        {filtrados.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
            No se encontraron diagnósticos registrados con los criterios seleccionados.
          </div>
        ) : (
          filtrados.map((diag) => {
            const asesoria = state.asesorias.find((a) => a.id === diag.asesoriaId);
            return (
              <article
                key={diag.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs font-mono font-semibold text-[#0B3B28]">
                      {diag.codigo} · Asesoría {asesoria?.codigo || 'N/A'} ·{' '}
                      <span className="text-slate-500">{diag.fechaDiagnostico}</span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                      {diag.procesoEvaluado}
                    </h3>
                    <div className="text-xs text-slate-500">
                      Área: {diag.area} · Evaluador: {diag.evaluador}
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="text-right">
                      <div className="text-[11px] text-slate-500">Nivel de cumplimiento</div>
                      <div className="flex items-center gap-2 mt-0.5">
                        <div className="w-24 h-2 bg-slate-100 rounded overflow-hidden">
                          <div
                            className="h-full bg-[#0B3B28]"
                            style={{ width: `${diag.nivelCumplimiento}%` }}
                          />
                        </div>
                        <span className="font-mono text-xs font-bold text-slate-900 tabular-nums">
                          {diag.nivelCumplimiento}%
                        </span>
                      </div>
                    </div>

                    <QMStatusText estado={diag.estado} />

                    {permisos.gestionarDiagnostico && (
                      <button
                        type="button"
                        onClick={() => abrirEditar(diag)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded-md"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Editar</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">Situación actual</div>
                    <p className="text-slate-600 leading-relaxed">{diag.situacionActual}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">
                      Necesidades identificadas
                    </div>
                    <p className="text-slate-600 leading-relaxed">
                      {diag.necesidadesIdentificadas}
                    </p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">Dificultades detectadas</div>
                    <p className="text-slate-600 leading-relaxed">{diag.dificultadesDetectadas}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#0B3B28] mb-1">
                      Oportunidades de mejora
                    </div>
                    <p className="text-slate-700 leading-relaxed">{diag.oportunidadesMejora}</p>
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
