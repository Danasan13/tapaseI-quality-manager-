import React from 'react';
import {
  AlertOctagon,
  BarChart3,
  BookCheck,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  Eye,
  FileCheck2,
  FileText,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Scale,
  ShieldCheck,
  Stethoscope,
  Target,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import { ModuloQM, SeccionCaracterizacion, UsuarioQM } from '../../types/qm';
import { getPermisosQM } from '../../utils/qmEngine';

interface QMSidebarProps {
  moduloActivo: ModuloQM;
  seccionCaracterizacion: SeccionCaracterizacion;
  onSelectModulo: (m: ModuloQM) => void;
  onSelectPuntoProceso: (sec: SeccionCaracterizacion) => void;
  autenticado: boolean;
  usuarioActivo: UsuarioQM;
  usuarios: UsuarioQM[];
  onSwitchUsuario: (userId: string) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  alertasCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const PUNTOS_PROCESO: {
  id: SeccionCaracterizacion;
  numero: string;
  label: string;
  icon: React.ReactNode;
}[] = [
  {
    id: 'identificacion',
    numero: '01',
    label: 'Proceso / Identificación',
    icon: <FileText className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'objetivo',
    numero: '02',
    label: 'Objetivo e importancia',
    icon: <Target className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'actividades',
    numero: '03',
    label: 'Pasos y actividades',
    icon: <ListChecks className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'normas_tecnicas',
    numero: '04',
    label: 'Normas técnicas',
    icon: <BookCheck className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'normas_legales',
    numero: '05',
    label: 'Normas legales',
    icon: <Scale className="w-4 h-4 shrink-0" />,
  },
  {
    id: 'ficha_final',
    numero: '06',
    label: 'Ficha final',
    icon: <FileCheck2 className="w-4 h-4 shrink-0" />,
  },
];

export const QMSidebar: React.FC<QMSidebarProps> = ({
  moduloActivo,
  seccionCaracterizacion,
  onSelectModulo,
  onSelectPuntoProceso,
  autenticado,
  usuarioActivo,
  usuarios,
  onSwitchUsuario,
  onOpenLogin,
  onLogout,
  alertasCount,
  mobileOpen,
  onCloseMobile,
}) => {
  const permisos = getPermisosQM(usuarioActivo.rol);

  const navItems: {
    id: ModuloQM;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    {
      id: 'panel',
      label: 'Panel de administración',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
      badge: alertasCount > 0 ? alertasCount : undefined,
    },
    {
      id: 'asesorias',
      label: 'Gestión de asesorías',
      icon: <ClipboardList className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'diagnosticos',
      label: 'Diagnóstico de calidad',
      icon: <Stethoscope className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'planificacion',
      label: 'Planificación',
      icon: <CalendarClock className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'ejecucion',
      label: 'Ejecución de asesorías',
      icon: <CheckSquare className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'seguimiento',
      label: 'Seguimiento de procesos',
      icon: <TrendingUp className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'hallazgos',
      label: 'Gestión de hallazgos',
      icon: <AlertOctagon className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'mejora',
      label: 'Planes de mejoramiento',
      icon: <ShieldCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'documentacion',
      label: 'Documentación',
      icon: <FolderOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'normas',
      label: 'Normas y requisitos',
      icon: <BookCheck className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'informes',
      label: 'Informes e indicadores',
      icon: <BarChart3 className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'usuarios',
      label: 'Usuarios y permisos',
      icon: <Users className="w-4 h-4 shrink-0" />,
    },
  ];

  const visibleItems = autenticado
    ? navItems.filter((item) => permisos.verModulo[item.id])
    : navItems;

  const content = (
    <div className="flex flex-col h-full w-68 bg-[#0B3B28] text-white border-r border-[#07291b] select-none">
      {/* Brand Lockup */}
      <div className="px-4 py-3.5 border-b border-emerald-900/80 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-sm font-bold tracking-tight text-white truncate">
            {TAPASEL_CORPORATE_INFO.platformName}
          </div>
          <div className="text-[11px] text-emerald-200/90 truncate mt-0.5">
            {TAPASEL_CORPORATE_INFO.shortName} · Ciclo SET
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 text-emerald-200 hover:text-white rounded-md"
          aria-label="Cerrar menú lateral"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Corporate Code Bar */}
      <div className="px-4 py-2 bg-[#07291b] border-b border-emerald-900/70 text-[10px] text-emerald-100/90 flex items-center justify-between">
        <span className="font-semibold tracking-wide">PROCESO {TAPASEL_CORPORATE_INFO.processCode}</span>
        <span className="font-mono text-emerald-300">NIT {TAPASEL_CORPORATE_INFO.nit}</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-3 space-y-4 overflow-y-auto" aria-label="Módulos del sistema">
        {/* 6 Mandatory Process Modules */}
        <div>
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">
            Ciclo SET · Puntos 01 a 06
          </div>
          <div className="space-y-0.5">
            {PUNTOS_PROCESO.map((pt) => {
              const active =
                moduloActivo === 'caracterizacion' && seccionCaracterizacion === pt.id;
              return (
                <button
                  key={pt.id}
                  type="button"
                  onClick={() => {
                    onSelectPuntoProceso(pt.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium rounded-md transition-colors text-left ${
                    active
                      ? 'bg-white text-[#0B3B28] font-semibold'
                      : 'text-emerald-50/95 hover:bg-emerald-900/60 hover:text-white'
                  }`}
                >
                  <span
                    className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded shrink-0 ${
                      active ? 'bg-emerald-100 text-[#0B3B28]' : 'bg-[#07291b] text-emerald-300'
                    }`}
                  >
                    {pt.numero}
                  </span>
                  <span className="truncate">{pt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Operational SGC & Tracking Modules */}
        <div>
          <div className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300/90">
            Seguimiento y Administración SGC
          </div>
          <div className="space-y-0.5">
            {visibleItems.map((item) => {
              const active = moduloActivo === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectModulo(item.id);
                    onCloseMobile();
                  }}
                  className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-[12.5px] font-medium rounded-md transition-colors text-left whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0B3B28] font-semibold'
                      : 'text-emerald-50/90 hover:bg-emerald-900/60 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge !== undefined && (
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.5 rounded tabular-nums ${
                        active
                          ? 'bg-amber-100 text-amber-900 font-bold'
                          : 'bg-amber-500 text-slate-950 font-bold'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Auth / Active Session Footer */}
      <div className="p-3.5 border-t border-emerald-900/80 bg-[#07291b] space-y-2.5">
        {!autenticado ? (
          <>
            <div className="flex items-center gap-2 text-[11px] font-semibold text-amber-300">
              <Eye className="w-3.5 h-3.5 shrink-0" />
              <span>Modo de consulta previa</span>
            </div>
            <p className="text-[11px] text-emerald-100/80 leading-snug">
              Solo lectura activa. Ingrese con nombre y clave para administrar y guardar cambios.
            </p>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenLogin();
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B3B28] bg-white hover:bg-emerald-50 rounded-md"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ingresar por Nombre y Clave</span>
            </button>
          </>
        ) : (
          <>
            <div className="text-[11px] text-emerald-100/90 space-y-0.5">
              <div className="font-semibold text-white truncate">
                {usuarioActivo.nombre.replace(' (DEMOSTRACIÓN)', '')}
              </div>
              <div className="truncate text-emerald-300 font-medium">{usuarioActivo.rol}</div>
              <div className="truncate text-emerald-200/75 text-[10px]">{usuarioActivo.cargo}</div>
            </div>

            {usuarioActivo.rol === 'Administrador del sistema' && (
              <div>
                <label htmlFor="qm-role-select" className="block text-[10px] text-emerald-200 mb-1">
                  Cambiar perfil (Admin)
                </label>
                <select
                  id="qm-role-select"
                  value={usuarioActivo.id}
                  onChange={(e) => onSwitchUsuario(e.target.value)}
                  className="w-full bg-[#0B3B28] border border-emerald-700 text-white text-[11px] rounded-md px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                >
                  {usuarios
                    .filter((u) => u.activo)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.rol} — {u.nombre.replace(' (DEMOSTRACIÓN)', '')}
                      </option>
                    ))}
                </select>
              </div>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-100 bg-[#0B3B28] hover:bg-emerald-900 border border-emerald-700 rounded-md"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar sesión</span>
            </button>
          </>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-68 shrink-0 h-screen sticky top-0 no-print">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
