import {
  BitacoraAuditoria,
  EquipoMedicion,
  EstadoEquipo,
  EstadoTablero,
  NormaAplicable,
  OrdenFabricacion,
  QMSState,
  RolUsuario,
  TableroElectrico,
} from '../types/qms';

export const REFERENCE_DATE = '2026-12-04';

export const ESTADOS_FLUJO_ORDENADOS: EstadoTablero[] = [
  'Pedido recibido',
  'Requisitos en revisión',
  'Plan de inspección aprobado',
  'En fabricación',
  'Inspección en proceso',
  'Pendiente de pruebas finales',
  'Pendiente de liberación',
  'Liberado',
  'Entregado',
];

export interface PermisosRol {
  configuracion: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  ordenes: { crear: boolean; leer: boolean; editar: boolean };
  planos: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  normas: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  itp: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  recepcion: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  inspeccionProceso: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  pruebasFinales: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  metrologia: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  noConformidades: { crear: boolean; leer: boolean; editar: boolean; aprobar: boolean };
  liberacion: { leer: boolean; cargarDocs: boolean; aprobar: boolean; excepcion: boolean; avalTecnicoExcepcion: boolean };
  dossierExport: { crear: boolean; leer: boolean; exportar: boolean };
  indicadores: { leer: boolean; exportar: boolean };
  auditoria: { leer: boolean; exportar: boolean };
}

