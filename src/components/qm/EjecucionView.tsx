import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileUp,
  Paperclip,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  ArchivoAdjuntoQM,
  EstadoEtapa,
  EvidenciaAsesoria,
  TAPASELQMState,
} from '../../types/qm';
import { getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface EjecucionViewProps {
  state: TAPASELQMState;
  onCreateEjecucion: (
    data: Omit<EvidenciaAsesoria, 'id' | 'esDemostracion'>
  ) => void;
  onUpdateEjecucionEstado: (id: string, estado: EstadoEtapa) => void;
}

const ESTADOS: EstadoEtapa[] = ['Pendiente', 'En proceso', 'Completada', 'Cerrada'];

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const EjecucionView: React.FC<EjecucionViewProps> = ({
  state,
  onCreateEjecucion,
  onUpdateEjecucionEstado,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroAsesoria, setFiltroAsesoria] = useState('Todas');
  const [showForm, setShowForm] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [asesoriaId, setAsesoriaId] = useState(state.asesorias[0]?.id || '');
  const [actividadId, setActividadId] = useState('');
  const [fechaEjecucion, setFechaEjecucion] = useState(QM_TODAY);
  const [ejecutadoPor, setEjecutadoPor] = useState(usuarioActivo.nombre);
  const [actividadRealizada, setActividadRealizada] = useState('');
  const [recomendaciones, setRecomendaciones] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [estado, setEstado] = useState<EstadoEtapa>('Completada');
  const [archivos, setArchivos] = useState<ArchivoAdjuntoQM[]>([]);

  const actividadesDeAsesoria = useMemo(
    () => state.actividades.filter((a) => a.asesoriaId === asesoriaId),
    [state.actividades, asesoriaId]
  );

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.ejecuciones.filter((ej) => {
      if (filtroAsesoria !== 'Todas' && ej.asesoriaId !== filtroAsesoria) return false;
      if (!q) return true;
      return (
        ej.actividadRealizada.toLowerCase().includes(q) ||
        ej.recomendaciones.toLowerCase().includes(q) ||
        ej.observaciones.toLowerCase().includes(q) ||
        ej.ejecutadoPor.toLowerCase().includes(q)
      );
    });
  }, [state.ejecuciones, busqueda, filtroAsesoria]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      if (file.size > 450 * 1024) {
        // Store reference metadata safely even if binary exceeds localStorage budget
        setArchivos((prev) => [
          ...prev,
          {
            id: `arch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            nombre: file.name,
            tamanoTexto: formatFileSize(file.size),
            tipoMime: file.type || 'application/octet-stream',
            dataUrl: '',
            fechaCarga: QM_TODAY,
          },
        ]);
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        setArchivos((prev) => [
          ...prev,
          {
            id: `arch-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            nombre: file.name,
            tamanoTexto: formatFileSize(file.size),
            tipoMime: file.type || 'application/octet-stream',
            dataUrl: typeof reader.result === 'string' ? reader.result : '',
            fechaCarga: QM_TODAY,
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !asesoriaId ||
      !fechaEjecucion ||
      !ejecutadoPor.trim() ||
      !actividadRealizada.trim() ||
      !recomendaciones.trim()
    ) {
      setErrorMsg('Complete los campos obligatorios de ejecución y recomendaciones.');
      return;
    }

    onCreateEjecucion({
      asesoriaId,
      actividadId: actividadId || undefined,
      fechaEjecucion,
      ejecutadoPor: ejecutadoPor.trim(),
      actividadRealizada: actividadRealizada.trim(),
      recomendaciones: recomendaciones.trim(),
      observaciones: observaciones.trim() || 'Sin observaciones adicionales.',
      archivos,
      estado,
    });

    setShowForm(false);
    setActividadRealizada('');
    setRecomendaciones('');
    setObservaciones('');
    setArchivos([]);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Ejecución de Asesorías</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Registro de actividades ejecutadas en planta o área administrativa, recomendaciones técnicas, observaciones y evidencias adjuntas.
            </p>
          </div>
          {permisos.registrarEjecucion && (
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setShowForm(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar ejecución y evidencia</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-slate-200">
          <div className="md:col-span-7 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por actividad ejecutada, recomendación, observación o ejecutor..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-5">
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
        </div>
      </section>

      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              Nuevo registro de ejecución de asesoría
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
                Asesoría *
              </label>
              <select
                value={asesoriaId}
                onChange={(e) => {
                  setAsesoriaId(e.target.value);
                  setActividadId('');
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
                Actividad planificada vinculada (opcional)
              </label>
              <select
                value={actividadId}
                onChange={(e) => setActividadId(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                <option value="">Ejecución general de la asesoría</option>
                {actividadesDeAsesoria.map((act) => (
                  <option key={act.id} value={act.id}>
                    {act.codigo} — {act.titulo}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Ejecutado por *
              </label>
              <input
                type="text"
                value={ejecutadoPor}
                onChange={(e) => setEjecutadoPor(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha ejecución *
                </label>
                <input
                  type="date"
                  value={fechaEjecucion}
                  onChange={(e) => setFechaEjecucion(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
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
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Descripción de la actividad realizada *
              </label>
              <textarea
                rows={3}
                value={actividadRealizada}
                onChange={(e) => setActividadRealizada(e.target.value)}
                placeholder="Detalle las verificaciones, acompañamiento en línea de montaje o pruebas ejecutadas..."
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Recomendaciones técnicas emitidas *
              </label>
              <textarea
                rows={3}
                value={recomendaciones}
                onChange={(e) => setRecomendaciones(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Observaciones de campo
              </label>
              <textarea
                rows={3}
                value={observaciones}
                onChange={(e) => setObservaciones(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
              />
            </div>

            {/* File Attachment */}
            <div className="md:col-span-2 border border-dashed border-slate-300 rounded-md p-4 bg-slate-50 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <FileUp className="w-4 h-4 text-[#0B3B28]" />
                  <span>Carga de evidencias (actas, fotos, listas de chequeo, PDF)</span>
                </div>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B3B28] bg-white border border-[#0B3B28] rounded cursor-pointer hover:bg-emerald-50">
                  <span>Seleccionar archivos</span>
                  <input type="file" multiple onChange={handleFileUpload} className="hidden" />
                </label>
              </div>
              {archivos.length > 0 && (
                <ul className="divide-y divide-slate-200 bg-white border border-slate-200 rounded">
                  {archivos.map((ar) => (
                    <li
                      key={ar.id}
                      className="px-3 py-2 text-xs flex items-center justify-between gap-2"
                    >
                      <span className="flex items-center gap-2 truncate">
                        <Paperclip className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="font-medium text-slate-800 truncate">{ar.nombre}</span>
                        <span className="font-mono text-[11px] text-slate-500">
                          ({ar.tamanoTexto})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setArchivos((prev) => prev.filter((x) => x.id !== ar.id))}
                        className="text-red-600 hover:text-red-800 p-1"
                        aria-label="Quitar archivo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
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
                Guardar registro de ejecución
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Executions List */}
      <section className="space-y-4">
        {filtradas.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-lg p-8 text-center text-xs text-slate-500">
            No hay registros de ejecución para los filtros seleccionados.
          </div>
        ) : (
          filtradas.map((ej) => {
            const asesoria = state.asesorias.find((a) => a.id === ej.asesoriaId);
            const actividad = state.actividades.find((ac) => ac.id === ej.actividadId);
            return (
              <article
                key={ej.id}
                className="bg-white border border-slate-200 rounded-lg p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <div className="text-xs font-mono font-semibold text-[#0B3B28]">
                      Asesoría {asesoria?.codigo || 'N/A'}
                      {actividad ? ` · Actividad ${actividad.codigo}` : ''} ·{' '}
                      <span className="text-slate-500">{ej.fechaEjecucion}</span>
                    </div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      Ejecutado por: <span className="font-semibold text-slate-900">{ej.ejecutadoPor}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {permisos.registrarEjecucion ? (
                      <select
                        value={ej.estado}
                        onChange={(e) =>
                          onUpdateEjecucionEstado(ej.id, e.target.value as EstadoEtapa)
                        }
                        className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white"
                      >
                        {ESTADOS.map((es) => (
                          <option key={es} value={es}>
                            {es}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <QMStatusText estado={ej.estado} />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">Actividad realizada</div>
                    <p className="text-slate-700 leading-relaxed">{ej.actividadRealizada}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-[#0B3B28] mb-1">Recomendaciones</div>
                    <p className="text-slate-700 leading-relaxed">{ej.recomendaciones}</p>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900 mb-1">Observaciones</div>
                    <p className="text-slate-600 leading-relaxed">{ej.observaciones}</p>
                  </div>
                </div>

                {ej.archivos.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-semibold text-slate-500">
                      Evidencias adjuntas:
                    </span>
                    {ej.archivos.map((ar) =>
                      ar.dataUrl ? (
                        <a
                          key={ar.id}
                          href={ar.dataUrl}
                          download={ar.nombre}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100"
                        >
                          <Download className="w-3 h-3" />
                          <span>{ar.nombre}</span>
                          <span className="font-mono text-slate-500">({ar.tamanoTexto})</span>
                        </a>
                      ) : (
                        <span
                          key={ar.id}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-200 rounded"
                        >
                          <Paperclip className="w-3 h-3 text-slate-500" />
                          <span>{ar.nombre}</span>
                          <span className="font-mono text-slate-500">({ar.tamanoTexto})</span>
                        </span>
                      )
                    )}
                  </div>
                )}
              </article>
            );
          })
        )}
      </section>
    </div>
  );
};
