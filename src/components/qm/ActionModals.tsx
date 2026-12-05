import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Lock,
  Printer,
  Share2,
  ShieldCheck,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { InstallResultStatus } from '../../hooks/usePWAInstall';
import { TAPASELQMState } from '../../types/qm';
import { esEstadoFinal } from '../../utils/qmEngine';

interface InstallAppModalProps {
  isInstalled: boolean;
  isIOS: boolean;
  canPromptNativeInstall: boolean;
  lastInstallStatus: InstallResultStatus | null;
  onTriggerNativeInstall: () => Promise<void>;
  onClose: () => void;
}

export const InstallAppModal: React.FC<InstallAppModalProps> = ({
  isInstalled,
  isIOS,
  canPromptNativeInstall,
  lastInstallStatus,
  onTriggerNativeInstall,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="bg-[#0B3B28] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Smartphone className="w-5 h-5 text-emerald-200" />
            <h2 id="install-modal-title" className="text-sm font-bold">
              Instalar App — TAPASEL Quality Manager (PWA)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-emerald-100 hover:text-white rounded"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-slate-700">
          {isInstalled || lastInstallStatus === 'already_installed' || lastInstallStatus === 'accepted' ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3.5 flex items-start gap-2.5 text-emerald-950">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">Aplicación ya instalada o en modo independiente</div>
                <p className="mt-1 leading-relaxed">
                  TAPASEL Quality Manager ya se encuentra instalada en este dispositivo o
                  ejecutándose en ventana independiente (PWA). Puede usar el botón{' '}
                  <span className="font-semibold">Desinstalar</span> si desea limpiar los datos
                  locales y la caché sin conexión.
                </p>
              </div>
            </div>
          ) : (
            <>
              <p className="leading-relaxed">
                Instale <span className="font-semibold text-slate-900">TAPASEL Quality Manager</span>{' '}
                en su computador o dispositivo móvil para acceder directamente desde el escritorio,
                pantalla completa y soporte sin conexión para el proceso{' '}
                <span className="font-mono font-semibold text-[#0B3B28]">PR-CALA-001</span>.
              </p>

              {canPromptNativeInstall && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3 flex items-center justify-between gap-3">
                  <span className="font-semibold text-emerald-950">
                    Instalación directa disponible en este navegador.
                  </span>
                  <button
                    type="button"
                    onClick={onTriggerNativeInstall}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Instalar ahora</span>
                  </button>
                </div>
              )}

              <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50 space-y-2.5">
                <div className="font-bold text-slate-900">
                  {isIOS
                    ? 'Guía rápida de instalación en iOS / Safari'
                    : 'Guía rápida de instalación manual'}
                </div>
                {isIOS ? (
                  <ol className="list-decimal pl-4 space-y-1.5">
                    <li>
                      Toque el ícono <Share2 className="w-3.5 h-3.5 inline text-[#0B3B28]" />{' '}
                      <span className="font-semibold">Compartir</span> en la barra inferior de Safari.
                    </li>
                    <li>
                      Deslice hacia abajo y seleccione{' '}
                      <span className="font-semibold">&ldquo;Añadir a pantalla de inicio&rdquo;</span>.
                    </li>
                    <li>
                      Confirme con <span className="font-semibold">Añadir</span> para crear el acceso
                      directo de TAPASEL QM.
                    </li>
                  </ol>
                ) : (
                  <ol className="list-decimal pl-4 space-y-1.5">
                    <li>
                      En Chrome o Edge, haga clic en el ícono de{' '}
                      <span className="font-semibold">Instalar aplicación</span> ubicado en la parte
                      derecha de la barra de direcciones (o menú{' '}
                      <span className="font-mono">⋮ → Instalar TAPASEL Quality Manager</span>).
                    </li>
                    <li>
                      Si está visualizando la app dentro de un visor embebido (iframe), ábrala en
                      una pestaña independiente para habilitar el instalador nativo del navegador.
                    </li>
                  </ol>
                )}
              </div>
            </>
          )}

          <div className="flex justify-end pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
            >
              Entendido
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface UninstallModalProps {
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

export const UninstallModal: React.FC<UninstallModalProps> = ({ onConfirm, onClose }) => {
  const [processing, setProcessing] = useState(false);

  const handleConfirm = async () => {
    setProcessing(true);
    await onConfirm();
    setProcessing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="uninstall-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="bg-red-800 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-100" />
            <h2 id="uninstall-modal-title" className="text-sm font-bold">
              Desinstalar y Limpiar Datos Locales
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-red-100 hover:text-white rounded"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs text-slate-700">
          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 flex items-start gap-2.5 text-amber-950">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              Esta acción eliminará los avances guardados en <span className="font-mono">localStorage</span>,
              limpiará la caché offline y los Service Workers locales de la aplicación, y
              restablecerá los datos iniciales de demostración en{' '}
              <span className="font-semibold">Modo de consulta previa</span>.
            </div>
          </div>

          <p className="text-slate-600">
            Nota: Si instaló la aplicación como ícono de escritorio o móvil, también puede remover el
            acceso directo desde el menú de la ventana instalada (Configuración → Desinstalar).
          </p>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              disabled={processing}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={processing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-red-700 hover:bg-red-800 rounded-md disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{processing ? 'Limpiando...' : 'Confirmar desinstalación y limpieza'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface FinalPublishModalProps {
  state: TAPASELQMState;
  onConfirmPublish: (resumen: string) => void;
  onOpenPrintModal: () => void;
  onClose: () => void;
}

export const FinalPublishModal: React.FC<FinalPublishModalProps> = ({
  state,
  onConfirmPublish,
  onOpenPrintModal,
  onClose,
}) => {
  const c = state.caracterizacion;
  const [resumen, setResumen] = useState(
    `Consolidación oficial de Puntos 01 a 06 del proceso ${c.codigoProceso} (${c.nombreProceso}) con ${c.actividades.length} actividades, ${c.normasTecnicas.length} normas técnicas y ${c.normasLegales.length} normas legales.`
  );
  const [publishedNow, setPublishedNow] = useState(false);

  const actCompletadas = c.actividades.filter((a) => a.estado === 'Completada').length;
  const asesCerradas = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
  const normasPend =
    c.normasTecnicas.filter((n) => n.estadoVigencia === 'Pendiente de validación').length +
    c.normasLegales.filter((n) => n.estadoVigencia === 'Pendiente de validación').length;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmPublish(resumen.trim() || 'Publicación final consolidada.');
    setPublishedNow(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="final-publish-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-xl w-full overflow-hidden">
        <div className="bg-[#0B3B28] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
            <div>
              <h2 id="final-publish-title" className="text-sm font-bold">
                Guardado Final del Proceso ({c.codigoProceso})
              </h2>
              <p className="text-[11px] text-emerald-100/90">
                Generar versión oficial consolidada y marcar estado como Publicado
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-emerald-100 hover:text-white rounded"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          {publishedNow ? (
            <div className="space-y-4">
              <div className="bg-emerald-50 border border-emerald-300 rounded-md p-4 flex items-start gap-2.5 text-emerald-950">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="font-bold text-sm">
                    Versión Final Publicada (v{state.caracterizacion.version})
                  </div>
                  <p>
                    El proceso quedó marcado como <span className="font-bold">Publicado</span> y
                    bloqueado contra ediciones accidentales en{' '}
                    <span className="font-mono">{state.ultimoGuardadoAt}</span>. Puede consultar o
                    exportar la Ficha Final en PDF en cualquier momento, o iniciar una nueva
                    revisión (Borrador) desde la Ficha Final.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenPrintModal();
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Exportar Ficha Final PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                >
                  Cerrar resumen
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="border border-slate-200 rounded-md p-2.5 bg-slate-50">
                  <div className="text-[10px] text-slate-500">Actividades (Punto 03)</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                    {actCompletadas}/{c.actividades.length} comp.
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-2.5 bg-slate-50">
                  <div className="text-[10px] text-slate-500">Normas Técnicas</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                    {c.normasTecnicas.length} reg.
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-2.5 bg-slate-50">
                  <div className="text-[10px] text-slate-500">Normas Legales</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-slate-900 mt-0.5">
                    {c.normasLegales.length} reg.
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-2.5 bg-slate-50">
                  <div className="text-[10px] text-slate-500">Asesorías Cerradas</div>
                  <div className="text-sm font-bold font-mono tabular-nums text-[#0B3B28] mt-0.5">
                    {asesCerradas}/{state.asesorias.length}
                  </div>
                </div>
              </div>

              {normasPend > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-amber-950 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                  <span>
                    Existen <span className="font-mono font-bold">{normasPend}</span> norma(s) con
                    vigencia/fuente marcada como{' '}
                    <span className="font-bold">&ldquo;Pendiente de validación&rdquo;</span>. La
                    publicación conservará dicho indicador de veracidad sin alterar ni inventar
                    vigencias.
                  </span>
                </div>
              )}

              <div>
                <label
                  htmlFor="resumen-publicacion"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Nota de consolidación para el registro de versión
                </label>
                <textarea
                  id="resumen-publicacion"
                  rows={3}
                  value={resumen}
                  onChange={(e) => setResumen(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  required
                />
              </div>

              <div className="bg-slate-50 border border-slate-200 rounded-md p-3 flex items-center gap-2 text-slate-700">
                <Lock className="w-4 h-4 text-[#0B3B28] shrink-0" />
                <span>
                  Al confirmar, el estado pasará a <span className="font-bold">Publicado</span> y la
                  ficha quedará protegida en modo solo lectura hasta abrir una nueva revisión.
                </span>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirmar Guardado Final</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
