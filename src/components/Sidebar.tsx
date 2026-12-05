import React from 'react';
import {
  AlertOctagon,
  BookCheck,
  ClipboardCheck,
  FileClock,
  FileSpreadsheet,
  Gauge,
  LayoutDashboard,
  Settings,
  Shield,
  X,
} from 'lucide-react';
import { Entorno, ModuloSistema, UsuarioSistema } from '../types/qms';
import { getPermisosRol } from '../utils/rulesEngine';

interface SidebarProps {
  moduloActivo: ModuloSistema;
  onSelectModulo: (m: ModuloSistema) => void;
  entorno: Entorno;
  onToggleEntorno: (e: Entorno) => void;
  usuarioActivo: UsuarioSistema;
  usuarios: UsuarioSistema[];
  onSwitchUsuario: (userId: string) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  moduloActivo,
  onSelectModulo,
  entorno,
  onToggleEntorno,
  usuarioActivo,
  usuarios,
  onSwitchUsuario,
  mobileOpen,
  onCloseMobile,
}) => {
  const permisos = getPermisosRol(usuarioActivo.rol);

  const navItems: {
    id: ModuloSistema;
    label: string;
    icon: React.ReactNode;
    visible: boolean;
  }[] = [
    {
      id: 'ficha_proceso',
      label: 'Ficha Final y Proceso',
      icon: <FileSpreadsheet className="w-4 h-4 shrink-0" />,
      visible: true,
    },
    {
      id: 'tablero',
      label: 'Tablero y Órdenes',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      visible: true,
    },
    {
      id: 'consola',
      label: 'Consola de Planta',
      icon: <ClipboardCheck className="w-4 h-4 shrink-0" />,
      visible: usuarioActivo.rol !== 'Auditor/Cliente',
    },
    {
      id: 'normativa',
      label: 'Normativa y Procesos',
      icon: <BookCheck className="w-4 h-4 shrink-0" />,
      visible: permisos.normas.leer || usuarioActivo.rol === 'Auditor/Cliente',
    },
    {
      id: 'metrologia',
      label: 'Metrología y Equipos',
      icon: <Gauge className="w-4 h-4 shrink-0" />,
      visible: permisos.metrologia.leer,
    },
    {
      id: 'no_conformidades',
      label: 'No Conformidades',
      icon: <AlertOctagon className="w-4 h-4 shrink-0" />,
      visible: permisos.noConformidades.leer,
    },
    {
      id: 'auditoria',
      label: 'Bitácora Auditoría',
      icon: <FileClock className="w-4 h-4 shrink-0" />,
      visible: permisos.auditoria.leer,
    },
    {
      id: 'configuracion',
      label: 'Configuración y UAT',
      icon: <Settings className="w-4 h-4 shrink-0" />,
      visible: true,
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full w-64 bg-slate-900 text-slate-100 border-r border-slate-800 select-none">
      {/* Brand Lockup */}
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
            TAPASEL S.A.S.
          </div>
          <div className="text-xs text-slate-400 truncate mt-0.5">
            SGC Tableros Eléctricos
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-md"
          aria-label="Cerrar menú"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Environment Selector */}
      <div className="px-4 py-3 border-b border-slate-800">
        <div className="text-[11px] font-medium text-slate-400 mb-1.5">
          Entorno Operativo
        </div>
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-950 rounded-md border border-slate-800">
          <button
            type="button"
            onClick={() => onToggleEntorno('MANIFESTACIÓN')}
            className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              entorno === 'MANIFESTACIÓN'
                ? 'bg-amber-600 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Demostración
          </button>
          <button
            type="button"
            onClick={() => onToggleEntorno('PRODUCCION')}
            className={`px-2 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap ${
              entorno === 'PRODUCCION'
                ? 'bg-emerald-700 text-white'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Producción
          </button>
        </div>
        <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
          <span>Activo:</span>
          <span
            className={`font-mono font-medium ${
              entorno === 'MANIFESTACIÓN' ? 'text-amber-400' : 'text-emerald-400'
            }`}
          >
            {entorno}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navegación principal">
        {navItems
          .filter((item) => item.visible)
          .map((item) => {
            const active = moduloActivo === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectModulo(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors text-left whitespace-nowrap ${
                  active
                    ? 'bg-blue-700 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
      </nav>

      {/* Active User & Role Switcher */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/60">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-300 mb-2">
          <Shield className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span className="truncate">Perfil / Rol Activo</span>
        </div>
        <label htmlFor="role-switcher" className="sr-only">
          Cambiar usuario y rol activo
        </label>
        <select
          id="role-switcher"
          value={usuarioActivo.id}
          onChange={(e) => onSwitchUsuario(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 text-slate-100 text-xs rounded-md px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600"
        >
          {usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.rol} — {u.nombre}
            </option>
          ))}
        </select>
        <div className="mt-2.5 text-[11px] text-slate-400 space-y-0.5">
          <div className="font-medium text-slate-200 truncate">{usuarioActivo.nombre}</div>
          <div className="truncate">{usuarioActivo.cargo}</div>
          <div className="font-mono text-[10px] text-slate-500">NIT 800229167-8</div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed 256px Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 h-screen sticky top-0 no-print">
        {sidebarContent}
      </aside>

      {/* Mobile/Tablet Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
