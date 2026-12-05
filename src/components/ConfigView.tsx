import React, { useState } from 'react';
import { ArrowRight, RotateCcw, Shield, Users } from 'lucide-react';
import { Entorno, ModuloSistema, QMSState, RolUsuario, UsuarioSistema } from '../types/qms';
import { getPermisosRol } from '../utils/rulesEngine';

interface ConfigViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  onSwitchUsuario: (userId: string) => void;
  onToggleEntorno: (e: Entorno) => void;
  onAddPais: (codigo: string, nombre: string, region: string) => void;
  onResetDemo: () => void;
  onNavigateUAT: (modulo: ModuloSistema, tableroId?: string, switchRole?: RolUsuario) => void;
}

const UAT_SCENARIOS: {
  id: string;
  escenario: string;
  precondicion: string;
  resultadoEsperado: string;
  modulo: ModuloSistema;
  tableroId?: string;
  rolSugerido?: RolUsuario;
}[] = [
  {
    id: 'UAT-01',
    escenario: 'País faltante en orden',
    precondicion: 'Orden OF-2026-015 creada sin país de destino.',
    resultadoEsperado:
      'Normativa muestra «Pendiente de validación»; el sistema impide aprobar el plan y liberar.',
    modulo: 'tablero',
    tableroId: 'tab-015',
    rolSugerido: 'Resp. Calidad',
  },
  {
    id: 'UAT-02',
    escenario: 'Registro de norma sin fuente',
    precondicion: 'Admin o Calidad intenta aprobar norma sin fuente/edición.',
    resultadoEsperado:
      'Rechazo con mensaje de validación RN-02; solo permite guardar como Borrador.',
    modulo: 'normativa',
    rolSugerido: 'Resp. Calidad',
  },
  {
    id: 'UAT-03',
    escenario: 'Bloqueo de liberación por NC abierta',
    precondicion: 'Tablero OF-2026-016 con 100% checklist ITP pero 1 NC Abierta (NC-2026-003).',
    resultadoEsperado:
      'Botón Liberar Tablero bloqueado mostrando la NC pendiente como impedimento.',
    modulo: 'tablero',
    tableroId: 'tab-016',
    rolSugerido: 'Resp. Calidad',
  },
  {
    id: 'UAT-04',
    escenario: 'Liberación por excepción auditada',
    precondicion: 'Resp. Calidad solicita excepción en OF-2026-016 con justificación ≥ 20 chars.',
    resultadoEsperado:
      'Pasa a Liberado (Con Excepción), huella inmutable en bitácora y advertencia en Dossier PDF.',
    modulo: 'tablero',
    tableroId: 'tab-016',
    rolSugerido: 'Resp. Calidad',
  },
  {
    id: 'UAT-05',
    escenario: 'Instrumento de medición vencido',
    precondicion: 'Inspector intenta registrar prueba final con Hipot MET-HIP-004 vencido.',
    resultadoEsperado:
      'Instrumento aparece bloqueado/inhabilitado; exige seleccionar equipo vigente (MET-HIP-005).',
    modulo: 'consola',
    tableroId: 'tab-014',
    rolSugerido: 'Inspector',
  },
  {
    id: 'UAT-06',
    escenario: 'Inmutabilidad de inspección aprobada',
    precondicion: 'Inspección en proceso ya aprobada en OF-2026-014.',
    resultadoEsperado:
      'No permite sobrescribir ni borrar; solo permite abrir una nueva reinspección vinculada.',
    modulo: 'tablero',
    tableroId: 'tab-014',
    rolSugerido: 'Inspector',
  },
  {
    id: 'UAT-07',
    escenario: 'Control de revisiones de planos',
    precondicion: 'Ingeniería emite Rev. B de plano eléctrico reemplazando Rev. A en OF-2026-014.',
    resultadoEsperado:
      'Rev. A pasa a Obsoleta automáticamente; ficha del tablero alerta sobre el cambio.',
    modulo: 'tablero',
    tableroId: 'tab-014',
    rolSugerido: 'Ingeniería',
  },
  {
    id: 'UAT-08',
    escenario: 'Restricción de acceso Cliente/Auditor',
    precondicion: 'Sesión con rol Auditor/Cliente.',
    resultadoEsperado:
      'Solo visualiza órdenes autorizadas (014 y 017); costos, proveedores y bitácora ajena ocultos.',
    modulo: 'tablero',
    rolSugerido: 'Auditor/Cliente',
  },
  {
    id: 'UAT-09',
    escenario: 'Exportación controlada PDF y CSV',
    precondicion: 'Tablero liberado (OF-2026-017) en entorno MANIFESTACIÓN.',
    resultadoEsperado:
      'Exporta CSV UTF-8 limpio y genera Dossier imprimible indicando datos de demostración.',
    modulo: 'tablero',
    tableroId: 'tab-017',
    rolSugerido: 'Resp. Calidad',
  },
];