export function getPermisosRol(rol: RolUsuario): PermisosRol {
  switch (rol) {
    case 'Administrador del sistema':
      return {
        configuracion: { crear: true, leer: true, editar: true, aprobar: true },
        ordenes: { crear: false, leer: true, editar: false },
        planos: { crear: false, leer: true, editar: false, aprobar: false },
        normas: { crear: true, leer: true, editar: true, aprobar: true },
        itp: { crear: false, leer: true, editar: false, aprobar: false },
        recepcion: { crear: false, leer: true, editar: false, aprobar: false },
        inspeccionProceso: { crear: false, leer: true, editar: false, aprobar: false },
        pruebasFinales: { crear: false, leer: true, editar: false, aprobar: false },
        metrologia: { crear: false, leer: true, editar: false, aprobar: false },
        noConformidades: { crear: false, leer: true, editar: false, aprobar: false },
        liberacion: { leer: true, cargarDocs: false, aprobar: false, excepcion: false, avalTecnicoExcepcion: false },
        dossierExport: { crear: false, leer: true, exportar: true },
        indicadores: { leer: true, exportar: false },
        auditoria: { leer: true, exportar: true },
      };
    case 'Resp. Calidad':
      return {
        configuracion: { crear: false, leer: true, editar: false, aprobar: false },
        ordenes: { crear: true, leer: true, editar: true },
        planos: { crear: false, leer: true, editar: false, aprobar: true },
        normas: { crear: true, leer: true, editar: true, aprobar: true },
        itp: { crear: true, leer: true, editar: true, aprobar: true },
        recepcion: { crear: false, leer: true, editar: false, aprobar: true },
        inspeccionProceso: { crear: false, leer: true, editar: false, aprobar: true },
        pruebasFinales: { crear: false, leer: true, editar: false, aprobar: true },
        metrologia: { crear: true, leer: true, editar: true, aprobar: true },
        noConformidades: { crear: true, leer: true, editar: true, aprobar: true },
        liberacion: { leer: true, cargarDocs: true, aprobar: true, excepcion: true, avalTecnicoExcepcion: false },
        dossierExport: { crear: true, leer: true, exportar: true },
        indicadores: { leer: true, exportar: true },
        auditoria: { leer: true, exportar: true },
      };
    case 'Inspector':
      return {
        configuracion: { crear: false, leer: false, editar: false, aprobar: false },
        ordenes: { crear: false, leer: true, editar: false },
        planos: { crear: false, leer: true, editar: false, aprobar: false },
        normas: { crear: false, leer: true, editar: false, aprobar: false },
        itp: { crear: false, leer: true, editar: false, aprobar: false },
        recepcion: { crear: true, leer: true, editar: true, aprobar: false },
        inspeccionProceso: { crear: true, leer: true, editar: true, aprobar: false },
        pruebasFinales: { crear: true, leer: true, editar: true, aprobar: false },
        metrologia: { crear: false, leer: true, editar: false, aprobar: false },
        noConformidades: { crear: true, leer: true, editar: true, aprobar: false },
        liberacion: { leer: true, cargarDocs: true, aprobar: false, excepcion: false, avalTecnicoExcepcion: false },
        dossierExport: { crear: false, leer: true, exportar: false },
        indicadores: { leer: true, exportar: false },
        auditoria: { leer: false, exportar: false },
      };
    case 'Ingeniería':
      return {
        configuracion: { crear: false, leer: true, editar: false, aprobar: false },
        ordenes: { crear: false, leer: true, editar: true },
        planos: { crear: true, leer: true, editar: true, aprobar: true },
        normas: { crear: true, leer: true, editar: true, aprobar: false },
        itp: { crear: false, leer: true, editar: true, aprobar: false },
        recepcion: { crear: false, leer: true, editar: false, aprobar: false },
        inspeccionProceso: { crear: false, leer: true, editar: false, aprobar: false },
        pruebasFinales: { crear: false, leer: true, editar: false, aprobar: false },
        metrologia: { crear: false, leer: true, editar: false, aprobar: false },
        noConformidades: { crear: false, leer: true, editar: true, aprobar: false },
        liberacion: { leer: true, cargarDocs: false, aprobar: false, excepcion: false, avalTecnicoExcepcion: true },
        dossierExport: { crear: false, leer: true, exportar: false },
        indicadores: { leer: true, exportar: false },
        auditoria: { leer: false, exportar: false },
      };
    case 'Producción':
      return {
        configuracion: { crear: false, leer: false, editar: false, aprobar: false },
        ordenes: { crear: false, leer: true, editar: false },
        planos: { crear: false, leer: true, editar: false, aprobar: false },
        normas: { crear: false, leer: true, editar: false, aprobar: false },
        itp: { crear: false, leer: true, editar: false, aprobar: false },
        recepcion: { crear: false, leer: true, editar: false, aprobar: false },
        inspeccionProceso: { crear: false, leer: true, editar: false, aprobar: false },
        pruebasFinales: { crear: false, leer: true, editar: false, aprobar: false },
        metrologia: { crear: false, leer: false, editar: false, aprobar: false },
        noConformidades: { crear: false, leer: true, editar: true, aprobar: false },
        liberacion: { leer: false, cargarDocs: false, aprobar: false, excepcion: false, avalTecnicoExcepcion: false },
        dossierExport: { crear: false, leer: false, exportar: false },
        indicadores: { leer: true, exportar: false },
        auditoria: { leer: false, exportar: false },
      };
    case 'Compras / Almacén':
      return {
        configuracion: { crear: false, leer: false, editar: false, aprobar: false },
        ordenes: { crear: false, leer: true, editar: false },
        planos: { crear: false, leer: true, editar: false, aprobar: false },
        normas: { crear: false, leer: false, editar: false, aprobar: false },
        itp: { crear: false, leer: false, editar: false, aprobar: false },
        recepcion: { crear: true, leer: true, editar: true, aprobar: false },
        inspeccionProceso: { crear: false, leer: false, editar: false, aprobar: false },
        pruebasFinales: { crear: false, leer: false, editar: false, aprobar: false },
        metrologia: { crear: false, leer: true, editar: false, aprobar: false },
        noConformidades: { crear: false, leer: true, editar: true, aprobar: false },
        liberacion: { leer: false, cargarDocs: false, aprobar: false, excepcion: false, avalTecnicoExcepcion: false },
        dossierExport: { crear: false, leer: false, exportar: false },
        indicadores: { leer: true, exportar: false },
        auditoria: { leer: false, exportar: false },
      };
    case 'Auditor/Cliente':
      return {
        configuracion: { crear: false, leer: false, editar: false, aprobar: false },
        ordenes: { crear: false, leer: true, editar: false },
        planos: { crear: false, leer: true, editar: false, aprobar: false },
        normas: { crear: false, leer: true, editar: false, aprobar: false },
        itp: { crear: false, leer: true, editar: false, aprobar: false },
        recepcion: { crear: false, leer: true, editar: false, aprobar: false },
        inspeccionProceso: { crear: false, leer: true, editar: false, aprobar: false },
        pruebasFinales: { crear: false, leer: true, editar: false, aprobar: false },
        metrologia: { crear: false, leer: true, editar: false, aprobar: false },
        noConformidades: { crear: false, leer: true, editar: false, aprobar: false },
        liberacion: { leer: true, cargarDocs: false, aprobar: false, excepcion: false, avalTecnicoExcepcion: false },
        dossierExport: { crear: false, leer: true, exportar: true },
        indicadores: { leer: false, exportar: false }, // RN-08: No internal plant KPIs
        auditoria: { leer: true, exportar: false }, // RN-08: Only authorized orders' logs
      };
  }
}

