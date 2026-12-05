import React, { useState } from 'react';
import { BookOpen, Building2, ClipboardList, Plus, ShieldAlert, X } from 'lucide-react';
import { TAPASEL_ORG, TAPASEL_PROCESSES } from '../data/tapaselProfile';
import { EstadoNorma, NormaAplicable, QMSState, UsuarioSistema } from '../types/qms';
import { getPermisosRol, validarNormaParaAprobacion } from '../utils/rulesEngine';
import { EstadoNormaTag } from './StatusText';

interface NormsCatalogViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  onAddNorma: (norma: Omit<NormaAplicable, 'id' | 'entorno' | 'creadoPor' | 'fechaCreacion'>) => void;
  onApproveNorma: (normaId: string) => void;
}

export const NormsCatalogView: React.FC<NormsCatalogViewProps> = ({
  state,
  usuario,
  onAddNorma,
  onApproveNorma,
}) => {
  const [subTab, setSubTab] = useState<'normas' | 'itp' | 'caracterizacion'>('normas');
  const [showModal, setShowModal] = useState(false);

  // Form state for new norm (RN-02)
  const [codigo, setCodigo] = useState('');
  const [titulo, setTitulo] = useState('');
  const [entidadEmisora, setEntidadEmisora] = useState('');
  const [edicionAnio, setEdicionAnio] = useState('');
  const [alcance, setAlcance] = useState('');
  const [fuenteUrl, setFuenteUrl] = useState('');
  const [paisId, setPaisId] = useState(state.paises[0]?.id || 'pais-co');
  const [familiaIds, setFamiliaIds] = useState<string[]>(['fam-ccm']);
  const [estadoDeseado, setEstadoDeseado] = useState<EstadoNorma>('Borrador');
  const [aprobadoPor, setAprobadoPor] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  const permisos = getPermisosRol(usuario.rol);
  const normasEntorno = state.normas.filter((n) => n.entorno === state.entornoActivo);
  const planesEntorno = state.planesInspeccion.filter((p) => p.entorno === state.entornoActivo);

  const handleCreateNorma = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationErrors([]);

    if (!codigo.trim() || !titulo.trim()) {
      setValidationErrors(['El código y el título de la norma son obligatorios.']);
      return;
    }

    // RN-02: Strict verification if saving as Aprobada / Vigente
    if (estadoDeseado === 'Aprobada / Vigente') {
      const check = validarNormaParaAprobacion({
        entidadEmisora,
        edicionAnio,
        alcance,
        fuenteUrl,
        aprobadoPor: aprobadoPor || (permisos.normas.aprobar ? usuario.nombre : ''),
      });
      if (!check.ok) {
        setValidationErrors([
          'RN-02: Rechazado el guardado como "Aprobada / Vigente". Solo se permite estado Borrador sin fuente verificable:',
          ...check.errores,
        ]);
        return;
      }
      if (!permisos.normas.aprobar) {
        setValidationErrors([
          'Su rol actual no tiene permiso para aprobar normas directamente. Guarde como Borrador.',
        ]);
        return;
      }
    }

    onAddNorma({
      codigo: codigo.trim(),
      titulo: titulo.trim(),
      entidadEmisora: entidadEmisora.trim(),
      edicionAnio: edicionAnio.trim(),
      alcance: alcance.trim(),
      fuenteUrl: fuenteUrl.trim(),
      paisId,
      familiaIds,
      estado: estadoDeseado,
      aprobadoPor:
        estadoDeseado === 'Aprobada / Vigente'
          ? aprobadoPor.trim() || usuario.nombre
          : '',
      fechaAprobacion: estadoDeseado === 'Aprobada / Vigente' ? '2026-12-04' : undefined,
    });

    setShowModal(false);
    setCodigo('');
    setTitulo('');
    setEntidadEmisora('');
    setEdicionAnio('');
    setAlcance('');
    setFuenteUrl('');
    setAprobadoPor('');
    setEstadoDeseado('Borrador');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Normativa Aplicable, Planes ITP y Procesos SGC
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Control normativo por país (RN-02), criterios de inspección ITP y caracterización ISO
            9001 de {TAPASEL_ORG.name}.
          </p>
        </div>

        {subTab === 'normas' && permisos.normas.crear && (
          <button
            type="button"
            onClick={() => {
              setValidationErrors([]);
              setShowModal(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Norma</span>
          </button>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div className="border-b border-slate-200 flex items-center gap-6 overflow-x-auto">
        <button
          type="button"
          onClick={() => setSubTab('normas')}
          className={`py-3 text-sm font-medium border-b-2 whitespace-nowrap flex items-center gap-2 ${
            subTab === 'normas'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Matriz de Normas ({normasEntorno.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('itp')}
          className={`py-3 text-sm font-medium border-b-2 whitespace-nowrap flex items-center gap-2 ${
            subTab === 'itp'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <ClipboardList className="w-4 h-4" />
          <span>Planes ITP ({planesEntorno.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('caracterizacion')}
          className={`py-3 text-sm font-medium border-b-2 whitespace-nowrap flex items-center gap-2 ${
            subTab === 'caracterizacion'
              ? 'border-blue-700 text-blue-700'
              : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Caracterización SGC Tapasel</span>
        </button>
      </div>

      {/* SubTab 1: Matriz de Normas */}
      {subTab === 'normas' && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Código</th>
                <th className="py-3 px-4">Norma y Alcance</th>
                <th className="py-3 px-4">País</th>
                <th className="py-3 px-4">Emisor / Año / Fuente</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {normasEntorno.map((n) => {
                const pais = state.paises.find((p) => p.id === n.paisId);
                const check = validarNormaParaAprobacion(n);
                return (
                  <tr key={n.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 align-top font-mono text-xs font-semibold text-slate-900">
                      {n.codigo}
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-md">
                      <div className="font-medium text-slate-900">{n.titulo}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{n.alcance || 'Sin alcance definido'}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs">
                      {pais ? `${pais.codigo} · ${pais.nombre}` : '-'}
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs space-y-0.5">
                      <div className="text-slate-900">
                        {n.entidadEmisora || <span className="text-red-600">Sin emisor</span>} ·{' '}
                        <span className="font-mono">{n.edicionAnio || 'Sin año'}</span>
                      </div>
                      <div className="font-mono text-[11px] text-blue-700 truncate max-w-[220px]">
                        {n.fuenteUrl || <span className="text-red-600 font-sans">Sin fuente verificable</span>}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <EstadoNormaTag estado={n.estado} />
                      {n.aprobadoPor && (
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Aprob: {n.aprobadoPor}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 align-top text-right">
                      {n.estado === 'Borrador' && permisos.normas.aprobar && (
                        <button
                          type="button"
                          disabled={!check.ok}
                          title={
                            check.ok
                              ? 'Aprobar norma vigente'
                              : `Faltan campos RN-02: ${check.errores.join(' ')}`
                          }
                          onClick={() => onApproveNorma(n.id)}
                          className="px-2.5 py-1 text-xs font-medium bg-emerald-700 text-white hover:bg-emerald-800 disabled:bg-slate-200 disabled:text-slate-500 rounded"
                        >
                          Aprobar Vigente
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* SubTab 2: Planes ITP */}
      {subTab === 'itp' && (
        <div className="space-y-4">
          {planesEntorno.map((plan) => {
            const fam = state.familias.find((f) => f.id === plan.familiaId);
            return (
              <div key={plan.id} className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-semibold text-blue-700">
                      {plan.codigo} · {plan.version} · {fam?.nombre}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-0.5">{plan.nombre}</h3>
                  </div>
                  <div className="text-xs text-emerald-700 font-medium">
                    Estado: {plan.estado} (Aprobado por {plan.aprobadoPor})
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2.5 px-4">Código</th>
                        <th className="py-2.5 px-4">Etapa</th>
                        <th className="py-2.5 px-4">Descripción del Punto</th>
                        <th className="py-2.5 px-4">Criterio de Aceptación</th>
                        <th className="py-2.5 px-4">Tolerancia / Tipo</th>
                        <th className="py-2.5 px-4 text-right">Obligatorio</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {plan.puntosControl.map((pt) => (
                        <tr key={pt.id}>
                          <td className="py-2.5 px-4 font-mono font-semibold text-slate-900">
                            {pt.codigo}
                          </td>
                          <td className="py-2.5 px-4 text-slate-700">{pt.etapa}</td>
                          <td className="py-2.5 px-4 text-slate-800">{pt.descripcion}</td>
                          <td className="py-2.5 px-4 text-slate-700">{pt.criterioAceptacion}</td>
                          <td className="py-2.5 px-4 font-mono text-slate-700">
                            {pt.tipoMedicion === 'Numérico'
                              ? `${pt.toleranciaMin}..${pt.toleranciaMax} ${pt.unidad}`
                              : 'Atributo'}
                          </td>
                          <td className="py-2.5 px-4 text-right">
                            {pt.obligatorio ? 'Sí' : 'Opcional'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SubTab 3: Caracterización SGC Tapasel (from uploaded JSON) */}
      {subTab === 'caracterizacion' && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">{TAPASEL_ORG.name}</h2>
                <div className="text-xs text-slate-500 font-mono mt-0.5">
                  NIT: {TAPASEL_ORG.nit} · Rep. Legal: {TAPASEL_ORG.representativeName}
                </div>
              </div>
              <div className="text-xs text-slate-600">{TAPASEL_ORG.sector}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-1">Misión Corporativa</h3>
                <p className="text-slate-700 leading-relaxed">{TAPASEL_ORG.mission}</p>
              </div>
              <div>
                <h3 className="text-xs font-semibold text-slate-500 mb-1">Visión 2030</h3>
                <p className="text-slate-700 leading-relaxed">{TAPASEL_ORG.vision}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200">
              <h3 className="text-xs font-semibold text-slate-500 mb-2">
                Políticas Integradas de Calidad, SST y Recursos
              </h3>
              <ul className="space-y-1 text-xs text-slate-700 list-disc pl-4">
                {TAPASEL_ORG.policies.map((pol, i) => (
                  <li key={i}>{pol}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {TAPASEL_PROCESSES.map((proc) => (
              <div key={proc.id} className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-semibold text-blue-700">
                      {proc.code} · Proceso {proc.category}
                    </div>
                    <h3 className="text-base font-semibold text-slate-900 mt-0.5">{proc.name}</h3>
                  </div>
                  <div className="text-xs text-slate-500 text-right">
                    Líder: <span className="font-medium text-slate-800">{proc.leaderRole}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600">{proc.objective}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 text-xs">
                  <div>
                    <div className="font-semibold text-slate-700 mb-1">Normativa Vinculada</div>
                    <ul className="space-y-0.5 text-slate-600 list-disc pl-4">
                      {proc.legalAndTechnicalNorms.map((n, i) => (
                        <li key={i}>{n}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <div className="font-semibold text-slate-700 mb-1">Formatos SGC Requeridos</div>
                    <ul className="space-y-0.5 text-slate-600 list-disc pl-4">
                      {proc.requiredFormats.map((f, i) => (
                        <li key={i}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Registrar Norma (RN-02) */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Registrar Norma Aplicable (RN-02)
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateNorma} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Código Norma *
                  </label>
                  <input
                    type="text"
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    placeholder="Ej. UL 508A"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    País / Mercado *
                  </label>
                  <select
                    value={paisId}
                    onChange={(e) => setPaisId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  >
                    {state.paises.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.codigo} — {p.nombre}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Título de la Norma *
                </label>
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Ej. Standard for Industrial Control Panels"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Entidad Emisora (Oblig. para Aprobar)
                  </label>
                  <input
                    type="text"
                    value={entidadEmisora}
                    onChange={(e) => setEntidadEmisora(e.target.value)}
                    placeholder="Ej. Underwriters Laboratories / ICONTEC"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Edición / Año (Oblig. para Aprobar)
                  </label>
                  <input
                    type="text"
                    value={edicionAnio}
                    onChange={(e) => setEdicionAnio(e.target.value)}
                    placeholder="Ej. 2022 (Ed. 3)"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Alcance Técnico (Oblig. para Aprobar)
                </label>
                <input
                  type="text"
                  value={alcance}
                  onChange={(e) => setAlcance(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Fuente URL / Documento Verificable (Oblig. para Aprobar)
                </label>
                <input
                  type="text"
                  value={fuenteUrl}
                  onChange={(e) => setFuenteUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Estado Inicial
                  </label>
                  <select
                    value={estadoDeseado}
                    onChange={(e) => setEstadoDeseado(e.target.value as EstadoNorma)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  >
                    <option value="Borrador">Borrador</option>
                    <option value="Aprobada / Vigente">Aprobada / Vigente</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Usuario Aprobador Autorizado
                  </label>
                  <input
                    type="text"
                    value={aprobadoPor}
                    onChange={(e) => setAprobadoPor(e.target.value)}
                    placeholder={permisos.normas.aprobar ? usuario.nombre : 'Requiere Calidad/Admin'}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Familias de Tablero Aplicables
                </label>
                <div className="flex flex-wrap gap-3 text-xs">
                  {state.familias.map((f) => (
                    <label key={f.id} className="flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={familiaIds.includes(f.id)}
                        onChange={(e) =>
                          setFamiliaIds((prev) =>
                            e.target.checked ? [...prev, f.id] : prev.filter((id) => id !== f.id)
                          )
                        }
                      />
                      <span>{f.codigo}</span>
                    </label>
                  ))}
                </div>
              </div>

              {validationErrors.length > 0 && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-900 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-red-700" />
                    <span>Validación RN-02</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {validationErrors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium bg-blue-700 text-white hover:bg-blue-800 rounded-md"
                >
                  Guardar Norma
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