export const ConfigView: React.FC<ConfigViewProps> = ({
  state,
  usuario,
  onSwitchUsuario,
  onToggleEntorno,
  onAddPais,
  onResetDemo,
  onNavigateUAT,
}) => {
  const [paisCod, setPaisCod] = useState('');
  const [paisNom, setPaisNom] = useState('');
  const [paisReg, setPaisReg] = useState('');
  const permisos = getPermisosRol(usuario.rol);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Configuración, Matriz de Roles y Plan UAT
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Control de entorno (MANIFESTACIÓN vs Producción), catálogos maestros y validación UAT.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetDemo}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer Datos Iniciales</span>
        </button>
      </div>

      {/* Quick Session & Environment Switcher */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Users className="w-4 h-4 text-blue-700" />
            <span>Selector Rápido de Rol (Mínimo Privilegio)</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {state.usuarios.map((u) => {
              const active = u.id === usuario.id;
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => onSwitchUsuario(u.id)}
                  className={`p-3 text-left rounded-md border text-xs transition-colors ${
                    active
                      ? 'border-blue-700 bg-blue-50 text-blue-950'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="font-semibold">{u.rol}</div>
                  <div className="text-slate-500 mt-0.5 truncate">{u.nombre}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Shield className="w-4 h-4 text-blue-700" />
            <span>Entorno Operativo y Países / Mercados</span>
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onToggleEntorno('MANIFESTACIÓN')}
              className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-md border ${
                state.entornoActivo === 'MANIFESTACIÓN'
                  ? 'bg-amber-600 text-white border-amber-600'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Entorno Demostración (MANIFESTACIÓN)
            </button>
            <button
              type="button"
              onClick={() => onToggleEntorno('PRODUCCION')}
              className={`flex-1 py-2.5 px-3 text-xs font-semibold rounded-md border ${
                state.entornoActivo === 'PRODUCCION'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-300'
              }`}
            >
              Entorno Producción
            </button>
          </div>

          <div className="pt-2 border-t border-slate-200 space-y-2">
            <div className="text-xs font-semibold text-slate-700">
              Países Registrados ({state.paises.length})
            </div>
            <div className="text-xs text-slate-600 flex flex-wrap gap-x-4 gap-y-1">
              {state.paises.map((p) => (
                <span key={p.id}>
                  <span className="font-mono font-semibold text-slate-900">{p.codigo}</span> ·{' '}
                  {p.nombre}
                </span>
              ))}
            </div>

            {permisos.configuracion.crear && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!paisCod.trim() || !paisNom.trim()) return;
                  onAddPais(paisCod.trim().toUpperCase(), paisNom.trim(), paisReg.trim() || 'América');
                  setPaisCod('');
                  setPaisNom('');
                  setPaisReg('');
                }}
                className="flex flex-wrap gap-2 pt-2"
              >
                <input
                  type="text"
                  maxLength={3}
                  placeholder="ISO (EC)"
                  value={paisCod}
                  onChange={(e) => setPaisCod(e.target.value)}
                  className="w-20 px-2.5 py-1.5 text-xs border border-slate-300 rounded font-mono"
                />
                <input
                  type="text"
                  placeholder="Nombre país"
                  value={paisNom}
                  onChange={(e) => setPaisNom(e.target.value)}
                  className="flex-1 min-w-[120px] px-2.5 py-1.5 text-xs border border-slate-300 rounded"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium bg-blue-700 text-white rounded hover:bg-blue-800"
                >
                  Agregar País
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* Interactive UAT Plan Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Plan de Pruebas de Aceptación (UAT-01 a UAT-09)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Haga clic en "Probar Escenario" para cambiar al rol sugerido y navegar directamente al
            caso configurado en el entorno de demostración.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-600">
                <th className="py-3 px-4">ID</th>
                <th className="py-3 px-4">Escenario</th>
                <th className="py-3 px-4">Precondición</th>
                <th className="py-3 px-4">Resultado Esperado</th>
                <th className="py-3 px-4 text-right">Acceso Directo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {UAT_SCENARIOS.map((uat) => (
                <tr key={uat.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 font-mono font-bold text-slate-900">{uat.id}</td>
                  <td className="py-3 px-4 font-medium text-slate-900">{uat.escenario}</td>
                  <td className="py-3 px-4 text-slate-600">{uat.precondicion}</td>
                  <td className="py-3 px-4 text-slate-700">{uat.resultadoEsperado}</td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => onNavigateUAT(uat.modulo, uat.tableroId, uat.rolSugerido)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 font-medium text-blue-700 hover:bg-blue-50 border border-slate-200 rounded whitespace-nowrap"
                    >
                      <span>Probar ({uat.rolSugerido})</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
