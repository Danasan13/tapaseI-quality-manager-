import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Download,
  Eye,
  KeyRound,
  Lock,
  LogOut,
  Menu,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import {
  EstadoProcesoPublicacion,
  ModuloQM,
  UsuarioQM,
} from '../../types/qm';
import { AlertaVencimiento } from '../../utils/qmEngine';

interface QMTopBarProps {
  moduloActivo: ModuloQM;
  autenticado: boolean;
  usuario: UsuarioQM;
  estadoProceso: EstadoProcesoPublicacion;
  ultimoGuardadoAt?: string;
  saveFeedbackMsg?: string | null;
  alertas: AlertaVencimiento[];
  isInstalled: boolean;
  onGoToPanel: () => void;
  onSelectModulo: (m: ModuloQM) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onOpenInstallModal: () => void;
  onOpenUninstallModal: () => void;
  onGuardarAvances: () => void;
  onOpenGuardadoFinal: () => void;
  onNuevaRevisionBorrador: () => void;
  onOpenPrintReport: () => void;
  onOpenMobileMenu: () => void;
}

const MODULO_TITULOS: Record<ModuloQM, string> = {
  panel: 'Panel principal',
  caracterizacion: 'Gestión y Mejoramiento de la Calidad / Ciclo SET (PR-CALA-001)',
  asesorias: 'Gestión de asesorías',
  diagnosticos: 'Diagnóstico de calidad',
  planificacion: 'Planificación de actividades',
  ejecucion: 'Ejecución de asesorías',
  seguimiento: 'Seguimiento de procesos y compromisos',
  hallazgos: 'Gestión de hallazgos',
  mejora: 'Planes de mejoramiento',
  documentacion: 'Documentación de calidad',
  normas: 'Normas y requisitos',
  informes: 'Informes e indicadores',
  usuarios: 'Usuarios y permisos',
};

