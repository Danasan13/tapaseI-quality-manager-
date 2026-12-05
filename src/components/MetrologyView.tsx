import React, { useState } from 'react';
import { Lock, Plus, Unlock, X } from 'lucide-react';
import { EquipoMedicion, QMSState, UsuarioSistema } from '../types/qms';
import { getEstadoEquipo, getPermisosRol } from '../utils/rulesEngine';
import { EstadoEquipoTag } from './StatusText';

interface MetrologyViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  onAddEquipo: (eq: Omit<EquipoMedicion, 'id' | 'entorno' | 'creadoPor' | 'fechaCreacion'>) => void;
  onToggleBloqueoEquipo: (equipoId: string) => void;
}

export const MetrologyView: React.FC<MetrologyViewProps> = ({
  state,
  usuario,
  onAddEquipo,
  onToggleBloqueoEquipo,
}) => {
  const [showModal, setShowModal] = useState(false);
  const [codigo, setCodigo] = useState('MET-PIN-006');
  const [nombre, setNombre] = useState('');
  const [tipo, setTipo] = useState('Pinza Amperimétrica');
  const [marcaModelo, setMarcaModelo] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [certificado, setCertificado] = useState('');
  const [fechaCal, setFechaCal] = useState('2026-12-01');
  const [fechaVenc, setFechaVenc] = useState('2027-12-01');

  const permisos = getPermisosRol(usuario.rol);
  const equipos = state.equiposMedicion.filter((eq) => eq.entorno === state.entornoActivo);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!codigo.trim() || !nombre.trim()) return;
    onAddEquipo({
      codigo: codigo.trim(),
      nombre: nombre.trim(),
      tipo: tipo.trim(),
      marcaModelo: marcaModelo.trim() || 'Fluke',
      numeroSerie: numeroSerie.trim() || 'SN-2026',
      certificadoCalibracion: certificado.trim() || 'CAL-ONAC-2026-NEW',
      fechaCalibracion: fechaCal,
      fechaVencimiento: fechaVenc,
      bloqueadoManual: false,
    });
    setShowModal(false);
    setNombre('');
    setMarcaModelo('');
    setNumeroSerie('');
    setCertificado('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Gestión de Equipos de Medición y Calibración (RN-05)
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Control metrológico estricto: los equipos vencidos o bloqueados no pueden seleccionarse
            en pruebas finales.
          </p>
        </div>

        {permisos.metrologia.crear && (
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar Instrumento</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Código</th>
              <th className="py-3 px-4">Instrumento / Marca</th>
              <th className="py-3 px-4">N° Serie / Certificado</th>
              <th className="py-3 px-4">Última Calibración</th>
              <th className="py-3 px-4">Vencimiento</th>
              <th className="py-3 px-4">Estado Metrológico</th>
              <th className="py-3 px-4 text-right">Control</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {equipos.map((eq) => {
              const st = getEstadoEquipo(eq);
              return (
                <tr key={eq.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono text-xs font-semibold text-slate-900">
                    {eq.codigo}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-medium text-slate-900">{eq.nombre}</div>
                    <div className="text-xs text-slate-500">
                      {eq.tipo} · {eq.marcaModelo}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">
                    <div className="text-slate-900">{eq.numeroSerie}</div>
                    <div className="text-slate-500">{eq.certificadoCalibracion}</div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums text-slate-700">
                    {eq.fechaCalibracion}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs tabular-nums">
                    <span className="text-slate-900 font-medium">{eq.fechaVencimiento}</span>
                    {st.estado === 'Próximo a vencer' && (
                      <div className="text-amber-700 font-sans text-[11px]">
                        Vence en {st.diasRestantes} días
                      </div>
                    )}
                    {st.estado === 'Vencido' && (
                      <div className="text-red-700 font-sans text-[11px]">
                        Vencido hace {Math.abs(st.diasRestantes)} días
                      </div>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <EstadoEquipoTag estado={st.estado} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    {permisos.metrologia.aprobar ? (
                      <button
                        type="button"
                        onClick={() => onToggleBloqueoEquipo(eq.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium border border-slate-300 rounded hover:bg-slate-100"
                      >
                        {eq.bloqueadoManual ? (
                          <>
                            <Unlock className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Habilitar</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5 text-red-700" />
                            <span>Bloquear</span>
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400">Solo lectura</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Registrar Equipo de Medición
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Código *</label>
                  <input
                    type="text"
                    required
                    value={codigo}
                    onChange={(e) => setCodigo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Tipo</label>
                  <input
                    type="text"
                    value={tipo}
                    onChange={(e) => setTipo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre del Equipo *
                </label>
                <input
                  type="text"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Pinza Amperimétrica True-RMS"
                  className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Marca / Modelo
                  </label>
                  <input
                    type="text"
                    value={marcaModelo}
                    onChange={(e) => setMarcaModelo(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Certificado ONAC
                  </label>
                  <input
                    type="text"
                    value={certificado}
                    onChange={(e) => setCertificado(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fecha Calibración
                  </label>
                  <input
                    type="date"
                    value={fechaCal}
                    onChange={(e) => setFechaCal(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Fecha Vencimiento
                  </label>
                  <input
                    type="date"
                    value={fechaVenc}
                    onChange={(e) => setFechaVenc(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md font-mono text-xs"
                  />
                </div>
              </div>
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
                  Guardar Instrumento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