export function getEstadoEquipo(eq: EquipoMedicion, todayStr = REFERENCE_DATE): {
  estado: EstadoEquipo;
  diasRestantes: number;
  seleccionable: boolean;
} {
  if (eq.bloqueadoManual) {
    return { estado: 'Fuera de servicio / Bloqueado', diasRestantes: 0, seleccionable: false };
  }
  const today = new Date(`${todayStr}T00:00:00Z`).getTime();
  const exp = new Date(`${eq.fechaVencimiento}T00:00:00Z`).getTime();
  const dias = Math.ceil((exp - today) / (1000 * 60 * 60 * 24));
  if (dias < 0) {
    return { estado: 'Vencido', diasRestantes: dias, seleccionable: false };
  }
  if (dias <= 30) {
    return { estado: 'Próximo a vencer', diasRestantes: dias, seleccionable: true };
  }
  return { estado: 'Vigente', diasRestantes: dias, seleccionable: true };
}

// RN-01: Country & Normative validation check
export function evaluarValidacionNormativaOrden(
  orden: OrdenFabricacion | undefined,
  normas: NormaAplicable[]
): {
  valida: boolean;
  etiqueta: string;
  motivo?: string;
  normasVigentes: NormaAplicable[];
} {
  if (!orden || !orden.paisId) {
    return {
      valida: false,
      etiqueta: 'Pendiente de validación',
      motivo: 'RN-01: La orden no tiene país/mercado de destino asignado. Se bloquea aprobación de plan y liberación.',
      normasVigentes: [],
    };
  }
  const vigentes = normas.filter(
    (n) =>
      n.entorno === orden.entorno &&
      n.paisId === orden.paisId &&
      n.familiaIds.includes(orden.familiaId) &&
      n.estado === 'Aprobada / Vigente'
  );
  if (vigentes.length === 0) {
    return {
      valida: false,
      etiqueta: 'Pendiente de validación',
      motivo: 'RN-01: El país asignado no cuenta con normas aprobadas/vigentes para esta familia de tablero.',
      normasVigentes: [],
    };
  }
  return {
    valida: true,
    etiqueta: `Validada (${vigentes.length} normas)`,
    normasVigentes: vigentes,
  };
}

// RN-02: Prohibición de normas sin fuente verificable
export function validarNormaParaAprobacion(norma: Partial<NormaAplicable>): {
  ok: boolean;
  errores: string[];
} {
  const errores: string[] = [];
  if (!norma.entidadEmisora?.trim()) errores.push('Entidad emisora es obligatoria.');
  if (!norma.edicionAnio?.trim()) errores.push('Edición / Año es obligatorio.');
  if (!norma.alcance?.trim()) errores.push('Alcance técnico es obligatorio.');
  if (!norma.fuenteUrl?.trim()) errores.push('Fuente URL o referencia documental verificable es obligatoria.');
  if (!norma.aprobadoPor?.trim()) errores.push('Usuario aprobador autorizado es obligatorio.');
  return { ok: errores.length === 0, errores };
}

// RN-03: Compuerta dura de liberación
export interface ResultadoCompuertaLiberacion {
  puedeLiberarNormal: boolean;
  inspeccionesObligatoriasTotal: number;
  inspeccionesObligatoriasOK: number;
  ncAbiertasCount: number;
  documentosObligatoriosTotal: number;
  documentosObligatoriosOK: number;
  normativaValidada: boolean;
  impedimentos: string[];
}

