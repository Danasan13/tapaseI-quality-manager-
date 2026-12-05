import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit3,
  FileText,
  FileUp,
  Plus,
  Search,
  X,
} from 'lucide-react';
import { DocumentoCalidad, TAPASELQMState } from '../../types/qm';
import { getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface DocumentacionViewProps {
  state: TAPASELQMState;
  onCreateDocumento: (
    data: Omit<DocumentoCalidad, 'id' | 'esDemostracion'>
  ) => void;
  onUpdateDocumento: (id: string, updates: Partial<DocumentoCalidad>) => void;
}

const TIPOS: DocumentoCalidad['tipo'][] = [
  'Procedimiento',
  'Formato',
  'Registro',
  'Instructivo',
  'Manual',
];
const ESTADOS_DOC: DocumentoCalidad['estado'][] = ['Vigente', 'En revisión', 'Obsoleto'];

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const DocumentacionView: React.FC<DocumentacionViewProps> = ({
  state,
  onCreateDocumento,
  onUpdateDocumento,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [busqueda, setBusqueda] = useState('');
  const [filtroTipo, setFiltroTipo] = useState<'Todos' | DocumentoCalidad['tipo']>('Todos');
  const [filtroEstado, setFiltroEstado] = useState<'Todos' | DocumentoCalidad['estado']>(
    'Todos'
  );
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [codigo, setCodigo] = useState('');
  const [titulo, setTitulo] = useState('');
  const [tipo, setTipo] = useState<DocumentoCalidad['tipo']>('Procedimiento');
  const [procesoAsociado, setProcesoAsociado] = useState('Gestión y Mejoramiento de la Calidad');
  const [version, setVersion] = useState('01');
  const [fechaVigencia, setFechaVigencia] = useState(QM_TODAY);
  const [responsable, setResponsable] = useState(usuarioActivo.nombre);
  const [archivoNombre, setArchivoNombre] = useState('');
  const [archivoTamano, setArchivoTamano] = useState('');
  const [archivoDataUrl, setArchivoDataUrl] = useState<string | undefined>(undefined);
  const [estado, setEstado] = useState<DocumentoCalidad['estado']>('Vigente');

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return state.documentos.filter((d) => {
      if (filtroTipo !== 'Todos' && d.tipo !== filtroTipo) return false;
      if (filtroEstado !== 'Todos' && d.estado !== filtroEstado) return false;
      if (!q) return true;
      return (
        d.codigo.toLowerCase().includes(q) ||
        d.titulo.toLowerCase().includes(q) ||
        d.procesoAsociado.toLowerCase().includes(q) ||
        d.archivoNombre.toLowerCase().includes(q)
      );
    });
  }, [state.documentos, busqueda, filtroTipo, filtroEstado]);

  const abrirNuevo = () => {
    setEditingId(null);
    setCodigo(`DOC-CAL-${String(state.documentos.length + 1).padStart(3, '0')}`);
    setTitulo('');
    setTipo('Procedimiento');
    setProcesoAsociado('Gestión y Mejoramiento de la Calidad');
    setVersion('01');
    setFechaVigencia(QM_TODAY);
    setResponsable(usuarioActivo.nombre);
    setArchivoNombre('');
    setArchivoTamano('');
    setArchivoDataUrl(undefined);
    setEstado('Vigente');
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (doc: DocumentoCalidad) => {
    setEditingId(doc.id);
    setCodigo(doc.codigo);
    setTitulo(doc.titulo);
    setTipo(doc.tipo);
    setProcesoAsociado(doc.procesoAsociado);
    setVersion(doc.version);
    setFechaVigencia(doc.fechaVigencia);
    setResponsable(doc.responsable);
    setArchivoNombre(doc.archivoNombre);
    setArchivoTamano(doc.archivoTamano);
    setArchivoDataUrl(doc.archivoDataUrl);
    setEstado(doc.estado);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setArchivoNombre(file.name);
    setArchivoTamano(formatBytes(file.size));
    if (file.size <= 500 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') setArchivoDataUrl(reader.result);
      };
      reader.readAsDataURL(file);
    } else {
      setArchivoDataUrl(undefined);
    }
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !codigo.trim() ||
      !titulo.trim() ||
      !procesoAsociado.trim() ||
      !version.trim() ||
      !fechaVigencia ||
      !responsable.trim() ||
      !archivoNombre.trim()
    ) {
      setErrorMsg('Complete todos los campos obligatorios y adjunte o indique el nombre del archivo.');
      return;
    }

    const payload = {
      codigo: codigo.trim().toUpperCase(),
      titulo: titulo.trim(),
      tipo,
      procesoAsociado: procesoAsociado.trim(),
      version: version.trim(),
      fechaVigencia,
      responsable: responsable.trim(),
      archivoNombre: archivoNombre.trim(),
      archivoTamano: archivoTamano.trim() || '120 KB',
      archivoDataUrl,
      estado,
    };

    if (editingId) {
      onUpdateDocumento(editingId, payload);
    } else {
      onCreateDocumento(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  const descargarFichaTexto = (doc: DocumentoCalidad) => {
    const contenido = [
      'TAPASEL Quality Manager — Ficha de Control Documental (DEMOSTRACIÓN)',
      `Código: ${doc.codigo}`,
      `Título: ${doc.titulo}`,
      `Tipo: ${doc.tipo}`,
      `Proceso asociado: ${doc.procesoAsociado}`,
      `Versión: ${doc.version}`,
      `Fecha vigencia: ${doc.fechaVigencia}`,
      `Estado: ${doc.estado}`,
      `Responsable: ${doc.responsable}`,
      `Archivo registrado: ${doc.archivoNombre} (${doc.archivoTamano})`,
    ].join('\n');

    const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${doc.codigo}_v${doc.version}_ficha.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Documentación de Calidad</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Repositorio controlado de procedimientos, formatos, registros, instructivos y manuales del Sistema de Gestión de Calidad.
            </p>
          </div>
          {permisos.subirDocumentos && (
            <button
              type="button"
              onClick={abrirNuevo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Cargar documento</span>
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
              placeholder="Buscar por código, título, proceso o nombre de archivo..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={filtroTipo}
              onChange={(e) =>
                setFiltroTipo(e.target.value as 'Todos' | DocumentoCalidad['tipo'])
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
              onChange={(e) =>
                setFiltroEstado(e.target.value as 'Todos' | DocumentoCalidad['estado'])
              }
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todos">Todos los estados</option>
              {ESTADOS_DOC.map((es) => (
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
              {editingId ? 'Actualizar documento controlado' : 'Cargar nuevo documento controlado'}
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
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Código *</label>
                <input
                  type="text"
                  value={codigo}
                  onChange={(e) => setCodigo(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tipo *</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as DocumentoCalidad['tipo'])}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md bg-white"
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
                  Versión *
                </label>
                <input
                  type="text"
                  value={version}
                  onChange={(e) => setVersion(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Título del documento *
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
                Proceso asociado *
              </label>
              <input
                type="text"
                value={procesoAsociado}
                onChange={(e) => setProcesoAsociado(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Vigencia *
                </label>
                <input
                  type="date"
                  value={fechaVigencia}
                  onChange={(e) => setFechaVigencia(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Estado *</label>
                <select
                  value={estado}
                  onChange={(e) => setEstado(e.target.value as DocumentoCalidad['estado'])}
                  className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS_DOC.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Responsable *
                </label>
                <input
                  type="text"
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                  className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-md"
                  required
                />
              </div>
            </div>

            <div className="md:col-span-2 border border-dashed border-slate-300 rounded-md p-4 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex-1 space-y-1">
                <div className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                  <FileUp className="w-4 h-4 text-[#0B3B28]" />
                  <span>Archivo del documento *</span>
                </div>
                <input
                  type="text"
                  value={archivoNombre}
                  onChange={(e) => setArchivoNombre(e.target.value)}
                  placeholder="Seleccione un archivo o escriba el nombre del archivo..."
                  className="w-full px-3 py-1.5 text-xs bg-white border border-slate-300 rounded"
                  required
                />
              </div>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B3B28] bg-white border border-[#0B3B28] rounded cursor-pointer hover:bg-emerald-50 shrink-0">
                <span>Adjuntar archivo</span>
                <input type="file" onChange={handleFilePick} className="hidden" />
              </label>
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
                {editingId ? 'Guardar cambios' : 'Registrar documento'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Documents Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-3 px-4 font-semibold">Código / Ver.</th>
                <th className="py-3 px-4 font-semibold">Documento y Proceso</th>
                <th className="py-3 px-4 font-semibold">Tipo</th>
                <th className="py-3 px-4 font-semibold">Vigencia</th>
                <th className="py-3 px-4 font-semibold">Archivo</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No se encontraron documentos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filtrados.map((doc) => (
                  <tr key={doc.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 align-top whitespace-nowrap">
                      <div className="font-mono font-bold text-[#0B3B28]">{doc.codigo}</div>
                      <div className="font-mono text-[11px] text-slate-500">v{doc.version}</div>
                    </td>
                    <td className="py-3 px-4 align-top max-w-sm">
                      <div className="font-semibold text-slate-900">{doc.titulo}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {doc.procesoAsociado} · {doc.responsable}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top text-slate-700 whitespace-nowrap">
                      {doc.tipo}
                    </td>
                    <td className="py-3 px-4 align-top font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {doc.fechaVigencia}
                    </td>
                    <td className="py-3 px-4 align-top">
                      <div className="flex items-center gap-1.5 text-slate-700">
                        <FileText className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span className="truncate max-w-[180px]">{doc.archivoNombre}</span>
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {doc.archivoTamano}
                      </div>
                    </td>
                    <td className="py-3 px-4 align-top">
                      <QMStatusText estado={doc.estado} />
                    </td>
                    <td className="py-3 px-4 align-top text-right whitespace-nowrap space-x-1">
                      {doc.archivoDataUrl ? (
                        <a
                          href={doc.archivoDataUrl}
                          download={doc.archivoNombre}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100"
                        >
                          <Download className="w-3 h-3" />
                          <span>Descargar</span>
                        </a>
                      ) : (
                        <button
                          type="button"
                          onClick={() => descargarFichaTexto(doc)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 rounded hover:bg-slate-100"
                        >
                          <Download className="w-3 h-3" />
                          <span>Ficha</span>
                        </button>
                      )}
                      {permisos.subirDocumentos && (
                        <button
                          type="button"
                          onClick={() => abrirEditar(doc)}
                          className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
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