export const QMTopBar: React.FC<QMTopBarProps> = ({
  moduloActivo,
  autenticado,
  usuario,
  estadoProceso,
  ultimoGuardadoAt,
  saveFeedbackMsg,
  alertas,
  isInstalled,
  onGoToPanel,
  onSelectModulo,
  onOpenLogin,
  onLogout,
  onOpenInstallModal,
  onOpenUninstallModal,
  onGuardarAvances,
  onOpenGuardadoFinal,
  onNuevaRevisionBorrador,
  onOpenPrintReport,
  onOpenMobileMenu,
}) => {
  const [showAlertsMenu, setShowAlertsMenu] = useState(false);

  const estadoColors =
    estadoProceso === 'Publicado'
      ? 'bg-emerald-50 text-[#0B3B28] border-emerald-300'
      : estadoProceso === 'Guardado'
      ? 'bg-sky-50 text-sky-900 border-sky-200'
      : 'bg-amber-50 text-amber-900 border-amber-300';

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
      {/* Row 1: Brand + Auth Status + Process Status + Alerts */}
      <div className="px-4 lg:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-md"
            aria-label="Abrir navegación"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#0B3B28] whitespace-nowrap">
                {TAPASEL_CORPORATE_INFO.platformName}
              </span>
              <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="font-semibold text-slate-700 truncate hidden sm:inline">
                {TAPASEL_CORPORATE_INFO.shortName} — {TAPASEL_CORPORATE_INFO.processName}
              </span>
            </div>
            <div className="text-[11px] text-slate-500 truncate">
              Módulo: <span className="font-semibold text-slate-800">{MODULO_TITULOS[moduloActivo]}</span>
              <span className="mx-1.5 text-slate-300">·</span>
              Rol líder: <span className="font-semibold text-slate-700">Asesor de Calidad (TAP-AL-002)</span>
            </div>
          </div>
        </div>

        {/* Right Status & Auth Controls */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {/* Process Status Indicator */}
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold border rounded-md ${estadoColors}`}
            title={ultimoGuardadoAt ? `Último guardado: ${ultimoGuardadoAt}` : undefined}
          >
            {estadoProceso === 'Publicado' ? (
              <Lock className="w-3.5 h-3.5 shrink-0" />
            ) : estadoProceso === 'Guardado' ? (
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Save className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>Estado: {estadoProceso}</span>
            {ultimoGuardadoAt && (
              <span className="hidden xl:inline font-mono text-[10px] opacity-80 tabular-nums">
                ({ultimoGuardadoAt})
              </span>
            )}
          </div>

          {/* Alerts Bell + Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAlertsMenu((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold border rounded-md whitespace-nowrap ${
                alertas.length > 0
                  ? 'text-amber-900 bg-amber-50 border-amber-200 hover:bg-amber-100'
                  : 'text-slate-600 bg-slate-50 border-slate-200 hover:bg-slate-100'
              }`}
              aria-expanded={showAlertsMenu}
            >
              <Bell className="w-3.5 h-3.5" />
              <span className="tabular-nums">{alertas.length} aviso(s)</span>
            </button>

            {showAlertsMenu && (
              <div className="absolute right-0 mt-1.5 w-80 bg-white border border-slate-200 rounded-lg shadow-lg z-40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="font-bold text-slate-900">Alertas y Notificaciones</span>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAlertsMenu(false);
                      onGoToPanel();
                    }}
                    className="text-[11px] font-semibold text-[#0B3B28] hover:underline"
                  >
                    Ver en Panel →
                  </button>
                </div>
                {alertas.length === 0 ? (
                  <p className="text-slate-500 py-2">No hay vencimientos pendientes en los próximos 7 días.</p>
                ) : (
                  <div className="divide-y divide-slate-100 max-h-60 overflow-y-auto">
                    {alertas.map((al) => (
                      <button
                        key={al.id}
                        type="button"
                        onClick={() => {
                          setShowAlertsMenu(false);
                          onSelectModulo(al.modulo);
                        }}
                        className="w-full text-left py-2 hover:bg-slate-50 px-1 rounded space-y-0.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-bold text-[#0B3B28]">{al.codigo}</span>
                          <span
                            className={`text-[10px] font-semibold ${
                              al.diasRestantes < 0 ? 'text-red-700' : 'text-amber-800'
                            }`}
                          >
                            {al.diasRestantes < 0 ? `Vencida (${Math.abs(al.diasRestantes)}d)` : `En ${al.diasRestantes}d`}
                          </span>
                        </div>
                        <div className="text-slate-700 line-clamp-1">{al.titulo}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Auth Indicator & Button */}
          {!autenticado ? (
            <button
              type="button"
              onClick={onOpenLogin}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md whitespace-nowrap"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Ingresar por Nombre y Clave</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-50 border border-emerald-200 rounded-md text-[11px] text-[#0B3B28]">
                <span className="font-bold truncate max-w-[140px]">
                  {usuario.nombre.replace(' (DEMOSTRACIÓN)', '')}
                </span>
                <span className="text-emerald-300">·</span>
                <span className="font-medium">{usuario.rol}</span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-md whitespace-nowrap"
                title="Cerrar sesión y volver a Modo de consulta previa"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Cerrar sesión</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Preview Mode Banner when not authenticated */}
      {!autenticado && (
        <div className="px-4 lg:px-6 py-2 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-950">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-amber-700 shrink-0" />
            <span>
              <span className="font-bold">Modo de consulta previa:</span> Puede explorar los Puntos 01
              a 06, tablero y ficha final. Para editar, guardar avances o administrar registros,
              inicie sesión con su nombre y clave.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenLogin}
            className="text-xs font-bold text-[#0B3B28] underline hover:no-underline shrink-0"
          >
            Ingresar por Nombre y Clave →
          </button>
        </div>
      )}

      {/* Row 2: Mandatory Primary Action Buttons Bar */}
      <div className="px-4 lg:px-6 py-2 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenInstallModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#0B3B28]" />
            <span>{isInstalled ? 'App Instalada' : 'Instalar App'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenUninstallModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-800 bg-white border border-red-200 hover:bg-red-50 rounded-md whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Desinstalar</span>
          </button>

          <button
            type="button"
            onClick={onGuardarAvances}
            disabled={!autenticado || estadoProceso === 'Publicado'}
            title={
              !autenticado
                ? 'Inicie sesión para guardar avances'
                : estadoProceso === 'Publicado'
                ? 'El proceso está en estado Publicado. Inicie una nueva revisión para editar.'
                : 'Guardar avances actuales en el navegador'
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Guardar Avances</span>
          </button>

          {estadoProceso === 'Publicado' ? (
            <button
              type="button"
              onClick={onNuevaRevisionBorrador}
              disabled={!autenticado}
              title={!autenticado ? 'Inicie sesión para abrir nueva revisión' : 'Crear nueva revisión en Borrador'}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-300 hover:bg-amber-100 rounded-md whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Nueva revisión (Borrador)</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenGuardadoFinal}
              disabled={!autenticado}
              title={
                !autenticado
                  ? 'Inicie sesión para ejecutar el Guardado Final del Proceso'
                  : 'Generar versión final consolidada y marcar como Publicado'
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Guardado Final del Proceso</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-3">
          {saveFeedbackMsg && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
              <span>{saveFeedbackMsg}</span>
            </span>
          )}

          <button
            type="button"
            onClick={onOpenPrintReport}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-900 rounded-md whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Exportar PDF</span>
          </button>
        </div>
      </div>
    </header>
  );
};
