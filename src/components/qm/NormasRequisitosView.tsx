import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BookCheck,
  Edit3,
  ExternalLink,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { NormaRequisito, TAPASELQMState } from '../../types/qm';
import { getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface NormasRequisitosViewProps {
  state: TAPASELQMState;
  onCreateNorma: (data: Omit<NormaRequisito, 'id' | 'esDemostracion'>) => void;
  onUpdateNorma: (id: string, updates: Partial<NormaRequisito>) => void;
}

const CATEGORIAS: NormaRequisito['categoria'][] = ['Técnica', 'Legal'];
const ESTADOS_VAL: NormaRequisito['estadoValidacion'][] = [
  'Validada',
  'En revisión',
  'Pendiente',
];

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export const NormasRequisitosView: React.FC<NormasRequisitosViewProps> = ({
  state,
  onCreateNorma,
  onUpdateNorma,
}) => {
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroCat, setFiltroCat] = useState<'Todas' | NormaRequisito['categoria']>('Todas');
  const [filtroEstado, setFiltroEstado] = useState<
    'Todos' | NormaRequisito['estadoValidacion']
  >('Todos');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [codigo, setCodigo] = useState('');
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<NormaRequisito['categoria']>('Técnica');
  const [entidadEmisora, setEntidadEmisora] = useState('');
  const [fuenteReferencia, setFuenteReferencia] = useState('https://');
  const [procesosTexto, setProcesosTexto] = useState('PR-CALA-001, PR-TAPA-001');
  const [requisitoClave, setRequisitoClave] = useState('');
  const [estadoValidacion, setEstadoValidacion] =
    useState<NormaRequisito['estadoValidacion']>('Validada');
  const [fechaValidacion, setFechaValidacion] = useState(QM_TODAY);

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.normas.filter((n) => {
      if (filtroCat !== 'Todas' && n.categoria !== filtroCat) return false;
      if (filtroEstado !== 'Todos' && n.estadoValidacion !== filtroEstado) return false;
      if (!q) return true;
      return (
        n.codigo.toLowerCase().includes(q) ||
        n.titulo.toLowerCase().includes(q) ||
        n.entidadEmisora.toLowerCase().includes(q) ||
        n.requisitoClave.toLowerCase().includes(q) ||
        n.procesosAplicables.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [state.normas, busqueda, filtroCat, filtroEstado]);

  const abrirNuevo = () => {
    setEditingId(null);
    setCodigo('');
    setTitulo('');
    setCategoria('Técnica');
    setEntidadEmisora('');
    setFuenteReferencia('https://');
    setProcesosTexto('PR-CALA-001, PR-TAPA-001');
    setRequisitoClave('');
    setEstadoValidacion('En revisión');
    setFechaValidacion(QM_TODAY);
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (n: NormaRequisito) => {
    setEditingId(n.id);
    setCodigo(n.codigo);
    setTitulo(n.titulo);
    setCategoria(n.categoria);
    setEntidadEmisora(n.entidadEmisora);
    setFuenteReferencia(n.fuenteReferencia);
    setProcesosTexto(n.procesosAplicables.join(', '));
    setRequisitoClave(n.requisitoClave);
    setEstadoValidacion(n.estadoValidacion);
    setFechaValidacion(n.fechaValidacion);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const procesos = procesosTexto
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (
      !codigo.trim() ||
      !titulo.trim() ||
      !entidadEmisora.trim() ||
      !fuenteReferencia.trim() ||
      procesos.length === 0 ||
      !requisitoClave.trim() ||
      !fechaValidacion
    ) {
      setErrorMsg('Todos los campos de la matriz normativa son obligatorios.');
      return;
    }

    const payload = {
      codigo: codigo.trim(),
      titulo: titulo.trim(),
      categoria,
      entidadEmisora: entidadEmisora.trim(),
      fuenteReferencia: fuenteReferencia.trim(),
      procesosAplicables: procesos,
      requisitoClave: requisitoClave.trim(),
      estadoValidacion,
      fechaValidacion,
    };

    if (editingId) {
      onUpdateNorma(editingId, payload);
    } else {
      onCreateNorma(payload);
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
              Normas y Requisitos Técnicos y Legales
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Matriz de normas técnicas (ISO, NTC, IEC) y requisitos legales colombianos (RETIE, Decreto 1072, Res. 0312, Res. 5018) aplicables por proceso, con fuente y estado de validación.
            </p>
          </div>
          {permisos.gestionarNormas && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar norma o requisito</span>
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
              placeholder="Buscar por norma, entidad emisora, proceso (ej. PR-TAPA-001) o requisito..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroCat}
              onChange={(e) =>
                setFiltroCat(e.target.value as 'Todas' | NormaRequisito['categoria'])
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todas">Técnicas y Legales</option>
              {CATEGORIAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(e.target.value as 'Todos' | NormaRequisito['estadoValidacion'])
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todos">Todos los estados de validación</option>
              {ESTADOS_VAL.map((es) => (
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
              {editingId ? 'Editar requisito normativo' : 'Registrar norma o requisito'}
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
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Código / Norma *
                </label>
                <input
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  placeholder="Ej. IEC 61439-2"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Categoría *
                </label>
                <select
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value as NormaRequisito['categoria'])}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {CATEGORIAS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título / Descripción oficial *
              </label>
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Entidad emisora *
              </label>
              <input
                type="text"
                value={entidadEmisora}
                onChange={(e) => setEntidadEmisora(e.target.value)}
                placeholder="Ej. ICONTEC / Ministerio de Minas y Energía"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Fuente oficial / Referencia verificable *
              </label>
              <input
                type="text"
                value={fuenteReferencia}
                onChange={(e) => setFuenteReferencia(e.target.value)}
                placeholder="https://..."
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Procesos aplicables (separados por coma) *
              </label>
              <input
                type="text"
                value={procesosTexto}
                onChange={(e) => setProcesosTexto(e.target.value)}
                className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estado de validación *
                </label>
                <select
                  value={estadoValidacion}
                  onChange={(e) =>
                    setEstadoValidacion(e.target.value as NormaRequisito['estadoValidacion'])
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS_VAL.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fecha validación *
                </label>
                <input
                  type="date"
                  value={fechaValidacion}
                  onChange={(e) => setFechaValidacion(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Requisito clave aplicable a TAPASEL S.A.S. *
              </label>
              <textarea
                rows={2}
                value={requisitoClave}
                onChange={(e) => setRequisitoClave(e.target.value)}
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
                {editingId ? 'Guardar cambios' : 'Registrar norma'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Norms Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Norma / Categoría</th>
                <th className="py-3 px-4 font-semibold">Título y Requisito Clave</th>
                <th className="py-3 px-4 font-semibold">Procesos</th>
                <th className="py-3 px-4 font-semibold">Fuente y Entidad</th>
                <th className="py-3 px-4 font-semibold">Validación</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtradas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    No se encontraron normas o requisitos con los filtros aplicados.
                  </td>
                </tr>
              ) : (
                filtradas.map((nor) => (
                  <tr key={nor.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-mono font-bold text-[#0B3B28] flex items-center gap-1.5">
                        <BookCheck className="w-3.5 h-3.5 shrink-0" />
                        <span>{nor.codigo}</span>
                      </div>
                      <div className="text-[11px] font-semibold text-slate-600 mt-0.5">
                        Norma {nor.categoria}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top max-w-md">
                      <div className="font-semibold text-slate-900">{nor.titulo}</div>
                      <div className="text-slate-600 mt-1">{nor.requisitoClave}</div>
                    </td>
                    <td className="py-3 px-4 align-top font-mono text-[11px] text-slate-700">
                      {nor.procesosAplicables.join(', ')}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="text-slate-800 font-medium">{nor.entidadEmisora}</div>
                      {isSafeHttpUrl(nor.fuenteReferencia) ? (
                        <a
                          href={nor.fuenteReferencia}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0B3B28] hover:underline mt-0.5"
                        >
                          <span>Fuente oficial</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[11px] text-slate-500">{nor.fuenteReferencia}</span>
                      )}
                    </td>
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      {permisos.gestionarNormas ? (
                        <div className="space-y-1">
                          <select
                            aria-label={`Validación ${nor.codigo}`}
                            value={nor.estadoValidacion}
                            onChange={(e) =>
                              onUpdateNorma(nor.id, {
                                estadoValidacion: e.target
                                  .value as NormaRequisito['estadoValidacion'],
                                fechaValidacion: QM_TODAY,
                              })
                            }
                            className="px-2 py-1 text-xs border border-slate-300 rounded bg-white"
                          >
                            {ESTADOS_VAL.map((es) => (
                              <option key={es} value={es}>
                                {es}
                              </option>
                            ))}
                          </select>
                          <div className="font-mono text-[11px] text-slate-500">
                            {nor.fechaValidacion}
                          </div>
                        </div>
                      ) : (
                        <div>
                          <QMStatusText estado={nor.estadoValidacion} />
                          <div className="font-mono text-[11px] text-slate-500 mt-0.5">
                            {nor.fechaValidacion}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 align-top text-right">
                      {permisos.gestionarNormas && (
                        <button
                          type="button"
                          onClick={() => abrirEditar(nor)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
