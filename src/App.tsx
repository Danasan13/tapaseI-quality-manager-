import React, { useEffect, useRef, useState } from 'react';
import {
  FinalPublishModal,
  InstallAppModal,
  UninstallModal,
} from './components/qm/ActionModals';
import { AsesoriasView } from './components/qm/AsesoriasView';
import { CaracterizacionPrintModal } from './components/qm/CaracterizacionPrintModal';
import { CaracterizacionProcesoView } from './components/qm/CaracterizacionProcesoView';
import { DashboardQMView } from './components/qm/DashboardQMView';
import { DiagnosticosView } from './components/qm/DiagnosticosView';
import { DocumentacionView } from './components/qm/DocumentacionView';
import { EjecucionView } from './components/qm/EjecucionView';
import { HallazgosView } from './components/qm/HallazgosView';
import { InformesIndicadoresView } from './components/qm/InformesIndicadoresView';
import { LoginModal } from './components/qm/LoginModal';
import { NormasRequisitosView } from './components/qm/NormasRequisitosView';
import { PlanesMejoraView } from './components/qm/PlanesMejoraView';
import { PlanificacionView } from './components/qm/PlanificacionView';
import { QMInformePrintModal } from './components/qm/QMInformePrintModal';
import { QMSidebar } from './components/qm/QMSidebar';
import { QMTopBar } from './components/qm/QMTopBar';
import { SeguimientoView } from './components/qm/SeguimientoView';
import { UsuariosPermisosView } from './components/qm/UsuariosPermisosView';
import {
  construirEtapasFlujo,
  createInitialCaracterizacionPRCALA001,
  createInitialTAPASELQMState,
} from './data/qmSeedData';
import { InstallResultStatus, usePWAInstall } from './hooks/usePWAInstall';
import {
  AccionMejoramiento,
  ActividadPlanificada,
  AsesoriaCalidad,
  CaracterizacionProcesoQM,
  CompromisoSeguimiento,
  DiagnosticoProceso,
  DocumentoCalidad,
  EstadoEtapa,
  EvidenciaAsesoria,
  HallazgoCalidad,
  ModuloQM,
  NormaRequisito,
  SeccionCaracterizacion,
  TAPASELQMState,
  UsuarioQM,
  VersionProcesoQM,
} from './types/qm';
import {
  crearRegistroCambio,
  esEstadoFinal,
  formatTimestampNow,
  getAlertasVencimiento,
  getPermisosEfectivosQM,
  getPermisosQM,
  puedeCompletarOCerrarAsesoria,
  QM_TODAY,
} from './utils/qmEngine';

const QM_STORAGE_KEY = 'tapasel_qm_state_v1';

