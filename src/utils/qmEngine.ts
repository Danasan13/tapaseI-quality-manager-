import {
  EstadoEtapa,
  HistorialCambio,
  ModuloQM,
  RolQM,
  TAPASELQMState,
} from '../types/qm';

export const QM_TODAY = '2026-12-05';

export function formatTimestampNow(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const yyyy = now.getFullYear();
  const mm = pad(now.getMonth() + 1);
  const dd = pad(now.getDate());
  const hh = pad(now.getHours());
  const min = pad(now.getMinutes());
  const ss = pad(now.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}

export interface PermisosQM {
  verModulo: Record<ModuloQM, boolean>;
  editarCaracterizacion: boolean;
  crearAsesoria: boolean;
  editarAsesoria: boolean;
  cerrarAsesoria: boolean;
  gestionarDiagnostico: boolean;
  gestionarPlanificacion: boolean;
  registrarEjecucion: boolean;
  actualizarSeguimiento: boolean;
  gestionarHallazgos: boolean;
  gestionarMejora: boolean;
  subirDocumentos: boolean;
  gestionarNormas: boolean;
  exportarInformes: boolean;
  administrarUsuarios: boolean;
}

export function getPermisosQM(rol: RolQM): PermisosQM {
  switch (rol) {
    case 'Administrador del sistema':
      return {
        verModulo: {
          panel: true,
          caracterizacion: true,
          asesorias: true,
          diagnosticos: true,
          planificacion: true,
          ejecucion: true,
          seguimiento: true,
          hallazgos: true,
          mejora: true,
          documentacion: true,
          normas: true,
          informes: true,
          usuarios: true,
        },
        editarCaracterizacion: true,
        crearAsesoria: true,
        editarAsesoria: true,
        cerrarAsesoria: true,
        gestionarDiagnostico: true,
        gestionarPlanificacion: true,
        registrarEjecucion: true,
        actualizarSeguimiento: true,
        gestionarHallazgos: true,
        gestionarMejora: true,
        subirDocumentos: true,
        gestionarNormas: true,
        exportarInformes: true,
        administrarUsuarios: true,
      };
    case 'Asesor de calidad':
      return {
        verModulo: {
          panel: true,
          caracterizacion: true,
          asesorias: true,
          diagnosticos: true,
          planificacion: true,
          ejecucion: true,
          seguimiento: true,
          hallazgos: true,
          mejora: true,
          documentacion: true,
          normas: true,
          informes: true,
          usuarios: true,
        },
        editarCaracterizacion: true,
        crearAsesoria: true,
        editarAsesoria: true,
        cerrarAsesoria: true,
        gestionarDiagnostico: true,
        gestionarPlanificacion: true,
        registrarEjecucion: true,
        actualizarSeguimiento: true,
        gestionarHallazgos: true,
        gestionarMejora: true,
        subirDocumentos: true,
        gestionarNormas: true,
        exportarInformes: true,
        administrarUsuarios: false,
      };
    case 'Responsable de proceso':
      return {
        verModulo: {
          panel: true,
          caracterizacion: true,
          asesorias: true,
          diagnosticos: true,
          planificacion: true,
          ejecucion: true,
          seguimiento: true,
          hallazgos: true,
          mejora: true,
          documentacion: true,
          normas: true,
          informes: true,
          usuarios: false,
        },
        editarCaracterizacion: false,
        crearAsesoria: true,
        editarAsesoria: false,
        cerrarAsesoria: false,
        gestionarDiagnostico: true,
        gestionarPlanificacion: true,
        registrarEjecucion: false,
        actualizarSeguimiento: true,
        gestionarHallazgos: true,
        gestionarMejora: true,
        subirDocumentos: true,
        gestionarNormas: false,
        exportarInformes: true,
        administrarUsuarios: false,
      };
    case 'Personal de producción':
      return {
        verModulo: {
          panel: true,
          caracterizacion: true,
          asesorias: true,
          diagnosticos: false,
          planificacion: true,
          ejecucion: true,
          seguimiento: true,
          hallazgos: true,
          mejora: false,
          documentacion: true,
          normas: true,
          informes: false,
          usuarios: false,
        },
        editarCaracterizacion: false,
        crearAsesoria: true,
        editarAsesoria: false,
        cerrarAsesoria: false,
        gestionarDiagnostico: false,
        gestionarPlanificacion: false,
        registrarEjecucion: true,
        actualizarSeguimiento: true,
        gestionarHallazgos: true,
        gestionarMejora: false,
        subirDocumentos: false,
        gestionarNormas: false,
        exportarInformes: false,
        administrarUsuarios: false,
      };
    case 'Auditor o supervisor':
      return {
        verModulo: {
          panel: true,
          caracterizacion: true,
          asesorias: true,
          diagnosticos: true,
          planificacion: true,
          ejecucion: true,
          seguimiento: true,
          hallazgos: true,
          mejora: true,
          documentacion: true,
          normas: true,
          informes: true,
          usuarios: true,
        },
        editarCaracterizacion: false,
        crearAsesoria: false,
        editarAsesoria: false,
        cerrarAsesoria: false,
        gestionarDiagnostico: false,
        gestionarPlanificacion: false,
        registrarEjecucion: false,
        actualizarSeguimiento: false,
        gestionarHallazgos: true,
        gestionarMejora: false,
        subirDocumentos: false,
        gestionarNormas: false,
        exportarInformes: true,
        administrarUsuarios: false,
      };
  }
}

/**
 * Permisos efectivos considerando:
 * 1) Modo de consulta previa (autenticado === false -> solo lectura de toda la plataforma)
 * 2) Bloqueo por Guardado Final del Proceso (estadoProceso === 'Publicado' -> solo lectura)
 */
export function getPermisosEfectivosQM(state: TAPASELQMState): PermisosQM {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const base = getPermisosQM(usuarioActivo.rol);

  if (!state.autenticado) {
    return {
      verModulo: {
        panel: true,
        caracterizacion: true,
        asesorias: true,
        diagnosticos: true,
        planificacion: true,
        ejecucion: true,
        seguimiento: true,
        hallazgos: true,
        mejora: true,
        documentacion: true,
        normas: true,
        informes: true,
        usuarios: true,
      },
      editarCaracterizacion: false,
      crearAsesoria: false,
      editarAsesoria: false,
      cerrarAsesoria: false,
      gestionarDiagnostico: false,
      gestionarPlanificacion: false,
      registrarEjecucion: false,
      actualizarSeguimiento: false,
      gestionarHallazgos: false,
      gestionarMejora: false,
      subirDocumentos: false,
      gestionarNormas: false,
      exportarInformes: true,
      administrarUsuarios: false,
    };
  }

  if (state.estadoProceso === 'Publicado') {
    return {
      verModulo: base.verModulo,
      editarCaracterizacion: false,
      crearAsesoria: false,
      editarAsesoria: false,
      cerrarAsesoria: false,
      gestionarDiagnostico: false,
      gestionarPlanificacion: false,
      registrarEjecucion: false,
      actualizarSeguimiento: false,
      gestionarHallazgos: false,
      gestionarMejora: false,
      subirDocumentos: false,
      gestionarNormas: false,
      exportarInformes: base.exportarInformes,
      administrarUsuarios: false,
    };
  }

  return base;
}

export function esEstadoFinal(estado: EstadoEtapa): boolean {
  return estado === 'Completada' || estado === 'Cerrada';
}

export interface ResultadoValidacionCierre {
  permitido: boolean;
  actividadesPendientes: number;
  compromisosPendientes: number;
  hallazgosAbiertos: number;
  motivos: string[];
}

export function puedeCompletarOCerrarAsesoria(
  asesoriaId: string,
  state: TAPASELQMState
): ResultadoValidacionCierre {
  const actPend = state.actividades.filter(
    (a) => a.asesoriaId === asesoriaId && !esEstadoFinal(a.estado)
  );
  const compPend = state.compromisos.filter(
    (c) => c.asesoriaId === asesoriaId && !esEstadoFinal(c.estado)
  );
  const hallAbiertos = state.hallazgos.filter(
    (h) => h.asesoriaId === asesoriaId && !esEstadoFinal(h.estado)
  );

  const motivos: string[] = [];
  if (actPend.length > 0) {
    motivos.push(
      `Tiene ${actPend.length} actividad(es) planificada(s) pendiente(s) o en proceso (${actPend
        .map((a) => a.codigo)
        .join(', ')}).`
    );
  }
  if (compPend.length > 0) {
    motivos.push(
      `Tiene ${compPend.length} compromiso(s) sin completar (${compPend
        .map((c) => c.codigo)
        .join(', ')}).`
    );
  }

  return {
    permitido: motivos.length === 0,
    actividadesPendientes: actPend.length,
    compromisosPendientes: compPend.length,
    hallazgosAbiertos: hallAbiertos.length,
    motivos,
  };
}

export interface AlertaVencimiento {
  id: string;
  tipo: 'Actividad' | 'Compromiso' | 'Plan de mejora';
  codigo: string;
  titulo: string;
  responsable: string;
  fechaLimite: string;
  diasRestantes: number;
  nivel: 'Vencida' | 'Próxima a vencer';
  modulo: ModuloQM;
}

export function calcularDiasDiferencia(fechaObjetivo: string, fechaBase = QM_TODAY): number {
  const baseMs = new Date(`${fechaBase}T00:00:00Z`).getTime();
  const targetMs = new Date(`${fechaObjetivo}T00:00:00Z`).getTime();
  return Math.ceil((targetMs - baseMs) / (1000 * 60 * 60 * 24));
}

export function getAlertasVencimiento(
  state: TAPASELQMState,
  fechaBase = QM_TODAY
): AlertaVencimiento[] {
  const alertas: AlertaVencimiento[] = [];

  for (const act of state.actividades) {
    if (esEstadoFinal(act.estado)) continue;
    const dias = calcularDiasDiferencia(act.fechaLimite, fechaBase);
    if (dias <= 7) {
      alertas.push({
        id: `al-act-${act.id}`,
        tipo: 'Actividad',
        codigo: act.codigo,
        titulo: act.titulo,
        responsable: act.responsable,
        fechaLimite: act.fechaLimite,
        diasRestantes: dias,
        nivel: dias < 0 ? 'Vencida' : 'Próxima a vencer',
        modulo: 'planificacion',
      });
    }
  }

  for (const comp of state.compromisos) {
    if (esEstadoFinal(comp.estado)) continue;
    const dias = calcularDiasDiferencia(comp.fechaCompromiso, fechaBase);
    if (dias <= 7) {
      alertas.push({
        id: `al-comp-${comp.id}`,
        tipo: 'Compromiso',
        codigo: comp.codigo,
        titulo: comp.descripcion,
        responsable: comp.responsable,
        fechaLimite: comp.fechaCompromiso,
        diasRestantes: dias,
        nivel: dias < 0 ? 'Vencida' : 'Próxima a vencer',
        modulo: 'seguimiento',
      });
    }
  }

  for (const plan of state.planesMejora) {
    if (esEstadoFinal(plan.estado)) continue;
    const dias = calcularDiasDiferencia(plan.fechaCumplimiento, fechaBase);
    if (dias <= 7) {
      alertas.push({
        id: `al-plan-${plan.id}`,
        tipo: 'Plan de mejora',
        codigo: plan.codigo,
        titulo: plan.descripcion,
        responsable: plan.responsable,
        fechaLimite: plan.fechaCumplimiento,
        diasRestantes: dias,
        nivel: dias < 0 ? 'Vencida' : 'Próxima a vencer',
        modulo: 'mejora',
      });
    }
  }

  return alertas.sort((a, b) => a.diasRestantes - b.diasRestantes);
}

export function crearRegistroCambio(
  params: Omit<HistorialCambio, 'id' | 'fechaHora'>
): HistorialCambio {
  const fechaHora = formatTimestampNow();
  return {
    ...params,
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    fechaHora,
  };
}

export function exportarExcelCSV(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes('"') || str.includes(';') || str.includes('\n') || str.includes(',')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCell).join(';'), ...rows.map((r) => r.map(escapeCell).join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportarExcelLibro(
  filename: string,
  tituloHoja: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escapeXml = (val: string | number) =>
    String(val ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head>
<meta charset="UTF-8" />
<style>
  table { border-collapse: collapse; font-family: Arial, sans-serif; font-size: 11px; }
  th { background-color: #0b3b28; color: #ffffff; font-weight: bold; border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
  td { border: 1px solid #cbd5e1; padding: 5px 8px; vertical-align: top; }
  .banner { font-size: 13px; font-weight: bold; color: #0b3b28; margin-bottom: 8px; }
</style>
</head>
<body>
  <div class="banner">TAPASEL Quality Manager — ${escapeXml(tituloHoja)}</div>
  <table>
    <thead>
      <tr>${headers.map((h) => `<th>${escapeXml(h)}</th>`).join('')}</tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (r) =>
            `<tr>${r.map((cell) => `<td>${escapeXml(cell)}</td>`).join('')}</tr>`
        )
        .join('')}
    </tbody>
  </table>
</body>
</html>`;

  const blob = new Blob(['\uFEFF' + html], {
    type: 'application/vnd.ms-excel;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename.endsWith('.xls') ? filename : `${filename}.xls`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
