import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  Edit3,
  Plus,
  RotateCcw,
  Shield,
  UserCheck,
  X,
} from 'lucide-react';
import { RolQM, TAPASELQMState, UsuarioQM } from '../../types/qm';
import { getPermisosEfectivosQM, getPermisosQM } from '../../utils/qmEngine';

interface UsuariosPermisosViewProps {
  state: TAPASELQMState;
  onCreateUsuario: (data: Omit<UsuarioQM, 'id' | 'esDemostracion'>) => void;
  onUpdateUsuario: (id: string, updates: Partial<UsuarioQM>) => void;
  onSwitchUsuario: (userId: string) => void;
  onResetDemoData: () => void;
}

const ROLES: RolQM[] = [
  'Administrador del sistema',
  'Asesor de calidad',
  'Responsable de proceso',
  'Personal de producción',
  'Auditor o supervisor',
];

const MATRIZ_PERMISOS: {
  capacidad: string;
  key: keyof Omit<ReturnType<typeof getPermisosQM>, 'verModulo'>;
}[] = [
  { capacidad: 'Editar caracterización del proceso (PR-CALA-001)', key: 'editarCaracterizacion' },
  { capacidad: 'Registrar solicitudes de asesoría', key: 'crearAsesoria' },
  { capacidad: 'Editar asesorías y avanzar etapas', key: 'editarAsesoria' },
  { capacidad: 'Cerrar / completar asesoría (con validación)', key: 'cerrarAsesoria' },
  { capacidad: 'Gestionar diagnósticos de calidad', key: 'gestionarDiagnostico' },
  { capacidad: 'Planificar actividades y recursos', key: 'gestionarPlanificacion' },
  { capacidad: 'Registrar ejecución y evidencias', key: 'registrarEjecucion' },
  { capacidad: 'Actualizar seguimiento y compromisos', key: 'actualizarSeguimiento' },
  { capacidad: 'Registrar y gestionar hallazgos', key: 'gestionarHallazgos' },
  { capacidad: 'Administrar planes de mejoramiento (CAPA)', key: 'gestionarMejora' },
  { capacidad: 'Cargar y actualizar documentación', key: 'subirDocumentos' },
  { capacidad: 'Validar matriz de normas y requisitos', key: 'gestionarNormas' },
  { capacidad: 'Generar y exportar informes PDF / Excel', key: 'exportarInformes' },
  { capacidad: 'Administrar usuarios y asignar roles', key: 'administrarUsuarios' },
];