export function evaluarCompuertaLiberacion(
  tablero: TableroElectrico,
  state: QMSState
): ResultadoCompuertaLiberacion {
  const orden = state.ordenes.find((o) => o.id === tablero.ordenId);
  const itp = state.planesInspeccion.find((p) => p.id === tablero.planInspeccionId);
  const puntosObligatorios = (itp?.puntosControl || []).filter((p) => p.obligatorio);

  const ejecucionesTablero = state.ejecuciones.filter((e) => e.tableroId === tablero.id);
  let puntosOK = 0;
  for (const pt of puntosObligatorios) {
    // Find latest evaluation for this point
    const evals = ejecucionesTablero.filter((e) => e.puntoControlId === pt.id);
    const latest = evals[evals.length - 1];
    if (latest && (latest.resultado === 'De acuerdo a' || latest.resultado === 'N / A')) {
      puntosOK++;
    }
  }

  const ncAbiertas = state.noConformidades.filter(
    (nc) => nc.tableroId === tablero.id && nc.estado !== 'Cerrada'
  );

  const dossier = state.dossiers.find((d) => d.tableroId === tablero.id);
  const docsOblig = (dossier?.checklistDocumentos || []).filter((d) => d.obligatorio);
  const docsOK = docsOblig.filter((d) => d.aprobado);

  const normCheck = evaluarValidacionNormativaOrden(orden, state.normas);

  const impedimentos: string[] = [];
  if (!normCheck.valida) {
    impedimentos.push(normCheck.motivo || 'Normativa de país pendiente de validación (RN-01).');
  }
  if (puntosObligatorios.length === 0 || puntosOK < puntosObligatorios.length) {
    impedimentos.push(
      `Puntos obligatorios del ITP pendientes: ${puntosOK}/${puntosObligatorios.length} aprobados.`
    );
  }
  if (ncAbiertas.length > 0) {
    impedimentos.push(
      `Existen ${ncAbiertas.length} No Conformidad(es) sin cerrar: ${ncAbiertas
        .map((n) => `${n.codigoNC} (${n.estado})`)
        .join(', ')}.`
    );
  }
  if (docsOblig.length === 0 || docsOK.length < docsOblig.length) {
    impedimentos.push(
      `Documentación obligatoria incompleta: ${docsOK.length}/${docsOblig.length} aprobados.`
    );
  }
  if (tablero.estado === 'No conforme / en contención') {
    impedimentos.push('El tablero se encuentra actualmente en estado No conforme / en contención.');
  }

  return {
    puedeLiberarNormal: impedimentos.length === 0,
    inspeccionesObligatoriasTotal: puntosObligatorios.length,
    inspeccionesObligatoriasOK: puntosOK,
    ncAbiertasCount: ncAbiertas.length,
    documentosObligatoriosTotal: docsOblig.length,
    documentosObligatoriosOK: docsOK.length,
    normativaValidada: normCheck.valida,
    impedimentos,
  };
}

// Check if any active inspection on a panel references an obsolete drawing (RN-06)
export function detectarPlanosObsoletosEnTablero(tableroId: string, state: QMSState): string[] {
  const planos = state.requisitosPlanos.filter((p) => p.tableroId === tableroId);
  const ejecs = state.ejecuciones.filter((e) => e.tableroId === tableroId);
  const advertencias: string[] = [];

  for (const ej of ejecs) {
    const planoRef = planos.find((p) => p.id === ej.planoId);
    const revVigente = planos.find(
      (p) => p.codigoPlano === ej.codigoPlano && p.estado === 'En vigor'
    );
    if (planoRef && planoRef.estado === 'Obsoleto' && revVigente) {
      advertencias.push(
        `Inspección ${ej.puntoCodigo} (${ej.horaCierre}) usó ${ej.codigoPlano} ${ej.revisionPlano} (Obsoleto); revisión vigente actual: ${revVigente.revision}.`
      );
    }
  }
  return Array.from(new Set(advertencias));
}

export function crearRegistroBitacora(
  params: Omit<BitacoraAuditoria, 'id' | 'timestamp'>
): BitacoraAuditoria {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const ts = `${REFERENCE_DATE} ${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  return {
    ...params,
    id: `bit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: ts,
  };
}

export function exportarCSV(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes('"') || str.includes(';') || str.includes('\n') || str.includes(',')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvContent =
    '\uFEFF' + // UTF-8 BOM for clean Spanish characters in Excel
    [headers.map(escapeCell).join(';'), ...rows.map((r) => r.map(escapeCell).join(';'))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
