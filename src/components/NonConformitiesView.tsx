import React from 'react';
import { ArrowRight } from 'lucide-react';
import { DisposicionNC, EstadoNC, NoConformidad, QMSState, UsuarioSistema } from '../types/qms';
import { getPermisosRol } from '../utils/rulesEngine';
import { EstadoNCTag } from './StatusText';

interface NonConformitiesViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  onSelectTablero: (tableroId: string) => void;
  onUpdateNC: (
    ncId: string,
    updates: Partial<Pick<NoConformidad, 'estado' | 'disposicion' | 'accionCorrectivaCAPA'>>
  ) => void;
}

export const NonConformitiesView: React.FC<NonConformitiesViewProps> = ({
  state,
  usuario,
  onSelectTablero,
  onUpdateNC,
}) => {
  const permisos = getPermisosRol(usuario.rol);
  const esAuditor = usuario.rol === 'Auditor/Cliente';

  const ncs = state.noConformidades.filter((nc) => {
    if (nc.entorno !== state.entornoActivo) return false;
    if (esAuditor) {
      const tablero = state.tableros.find((t) => t.id === nc.tableroId);
      const enLista = tablero && usuario.ordenesAutorizadasIds?.includes(tablero.ordenId);
      return Boolean(enLista && nc.estado === 'Cerrada');
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Gestión de No Conformidades (NC) y Acciones Correctivas (CAPA)
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Seguimiento de hallazgos, contención inmediata, disposición, retrabajo y verificación de
          eficacia.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Código NC</th>
              <th className="py-3 px-4">Tablero / OF</th>
              <th className="py-3 px-4">Hallazgo y Contención</th>
              <th className="py-3 px-4">Disposición</th>
              <th className="py-3 px-4">Estado</th>
              <th className="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {ncs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 px-4 text-center text-slate-500">
                  No existen No Conformidades registradas en el entorno {state.entornoActivo}.
                </td>
              </tr>
            ) : (
              ncs.map((nc) => {
                const tablero = state.tableros.find((t) => t.id === nc.tableroId);
                return (
                  <tr key={nc.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-mono text-xs font-bold text-slate-900">{nc.codigoNC}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{nc.severidad}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <div className="font-mono text-xs font-semibold text-slate-900">
                        {tablero?.numeroOF}
                      </div>
                      <div className="text-xs text-slate-600">{tablero?.nombreTablero}</div>
                    </td>
                    <td className="py-3.5 px-4 align-top max-w-md">
                      <div className="text-slate-900">{nc.descripcionHallazgo}</div>
                      <div className="text-xs text-slate-500 mt-1">
                        Contención: {nc.contencionInmediata}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 align-top text-xs text-slate-700">
                      {nc.disposicion}
                    </td>
                    <td className="py-3.5 px-4 align-top">
                      <EstadoNCTag estado={nc.estado} />
                    </td>
                    <td className="py-3.5 px-4 align-top text-right space-x-2">
                      {!esAuditor && nc.estado !== 'Cerrada' && (
                        <>
                          {permisos.noConformidades.editar && nc.estado === 'Abierta' && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateNC(nc.id, {
                                  estado: 'En retrabajo' as EstadoNC,
                                  disposicion: 'Retrabajo' as DisposicionNC,
                                })
                              }
                              className="px-2.5 py-1 text-xs font-medium bg-slate-800 text-white rounded hover:bg-slate-900"
                            >
                              Retrabajar
                            </button>
                          )}
                          {permisos.noConformidades.aprobar && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateNC(nc.id, {
                                  estado: 'Cerrada',
                                  accionCorrectivaCAPA:
                                    nc.accionCorrectivaCAPA ||
                                    'Reinspección satisfactoria y cierre CAPA.',
                                })
                              }
                              className="px-2.5 py-1 text-xs font-medium bg-emerald-700 text-white rounded hover:bg-emerald-800"
                            >
                              Cerrar NC
                            </button>
                          )}
                        </>
                      )}
                      {tablero && (
                        <button
                          type="button"
                          onClick={() => onSelectTablero(tablero.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-blue-700 hover:underline"
                        >
                          <span>Ver Tablero</span>
                          <ArrowRight className="w-3 h-3" />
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
    </div>
  );
};