export const UsuariosPermisosView: React.FC<UsuariosPermisosViewProps> = ({
  state,
  onCreateUsuario,
  onUpdateUsuario,
  onSwitchUsuario,
  onResetDemoData,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const [nombre, setNombre] = useState('');
  const [cargo, setCargo] = useState('');
  const [area, setArea] = useState('');
  const [rol, setRol] = useState<RolQM>('Asesor de calidad');
  const [email, setEmail] = useState('');
  const [activo, setActivo] = useState(true);

  const abrirNuevo = () => {
    setEditingId(null);
    setNombre('');
    setCargo('');
    setArea('');
    setRol('Responsable de proceso');
    setEmail('');
    setActivo(true);
    setErrorMsg(null);
    setShowForm(true);
  };

  const abrirEditar = (u: UsuarioQM) => {
    setEditingId(u.id);
    setNombre(u.nombre);
    setCargo(u.cargo);
    setArea(u.area);
    setRol(u.rol);
    setEmail(u.email);
    setActivo(u.activo);
    setErrorMsg(null);
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !cargo.trim() || !area.trim() || !email.trim()) {
      setErrorMsg('Todos los campos del usuario son obligatorios.');
      return;
    }
    const payload = {
      nombre: nombre.trim(),
      cargo: cargo.trim(),
      area: area.trim(),
      rol,
      email: email.trim(),
      activo,
    };
    if (editingId) {
      onUpdateUsuario(editingId, payload);
    } else {
      onCreateUsuario(payload);
    }
    setShowForm(false);
    setErrorMsg(null);
  };

  return (
    <div className="space-y-6">
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Usuarios y Permisos (RBAC)</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Administración de usuarios, asignación de roles de responsabilidad y consulta de matriz de permisos del sistema. Usuarios iniciales corresponden a cuentas de DEMOSTRACIÓN.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {permisos.administrarUsuarios && (
              <button
                type="button"
                onClick={abrirNuevo}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
              >
                <Plus className="w-4 h-4" />
                <span>Nuevo usuario</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmReset((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 hover:bg-slate-200 rounded-md"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restablecer demo</span>
            </button>
          </div>
        </div>

        {confirmReset && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
            <span>
              ¿Confirma restablecer todos los registros a los datos iniciales de demostración?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 bg-white border border-amber-300 rounded font-semibold"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 bg-amber-800 text-white rounded font-semibold hover:bg-amber-900"
              >
                Sí, restablecer datos
              </button>
            </div>
          </div>
        )}
      </section>

      {showForm && (
        <section className="bg-white border border-slate-300 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? 'Editar usuario y rol' : 'Registrar usuario del sistema'}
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
                Nombre completo o identificador *
              </label>
              <input
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Correo institucional *
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Cargo *</label>
              <input
                type="text"
                value={cargo}
                onChange={(e) => setCargo(e.target.value)}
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rol asignado *
              </label>
              <select
                value={rol}
                onChange={(e) => setRol(e.target.value as RolQM)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center pt-5">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activo}
                  onChange={(e) => setActivo(e.target.checked)}
                  className="rounded border-slate-300 text-[#0B3B28]"
                />
                <span>Usuario activo en el sistema</span>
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
                {editingId ? 'Guardar cambios' : 'Crear usuario'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Users Table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">
            Directorio de Usuarios ({state.usuarios.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Usuario</th>
                <th className="py-2.5 px-4 font-semibold">Cargo y Área</th>
                <th className="py-2.5 px-4 font-semibold">Rol asignado</th>
                <th className="py-2.5 px-4 font-semibold">Estado</th>
                <th className="py-2.5 px-4 font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {state.usuarios.map((u) => {
                const isActiveSession = u.id === usuarioActivo.id;
                return (
                  <tr
                    key={u.id}
                    className={isActiveSession ? 'bg-emerald-50/60' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{u.nombre}</div>
                      <div className="font-mono text-[11px] text-slate-500">{u.email}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="text-slate-800">{u.cargo}</div>
                      <div className="text-[11px] text-slate-500">{u.area}</div>
                    </td>
                    <td className="py-3 px-4">
                      {permisos.administrarUsuarios ? (
                        <select
                          aria-label={`Rol de ${u.nombre}`}
                          value={u.rol}
                          onChange={(e) =>
                            onUpdateUsuario(u.id, { rol: e.target.value as RolQM })
                          }
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded bg-white"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-semibold text-[#0B3B28]">{u.rol}</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-xs font-semibold ${
                          u.activo ? 'text-emerald-700' : 'text-slate-400'
                        }`}
                      >
                        {u.activo ? 'Activo' : 'Inactivo'}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                      {u.activo && !isActiveSession && (
                        <button
                          type="button"
                          onClick={() => onSwitchUsuario(u.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded hover:bg-emerald-100"
                        >
                          <UserCheck className="w-3 h-3" />
                          <span>Usar perfil</span>
                        </button>
                      )}
                      {isActiveSession && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-emerald-900">
                          <Check className="w-3 h-3" />
                          <span>Sesión actual</span>
                        </span>
                      )}
                      {permisos.administrarUsuarios && (
                        <button
                          type="button"
                          onClick={() => abrirEditar(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* RBAC Permissions Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0B3B28]" />
          <h2 className="text-sm font-bold text-slate-900">
            Matriz de Permisos por Rol (5 Roles Configurados)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Permiso / Responsabilidad</th>
                {ROLES.map((r) => (
                  <th key={r} className="py-2.5 px-3 font-semibold text-center">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {MATRIZ_PERMISOS.map((fila) => (
                <tr key={fila.key} className="hover:bg-slate-50">
                  <td className="py-2 px-4 font-medium text-slate-800">{fila.capacidad}</td>
                  {ROLES.map((r) => {
                    const allowed = getPermisosQM(r)[fila.key];
                    return (
                      <td key={r} className="py-2 px-3 text-center">
                        {allowed ? (
                          <span className="font-semibold text-emerald-700">Sí</span>
                        ) : (
                          <span className="text-slate-300">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
