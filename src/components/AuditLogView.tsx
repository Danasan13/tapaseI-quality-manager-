import React, { useState } from 'react';
import { Download, Search } from 'lucide-react';
import { QMSState, UsuarioSistema } from '../types/qms';
import { exportarCSV, getPermisosRol } from '../utils/rulesEngine';

interface AuditLogViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
}

export const AuditLogView: React.FC<AuditLogViewProps> = ({ state, usuario }) => {
  const [search, setSearch] = useState('');
  const permisos = getPermisosRol(usuario.rol);
  const esAuditor = usuario.rol === 'Auditor/Cliente';

  const registros = state.bitacora.filter((b) => {
    if (b.entorno !== state.entornoActivo) return false;
    // RN-08: Auditor/Cliente only views audit logs for their explicitly authorized orders
    if (esAuditor) {
      if (!b.ordenId || !usuario.ordenesAutorizadasIds?.includes(b.ordenId)) {
        return false;
      }
    }
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      b.accion.toLowerCase().includes(q) ||
      b.usuario.toLowerCase().includes(q) ||
      b.entidadTipo.toLowerCase().includes(q) ||
      b.detalleDespues.toLowerCase().includes(q)
    );
  });

  const handleExport = () => {
    exportarCSV(
      `Bitacora_Auditoria_${state.entornoActivo}.csv`,
      ['Timestamp', 'Entorno', 'Usuario', 'Rol', 'Entidad', 'Accion', 'Antes', 'Despues'],
      registros.map((r) => [
        r.timestamp,
        r.entorno,
        r.usuario,
        r.rol,
        `${r.entidadTipo}:${r.entidadId}`,
        r.accion,
        r.detalleAntes,
        r.detalleDespues,
      ])
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Bitácora de Auditoría Inmutable
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Registro cronológico de eventos, aprobaciones, cambios de plano y excepciones de
            liberación.
          </p>
        </div>

        {permisos.auditoria.exportar && (
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            <span>Exportar Bitácora CSV</span>
          </button>
        )}
      </div>

      <div className="bg-white border border-slate-200 rounded-lg">
        <div className="p-4 border-b border-slate-200">
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filtrar por acción, usuario o detalle..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-md"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Usuario / Rol</th>
                <th className="py-3 px-4">Acción / Entidad</th>
                <th className="py-3 px-4">Estado Anterior</th>
                <th className="py-3 px-4">Estado Posterior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {registros.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-4 text-center text-slate-500 text-sm">
                    Sin registros visibles para los filtros actuales.
                  </td>
                </tr>
              ) : (
                registros.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {r.timestamp}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-900">{r.usuario}</div>
                      <div className="text-slate-500">{r.rol}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-mono font-semibold text-blue-700">{r.accion}</div>
                      <div className="font-mono text-slate-500">
                        {r.entidadTipo} · {r.entidadId}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-slate-600 max-w-xs">{r.detalleAntes}</td>
                    <td className="py-3 px-4 text-slate-900 max-w-xs font-medium">
                      {r.detalleDespues}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