function loadInitialQMState(): TAPASELQMState {
  const fresh = createInitialTAPASELQMState();
  try {
    const raw = localStorage.getItem(QM_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<TAPASELQMState>;
      if (parsed && Array.isArray(parsed.asesorias) && Array.isArray(parsed.usuarios)) {
        const seedCar = createInitialCaracterizacionPRCALA001();
        const storedCar = parsed.caracterizacion || seedCar;

        const hydratedActividades = (storedCar.actividades || seedCar.actividades).map(
          (paso, idx) => ({
            ...paso,
            estado: paso.estado || seedCar.actividades[idx]?.estado || 'Pendiente',
          })
        );

        const hydratedUsuarios = parsed.usuarios.map((u) => {
          const seedMatch = fresh.usuarios.find((su) => su.id === u.id || su.email === u.email);
          return {
            ...u,
            usuarioLogin: u.usuarioLogin || seedMatch?.usuarioLogin || u.email.split('@')[0],
            claveAcceso: u.claveAcceso || seedMatch?.claveAcceso || 'tapasel2026',
          };
        });

        return {
          ...fresh,
          ...parsed,
          autenticado: typeof parsed.autenticado === 'boolean' ? parsed.autenticado : false,
          estadoProceso: parsed.estadoProceso || 'Guardado',
          ultimoGuardadoAt: parsed.ultimoGuardadoAt || fresh.ultimoGuardadoAt,
          versionesPublicadas: Array.isArray(parsed.versionesPublicadas)
            ? parsed.versionesPublicadas
            : [],
          usuarios: hydratedUsuarios,
          caracterizacion: {
            ...seedCar,
            ...storedCar,
            actividades: hydratedActividades,
          },
        };
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return fresh;
}

export default function App() {
  const [state, setState] = useState<TAPASELQMState>(loadInitialQMState);
  const [moduloActivo, setModuloActivo] = useState<ModuloQM>('caracterizacion');
  const [seccionCaracterizacion, setSeccionCaracterizacion] =
    useState<SeccionCaracterizacion>('identificacion');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Bidirectional linkage state between Caracterización del Proceso and Asesorías
  const [selectedAsesoriaId, setSelectedAsesoriaId] = useState<string | undefined>(undefined);
  const [prefillAsesoriaProceso, setPrefillAsesoriaProceso] = useState<string | undefined>(
    undefined
  );

  // Modals & UI feedback
  const [showCaracterizacionPrint, setShowCaracterizacionPrint] = useState(false);
  const [showInformePrint, setShowInformePrint] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [showUninstallModal, setShowUninstallModal] = useState(false);
  const [showFinalPublishModal, setShowFinalPublishModal] = useState(false);
  const [installStatus, setInstallStatus] = useState<InstallResultStatus | null>(null);
  const [saveFeedbackMsg, setSaveFeedbackMsg] = useState<string | null>(null);
  const feedbackTimerRef = useRef<number | null>(null);

  const pwa = usePWAInstall();

  const showTransientFeedback = (message: string) => {
    setSaveFeedbackMsg(message);
    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setSaveFeedbackMsg(null);
    }, 4500);
  };

  useEffect(() => {
    try {
      localStorage.setItem(QM_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota warnings
    }
  }, [state]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, []);

  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);
  const alertas = getAlertasVencimiento(state);

  const registrarHistorial = (
    modulo: ModuloQM,
    entidad: string,
    entidadId: string,
    accion: string,
    detalle: string,
    actor: UsuarioQM = usuarioActivo
  ) =>
    crearRegistroCambio({
      modulo,
      entidad,
      entidadId,
      accion,
      detalle,
      usuario: actor.nombre,
      rol: actor.rol,
    });

  // ------------------------------------------------------------------
  // Auth & TopBar Process Lifecycle Handlers
  // ------------------------------------------------------------------
  const handleLoginSuccess = (usuario: UsuarioQM) => {
    setState((prev) => ({
      ...prev,
      autenticado: true,
      usuarioActivoId: usuario.id,
      historial: [
        registrarHistorial(
          moduloActivo,
          'Sesión de usuario',
          usuario.id,
          'INICIO_SESIÓN',
          `Ingreso autorizado como ${usuario.rol}`,
          usuario
        ),
        ...prev.historial,
      ],
    }));
    setShowLoginModal(false);
    showTransientFeedback(
      `Sesión iniciada · ${usuario.nombre.replace(' (DEMOSTRACIÓN)', '')}`
    );
  };

  const handleLogout = () => {
    setState((prev) => ({
      ...prev,
      autenticado: false,
      historial: [
        registrarHistorial(
          moduloActivo,
          'Sesión de usuario',
          usuarioActivo.id,
          'CIERRE_SESIÓN',
          'Retorno a Modo de consulta previa'
        ),
        ...prev.historial,
      ],
    }));
    showTransientFeedback('Sesión cerrada · Modo de consulta previa activo');
  };

  const handleSwitchUsuario = (userId: string) => {
    setState((prev) => {
      const nextUser = prev.usuarios.find((u) => u.id === userId) || prev.usuarios[0];
      const nextPermisos = getPermisosQM(nextUser.rol);
      if (prev.autenticado && !nextPermisos.verModulo[moduloActivo]) {
        setModuloActivo('panel');
      }
      return { ...prev, usuarioActivoId: userId };
    });
  };

  const handleGuardarAvances = () => {
    if (!state.autenticado) {
      setShowLoginModal(true);
      return;
    }
    if (state.estadoProceso === 'Publicado') {
      showTransientFeedback('Proceso Publicado: abra una nueva revisión para editar.');
      return;
    }

    const now = formatTimestampNow();
    setState((prev) => {
      const nextState: TAPASELQMState = {
        ...prev,
        estadoProceso: 'Guardado',
        ultimoGuardadoAt: now,
        historial: [
          registrarHistorial(
            'caracterizacion',
            `Proceso ${prev.caracterizacion.codigoProceso}`,
            prev.caracterizacion.id,
            'GUARDADO_AVANCES',
            `Avances guardados manualmente en almacenamiento local (${now}).`
          ),
          ...prev.historial,
        ],
      };
      try {
        localStorage.setItem(QM_STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore quota warnings
      }
      return nextState;
    });
    showTransientFeedback(`Avances guardados · ${now}`);
  };

  const handleConfirmGuardadoFinal = (resumen: string) => {
    if (!state.autenticado) return;
    const now = formatTimestampNow();
    setState((prev) => {
      const nextVersionNum =
        prev.versionesPublicadas.length === 0
          ? Number(prev.caracterizacion.version || '1') || 1
          : Math.max(
              Number(prev.caracterizacion.version || '1') || 1,
              prev.versionesPublicadas.length + 1
            );
      const versionStr = String(nextVersionNum).padStart(2, '0');
      const actComp = prev.caracterizacion.actividades.filter(
        (a) => a.estado === 'Completada'
      ).length;
      const normasVal =
        prev.caracterizacion.normasTecnicas.filter((n) => n.estadoVigencia === 'Validada')
          .length +
        prev.caracterizacion.normasLegales.filter((n) => n.estadoVigencia === 'Validada').length;
      const totalNormas =
        prev.caracterizacion.normasTecnicas.length + prev.caracterizacion.normasLegales.length;
      const asesCerr = prev.asesorias.filter((a) => esEstadoFinal(a.estado)).length;

      const nuevaVersion: VersionProcesoQM = {
        id: `ver-${Date.now()}`,
        version: versionStr,
        fechaHora: now,
        publicadoPor: usuarioActivo.nombre.replace(' (DEMOSTRACIÓN)', ''),
        rolPublicador: usuarioActivo.rol,
        resumenConsolidado: resumen,
        actividadesCompletadas: actComp,
        totalActividades: prev.caracterizacion.actividades.length,
        normasValidadas: normasVal,
        totalNormas,
        asesoriasCerradas: asesCerr,
        totalAsesorias: prev.asesorias.length,
      };

      const nextState: TAPASELQMState = {
        ...prev,
        estadoProceso: 'Publicado',
        ultimoGuardadoAt: now,
        versionesPublicadas: [nuevaVersion, ...prev.versionesPublicadas],
        caracterizacion: {
          ...prev.caracterizacion,
          version: versionStr,
          fechaActualizacion: QM_TODAY,
        },
        historial: [
          registrarHistorial(
            'caracterizacion',
            `Proceso ${prev.caracterizacion.codigoProceso}`,
            prev.caracterizacion.id,
            'GUARDADO_FINAL_PROCESO',
            `Versión oficial v${versionStr} publicada y bloqueada contra ediciones.`
          ),
          ...prev.historial,
        ],
      };
      try {
        localStorage.setItem(QM_STORAGE_KEY, JSON.stringify(nextState));
      } catch {
        // Ignore quota warnings
      }
      return nextState;
    });
    showTransientFeedback(`Versión final publicada · ${now}`);
  };

  const handleNuevaRevisionBorrador = () => {
    if (!state.autenticado) {
      setShowLoginModal(true);
      return;
    }
    const now = formatTimestampNow();
    setState((prev) => {
      const nextNum = (Number(prev.caracterizacion.version || '1') || 1) + 1;
      const nextVersion = String(nextNum).padStart(2, '0');
      return {
        ...prev,
        estadoProceso: 'Borrador',
        ultimoGuardadoAt: now,
        caracterizacion: {
          ...prev.caracterizacion,
          version: nextVersion,
          fechaActualizacion: QM_TODAY,
        },
        historial: [
          registrarHistorial(
            'caracterizacion',
            `Proceso ${prev.caracterizacion.codigoProceso}`,
            prev.caracterizacion.id,
            'NUEVA_REVISIÓN_BORRADOR',
            `Edición reabierta en estado Borrador (Versión ${nextVersion}).`
          ),
          ...prev.historial,
        ],
      };
    });
    showTransientFeedback('Nueva revisión abierta en estado Borrador');
  };

  const handleOpenInstallModal = async () => {
    const res = await pwa.triggerInstall();
    setInstallStatus(res);
    setShowInstallModal(true);
  };

  const handleConfirmUninstall = async () => {
    await pwa.cleanupLocalInstallation();
    try {
      localStorage.removeItem(QM_STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    const fresh = createInitialTAPASELQMState();
    setState(fresh);
    setModuloActivo('caracterizacion');
    setSeccionCaracterizacion('identificacion');
    setShowUninstallModal(false);
    showTransientFeedback('Datos locales eliminados · Estado inicial restablecido');
  };

  // ------------------------------------------------------------------
  // Caracterización del Proceso Handlers
  // ------------------------------------------------------------------
  const handleUpdateCaracterizacion = (
    updated: CaracterizacionProcesoQM,
    detalleHistorial: string
  ) => {
    setState((prev) => {
      if (!prev.autenticado || prev.estadoProceso === 'Publicado') return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        caracterizacion: updated,
        historial: [
          registrarHistorial(
            'caracterizacion',
            `Caracterización ${updated.codigoProceso}`,
            updated.id,
            'ACTUALIZACIÓN_CARACTERIZACIÓN',
            detalleHistorial
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleSyncNormaToMatriz = (
    norma: Omit<NormaRequisito, 'id' | 'esDemostracion'>
  ): string => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return '';
    const newId = `nor-${Date.now()}`;
    setState((prev) => {
      if (!prev.autenticado || prev.estadoProceso === 'Publicado') return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        normas: [
          {
            ...norma,
            id: newId,
            esDemostracion: false,
          },
          ...prev.normas,
        ],
        historial: [
          registrarHistorial(
            'normas',
            `Norma ${norma.codigo}`,
            newId,
            'SINCRONIZACIÓN_DESDE_CARACTERIZACIÓN',
            `Norma incorporada desde Caracterización PR-CALA-001 (${norma.estadoValidacion}).`
          ),
          ...prev.historial,
        ],
      };
    });
    return newId;
  };

  const handleNavigateDesdeCaracterizacion = (
    modulo: ModuloQM,
    options?: {
      asesoriaId?: string;
      crearAsesoriaParaProceso?: string;
    }
  ) => {
    if (options?.asesoriaId) {
      setSelectedAsesoriaId(options.asesoriaId);
    }
    if (options?.crearAsesoriaParaProceso) {
      setPrefillAsesoriaProceso(options.crearAsesoriaParaProceso);
    }
    setModuloActivo(modulo);
  };

  // ------------------------------------------------------------------
  // Gestión de Asesorías Handlers
  // ------------------------------------------------------------------
  const handleCreateAsesoria = (
    data: Omit<AsesoriaCalidad, 'id' | 'codigo' | 'etapas' | 'etapaActualIndex' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `ase-${Date.now()}`;
    const num = String(state.asesorias.length + 1).padStart(3, '0');
    const codigo = `ASE-CAL-2026-${num}`;
    const nueva: AsesoriaCalidad = {
      ...data,
      id,
      codigo,
      etapaActualIndex: 0,
      etapas: construirEtapasFlujo(0, 0, data.responsable),
      esDemostracion: false,
    };
    setState((prev) => {
      if (!prev.autenticado || prev.estadoProceso === 'Publicado') return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        asesorias: [nueva, ...prev.asesorias],
        historial: [
          registrarHistorial(
            'asesorias',
            `Asesoría ${codigo}`,
            id,
            'CREACIÓN_ASESORÍA',
            `${data.titulo} (${data.procesoRelacionado})`
          ),
          ...prev.historial,
        ],
      };
    });
    setSelectedAsesoriaId(id);
  };

  const handleUpdateAsesoria = (
    id: string,
    updates: Partial<AsesoriaCalidad>
  ): { ok: boolean; error?: string } => {
    if (!state.autenticado) {
      return { ok: false, error: 'Inicie sesión por nombre y clave para modificar asesorías.' };
    }
    if (state.estadoProceso === 'Publicado') {
      return {
        ok: false,
        error: 'El proceso está en estado Publicado. Cree una nueva revisión (Borrador) para editar.',
      };
    }
    if (updates.estado && esEstadoFinal(updates.estado)) {
      const validacion = puedeCompletarOCerrarAsesoria(id, state);
      if (!validacion.permitido) {
        return { ok: false, error: validacion.motivos.join(' ') };
      }
    }

    setState((prev) => {
      if (!prev.autenticado || prev.estadoProceso === 'Publicado') return prev;
      const target = prev.asesorias.find((a) => a.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        asesorias: prev.asesorias.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        historial: [
          registrarHistorial(
            'asesorias',
            `Asesoría ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_ASESORÍA',
            updates.estado
              ? `Estado actualizado a ${updates.estado}`
              : `Actualización de datos de la asesoría`
          ),
          ...prev.historial,
        ],
      };
    });
    return { ok: true };
  };

  const handleUpdateEtapa = (
    asesoriaId: string,
    etapaIndex: number,
    nuevoEstado: EstadoEtapa,
    nota?: string
  ): { ok: boolean; error?: string } => {
    if (!state.autenticado) {
      return { ok: false, error: 'Inicie sesión por nombre y clave para actualizar etapas.' };
    }
    if (state.estadoProceso === 'Publicado') {
      return {
        ok: false,
        error: 'El proceso está en estado Publicado. Cree una nueva revisión (Borrador) para editar.',
      };
    }
    if (etapaIndex === 10 && esEstadoFinal(nuevoEstado)) {
      const validacion = puedeCompletarOCerrarAsesoria(asesoriaId, state);
      if (!validacion.permitido) {
        return { ok: false, error: validacion.motivos.join(' ') };
      }
    }

    setState((prev) => {
      if (!prev.autenticado || prev.estadoProceso === 'Publicado') return prev;
      const target = prev.asesorias.find((a) => a.id === asesoriaId);
      if (!target) return prev;
      const updatedEtapas = target.etapas.map((et, idx) =>
        idx === etapaIndex
          ? {
              ...et,
              estado: nuevoEstado,
              fechaActualizacion: QM_TODAY,
              responsable: usuarioActivo.nombre,
              nota: nota || et.nota,
            }
          : et
      );
      const nextActiveIdx = updatedEtapas.findIndex((et) => !esEstadoFinal(et.estado));
      const allDone = nextActiveIdx === -1;

      return {
        ...prev,
        estadoProceso: 'Borrador',
        asesorias: prev.asesorias.map((a) =>
          a.id === asesoriaId
            ? {
                ...a,
                etapas: updatedEtapas,
                etapaActualIndex: allDone ? updatedEtapas.length - 1 : nextActiveIdx,
                estado: allDone
                  ? nuevoEstado
                  : a.estado === 'Pendiente' && nuevoEstado !== 'Pendiente'
                  ? 'En proceso'
                  : a.estado,
              }
            : a
        ),
        historial: [
          registrarHistorial(
            'asesorias',
            `Asesoría ${target.codigo}`,
            asesoriaId,
            'AVANCE_ETAPA',
            `Etapa ${etapaIndex + 1} (${target.etapas[etapaIndex].nombre}) → ${nuevoEstado}`
          ),
          ...prev.historial,
        ],
      };
    });
    return { ok: true };
  };

  // ------------------------------------------------------------------
  // Diagnósticos, Planificación, Ejecución, Seguimiento
  // ------------------------------------------------------------------
  const handleCreateDiagnostico = (
    data: Omit<DiagnosticoProceso, 'id' | 'codigo' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `diag-${Date.now()}`;
    const codigo = `DIAG-CAL-${String(state.diagnosticos.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      diagnosticos: [{ ...data, id, codigo, esDemostracion: false }, ...prev.diagnosticos],
      historial: [
        registrarHistorial(
          'diagnosticos',
          `Diagnóstico ${codigo}`,
          id,
          'CREACIÓN_DIAGNÓSTICO',
          `${data.procesoEvaluado} (${data.nivelCumplimiento}%)`
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateDiagnostico = (id: string, updates: Partial<DiagnosticoProceso>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.diagnosticos.find((d) => d.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        diagnosticos: prev.diagnosticos.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        historial: [
          registrarHistorial(
            'diagnosticos',
            `Diagnóstico ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_DIAGNÓSTICO',
            `Estado: ${updates.estado || target.estado}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleCreateActividad = (
    data: Omit<ActividadPlanificada, 'id' | 'codigo' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `act-${Date.now()}`;
    const codigo = `ACT-${String(state.actividades.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      actividades: [{ ...data, id, codigo, esDemostracion: false }, ...prev.actividades],
      historial: [
        registrarHistorial(
          'planificacion',
          `Actividad ${codigo}`,
          id,
          'CREACIÓN_ACTIVIDAD',
          data.titulo
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateActividad = (id: string, updates: Partial<ActividadPlanificada>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.actividades.find((a) => a.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        actividades: prev.actividades.map((a) => (a.id === id ? { ...a, ...updates } : a)),
        historial: [
          registrarHistorial(
            'planificacion',
            `Actividad ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_ACTIVIDAD',
            `Estado: ${updates.estado || target.estado}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleCreateEjecucion = (
    data: Omit<EvidenciaAsesoria, 'id' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `eje-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      ejecuciones: [{ ...data, id, esDemostracion: false }, ...prev.ejecuciones],
      historial: [
        registrarHistorial(
          'ejecucion',
          `Ejecución ${id}`,
          id,
          'REGISTRO_EJECUCIÓN',
          data.actividadRealizada
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateEjecucionEstado = (id: string, estado: EstadoEtapa) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      ejecuciones: prev.ejecuciones.map((e) => (e.id === id ? { ...e, estado } : e)),
      historial: [
        registrarHistorial(
          'ejecucion',
          `Ejecución ${id}`,
          id,
          'CAMBIO_ESTADO_EJECUCIÓN',
          `Estado → ${estado}`
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleCreateCompromiso = (
    data: Omit<CompromisoSeguimiento, 'id' | 'codigo' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `comp-${Date.now()}`;
    const codigo = `COMP-${String(state.compromisos.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      compromisos: [{ ...data, id, codigo, esDemostracion: false }, ...prev.compromisos],
      historial: [
        registrarHistorial(
          'seguimiento',
          `Compromiso ${codigo}`,
          id,
          'CREACIÓN_COMPROMISO',
          data.descripcion
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateCompromiso = (id: string, updates: Partial<CompromisoSeguimiento>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.compromisos.find((c) => c.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        compromisos: prev.compromisos.map((c) => (c.id === id ? { ...c, ...updates } : c)),
        historial: [
          registrarHistorial(
            'seguimiento',
            `Compromiso ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_COMPROMISO',
            `Avance ${updates.avancePorcentaje ?? target.avancePorcentaje}% · ${
              updates.estado || target.estado
            }`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  // ------------------------------------------------------------------
  // Hallazgos, Planes CAPA, Documentación, Normas, Usuarios
  // ------------------------------------------------------------------
  const handleCreateHallazgo = (
    data: Omit<HallazgoCalidad, 'id' | 'codigo' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `hal-${Date.now()}`;
    const codigo = `HAL-2026-${String(state.hallazgos.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      hallazgos: [{ ...data, id, codigo, esDemostracion: false }, ...prev.hallazgos],
      historial: [
        registrarHistorial(
          'hallazgos',
          `Hallazgo ${codigo}`,
          id,
          'REGISTRO_HALLAZGO',
          `${data.tipo} (${data.severidad}): ${data.descripcionIncumplimiento}`
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateHallazgo = (id: string, updates: Partial<HallazgoCalidad>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.hallazgos.find((h) => h.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        hallazgos: prev.hallazgos.map((h) => (h.id === id ? { ...h, ...updates } : h)),
        historial: [
          registrarHistorial(
            'hallazgos',
            `Hallazgo ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_HALLAZGO',
            `Estado → ${updates.estado || target.estado}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleEscalarAPlanMejora = (hallazgo: HallazgoCalidad) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `mej-${Date.now()}`;
    const codigo = `CAPA-2026-${String(state.planesMejora.length + 1).padStart(3, '0')}`;
    const nuevoPlan: AccionMejoramiento = {
      id,
      codigo,
      asesoriaId: hallazgo.asesoriaId,
      hallazgoId: hallazgo.id,
      tipoAccion: hallazgo.tipo === 'No conformidad' ? 'Correctiva' : 'Preventiva',
      descripcion: hallazgo.accionPropuesta || hallazgo.descripcionIncumplimiento,
      responsable: hallazgo.responsable,
      fechaInicio: QM_TODAY,
      fechaCumplimiento: '2026-12-18',
      verificacionEficacia: 'Pendiente verificación de cierre.',
      estado: 'Pendiente',
      esDemostracion: false,
    };
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      planesMejora: [nuevoPlan, ...prev.planesMejora],
      historial: [
        registrarHistorial(
          'mejora',
          `Plan ${codigo}`,
          id,
          'ESCALAMIENTO_HALLAZGO_CAPA',
          `Creado desde hallazgo ${hallazgo.codigo}`
        ),
        ...prev.historial,
      ],
    }));
    setModuloActivo('mejora');
  };

  const handleCreatePlan = (
    data: Omit<AccionMejoramiento, 'id' | 'codigo' | 'esDemostracion'>
  ) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `mej-${Date.now()}`;
    const codigo = `CAPA-2026-${String(state.planesMejora.length + 1).padStart(3, '0')}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      planesMejora: [{ ...data, id, codigo, esDemostracion: false }, ...prev.planesMejora],
      historial: [
        registrarHistorial('mejora', `Plan ${codigo}`, id, 'CREACIÓN_PLAN_CAPA', data.descripcion),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdatePlan = (id: string, updates: Partial<AccionMejoramiento>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.planesMejora.find((p) => p.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        planesMejora: prev.planesMejora.map((p) => (p.id === id ? { ...p, ...updates } : p)),
        historial: [
          registrarHistorial(
            'mejora',
            `Plan ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_PLAN_CAPA',
            `Estado → ${updates.estado || target.estado}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleCreateDocumento = (data: Omit<DocumentoCalidad, 'id' | 'esDemostracion'>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `doc-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      documentos: [{ ...data, id, esDemostracion: false }, ...prev.documentos],
      historial: [
        registrarHistorial(
          'documentacion',
          `Documento ${data.codigo}`,
          id,
          'CARGA_DOCUMENTO',
          `${data.titulo} (v${data.version})`
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateDocumento = (id: string, updates: Partial<DocumentoCalidad>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.documentos.find((d) => d.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        documentos: prev.documentos.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        historial: [
          registrarHistorial(
            'documentacion',
            `Documento ${target.codigo}`,
            id,
            'ACTUALIZACIÓN_DOCUMENTO',
            `Estado: ${updates.estado || target.estado}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleCreateNorma = (data: Omit<NormaRequisito, 'id' | 'esDemostracion'>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `nor-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      normas: [{ ...data, id, esDemostracion: false }, ...prev.normas],
      historial: [
        registrarHistorial('normas', `Norma ${data.codigo}`, id, 'REGISTRO_NORMA', data.titulo),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateNorma = (id: string, updates: Partial<NormaRequisito>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.normas.find((n) => n.id === id);
      if (!target) return prev;
      const mappedEstadoVigencia =
        updates.estadoValidacion === 'Validada'
          ? ('Validada' as const)
          : updates.estadoValidacion === 'En revisión'
          ? ('En revisión' as const)
          : updates.estadoValidacion === 'Pendiente'
          ? ('Pendiente de validación' as const)
          : undefined;

      const nextCar = {
        ...prev.caracterizacion,
        normasTecnicas: prev.caracterizacion.normasTecnicas.map((nt) =>
          nt.vinculadaNormaId === id
            ? {
                ...nt,
                fuenteConsulta: updates.fuenteReferencia ?? nt.fuenteConsulta,
                estadoVigencia: mappedEstadoVigencia ?? nt.estadoVigencia,
              }
            : nt
        ),
        normasLegales: prev.caracterizacion.normasLegales.map((nl) =>
          nl.vinculadaNormaId === id
            ? {
                ...nl,
                fuenteVerificable: updates.fuenteReferencia ?? nl.fuenteVerificable,
                estadoVigencia: mappedEstadoVigencia ?? nl.estadoVigencia,
              }
            : nl
        ),
      };

      return {
        ...prev,
        estadoProceso: 'Borrador',
        caracterizacion: nextCar,
        normas: prev.normas.map((n) => (n.id === id ? { ...n, ...updates } : n)),
        historial: [
          registrarHistorial(
            'normas',
            `Norma ${target.codigo}`,
            id,
            'VALIDACIÓN_NORMA',
            `Estado validación → ${updates.estadoValidacion || target.estadoValidacion}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleCreateUsuario = (data: Omit<UsuarioQM, 'id' | 'esDemostracion'>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    const id = `usr-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      estadoProceso: 'Borrador',
      usuarios: [...prev.usuarios, { ...data, id, esDemostracion: false }],
      historial: [
        registrarHistorial(
          'usuarios',
          `Usuario ${data.nombre}`,
          id,
          'CREACIÓN_USUARIO',
          `Rol asignado: ${data.rol}`
        ),
        ...prev.historial,
      ],
    }));
  };

  const handleUpdateUsuario = (id: string, updates: Partial<UsuarioQM>) => {
    if (!state.autenticado || state.estadoProceso === 'Publicado') return;
    setState((prev) => {
      const target = prev.usuarios.find((u) => u.id === id);
      if (!target) return prev;
      return {
        ...prev,
        estadoProceso: 'Borrador',
        usuarios: prev.usuarios.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        historial: [
          registrarHistorial(
            'usuarios',
            `Usuario ${target.nombre}`,
            id,
            'ACTUALIZACIÓN_USUARIO',
            `Rol: ${updates.rol || target.rol}`
          ),
          ...prev.historial,
        ],
      };
    });
  };

  const handleResetDemoData = () => {
    const fresh = createInitialTAPASELQMState();
    setState(fresh);
    setModuloActivo('caracterizacion');
    setSeccionCaracterizacion('identificacion');
    showTransientFeedback('Datos iniciales de demostración restablecidos');
  };

  const handleSelectPuntoProceso = (sec: SeccionCaracterizacion) => {
    setModuloActivo('caracterizacion');
    setSeccionCaracterizacion(sec);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <QMSidebar
        moduloActivo={moduloActivo}
        seccionCaracterizacion={seccionCaracterizacion}
        onSelectModulo={(m) => setModuloActivo(m)}
        onSelectPuntoProceso={handleSelectPuntoProceso}
        autenticado={state.autenticado}
        usuarioActivo={usuarioActivo}
        usuarios={state.usuarios}
        onSwitchUsuario={handleSwitchUsuario}
        onOpenLogin={() => setShowLoginModal(true)}
        onLogout={handleLogout}
        alertasCount={alertas.length}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <QMTopBar
          moduloActivo={moduloActivo}
          autenticado={state.autenticado}
          usuario={usuarioActivo}
          estadoProceso={state.estadoProceso}
          ultimoGuardadoAt={state.ultimoGuardadoAt}
          saveFeedbackMsg={saveFeedbackMsg}
          alertas={alertas}
          isInstalled={pwa.isInstalled}
          onGoToPanel={() => setModuloActivo('panel')}
          onSelectModulo={(m) => setModuloActivo(m)}
          onOpenLogin={() => setShowLoginModal(true)}
          onLogout={handleLogout}
          onOpenInstallModal={handleOpenInstallModal}
          onOpenUninstallModal={() => setShowUninstallModal(true)}
          onGuardarAvances={handleGuardarAvances}
          onOpenGuardadoFinal={() => setShowFinalPublishModal(true)}
          onNuevaRevisionBorrador={handleNuevaRevisionBorrador}
          onOpenPrintReport={() => {
            if (moduloActivo === 'caracterizacion') {
              setShowCaracterizacionPrint(true);
            } else {
              setShowInformePrint(true);
            }
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 p-4 lg:p-8 max-w-[1440px] w-full mx-auto no-print">
          {moduloActivo === 'panel' && (
            <DashboardQMView
              state={state}
              onNavigate={(m) => setModuloActivo(m)}
              onSelectPuntoProceso={handleSelectPuntoProceso}
            />
          )}

          {moduloActivo === 'caracterizacion' && (
            <CaracterizacionProcesoView
              state={state}
              seccionActiva={seccionCaracterizacion}
              onChangeSeccion={setSeccionCaracterizacion}
              onUpdateCaracterizacion={handleUpdateCaracterizacion}
              onOpenPrintModal={() => setShowCaracterizacionPrint(true)}
              onOpenLogin={() => setShowLoginModal(true)}
              onNuevaRevisionBorrador={handleNuevaRevisionBorrador}
              onNavigateModulo={handleNavigateDesdeCaracterizacion}
              onSyncNormaToMatriz={handleSyncNormaToMatriz}
            />
          )}

          {moduloActivo === 'asesorias' && (
            <AsesoriasView
              state={state}
              initialSelectedId={selectedAsesoriaId}
              prefillProceso={prefillAsesoriaProceso}
              onClearPrefill={() => setPrefillAsesoriaProceso(undefined)}
              onGoToCaracterizacion={() => setModuloActivo('caracterizacion')}
              onCreateAsesoria={handleCreateAsesoria}
              onUpdateAsesoria={handleUpdateAsesoria}
              onUpdateEtapa={handleUpdateEtapa}
            />
          )}

          {moduloActivo === 'diagnosticos' && permisos.verModulo.diagnosticos && (
            <DiagnosticosView
              state={state}
              onCreateDiagnostico={handleCreateDiagnostico}
              onUpdateDiagnostico={handleUpdateDiagnostico}
            />
          )}

          {moduloActivo === 'planificacion' && permisos.verModulo.planificacion && (
            <PlanificacionView
              state={state}
              onCreateActividad={handleCreateActividad}
              onUpdateActividad={handleUpdateActividad}
            />
          )}

          {moduloActivo === 'ejecucion' && permisos.verModulo.ejecucion && (
            <EjecucionView
              state={state}
              onCreateEjecucion={handleCreateEjecucion}
              onUpdateEjecucionEstado={handleUpdateEjecucionEstado}
            />
          )}

          {moduloActivo === 'seguimiento' && permisos.verModulo.seguimiento && (
            <SeguimientoView
              state={state}
              onCreateCompromiso={handleCreateCompromiso}
              onUpdateCompromiso={handleUpdateCompromiso}
            />
          )}

          {moduloActivo === 'hallazgos' && permisos.verModulo.hallazgos && (
            <HallazgosView
              state={state}
              onCreateHallazgo={handleCreateHallazgo}
              onUpdateHallazgo={handleUpdateHallazgo}
              onEscalarAPlanMejora={handleEscalarAPlanMejora}
            />
          )}

          {moduloActivo === 'mejora' && permisos.verModulo.mejora && (
            <PlanesMejoraView
              state={state}
              onCreatePlan={handleCreatePlan}
              onUpdatePlan={handleUpdatePlan}
            />
          )}

          {moduloActivo === 'documentacion' && permisos.verModulo.documentacion && (
            <DocumentacionView
              state={state}
              onCreateDocumento={handleCreateDocumento}
              onUpdateDocumento={handleUpdateDocumento}
            />
          )}

          {moduloActivo === 'normas' && permisos.verModulo.normas && (
            <NormasRequisitosView
              state={state}
              onCreateNorma={handleCreateNorma}
              onUpdateNorma={handleUpdateNorma}
            />
          )}

          {moduloActivo === 'informes' && permisos.verModulo.informes && (
            <InformesIndicadoresView
              state={state}
              onOpenPrintReport={() => setShowInformePrint(true)}
            />
          )}

          {moduloActivo === 'usuarios' && permisos.verModulo.usuarios && (
            <UsuariosPermisosView
              state={state}
              onCreateUsuario={handleCreateUsuario}
              onUpdateUsuario={handleUpdateUsuario}
              onSwitchUsuario={handleSwitchUsuario}
              onResetDemoData={handleResetDemoData}
            />
          )}
        </main>
      </div>

      {showLoginModal && (
        <LoginModal
          usuarios={state.usuarios}
          onClose={() => setShowLoginModal(false)}
          onLoginSuccess={handleLoginSuccess}
        />
      )}

      {showInstallModal && (
        <InstallAppModal
          isInstalled={pwa.isInstalled}
          isIOS={pwa.isIOS}
          canPromptNativeInstall={pwa.canPromptNativeInstall}
          lastInstallStatus={installStatus}
          onTriggerNativeInstall={async () => {
            const res = await pwa.triggerInstall();
            setInstallStatus(res);
          }}
          onClose={() => setShowInstallModal(false)}
        />
      )}

      {showUninstallModal && (
        <UninstallModal
          onConfirm={handleConfirmUninstall}
          onClose={() => setShowUninstallModal(false)}
        />
      )}

      {showFinalPublishModal && (
        <FinalPublishModal
          state={state}
          onConfirmPublish={handleConfirmGuardadoFinal}
          onOpenPrintModal={() => setShowCaracterizacionPrint(true)}
          onClose={() => setShowFinalPublishModal(false)}
        />
      )}

      {showCaracterizacionPrint && (
        <CaracterizacionPrintModal
          state={state}
          onClose={() => setShowCaracterizacionPrint(false)}
        />
      )}

      {showInformePrint && (
        <QMInformePrintModal state={state} onClose={() => setShowInformePrint(false)} />
      )}
    </div>
  );
}
