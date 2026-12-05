export type ModuloQM =
  | 'panel'
  | 'caracterizacion'
  | 'asesorias'
  | 'diagnosticos'
  | 'planificacion'
  | 'ejecucion'
  | 'seguimiento'
  | 'hallazgos'
  | 'mejora'
  | 'documentacion'
  | 'normas'
  | 'informes'
  | 'usuarios';

export type SeccionCaracterizacion =
  | 'identificacion'
  | 'objetivo'
  | 'actividades'
  | 'normas_tecnicas'
  | 'normas_legales'
  | 'ficha_final';

export type EstadoProcesoPublicacion = 'Borrador' | 'Guardado' | 'Publicado';

export type RolQM =
  | 'Administrador del sistema'
  | 'Asesor de calidad'
  | 'Responsable de proceso'
  | 'Personal de producción'
  | 'Auditor o supervisor';

export type EstadoEtapa = 'Pendiente' | 'En proceso' | 'Completada' | 'Cerrada';

export const ETAPAS_FLUJO_ASESORIA = [
  'Recepción de la solicitud de asesoría',
  'Identificación de la necesidad',
  'Diagnóstico del proceso o área',
  'Planificación de la asesoría',
  'Ejecución de las actividades',
  'Registro de observaciones y hallazgos',
  'Elaboración de recomendaciones',
  'Definición de acciones de mejora',
  'Seguimiento a los compromisos',
  'Verificación de resultados',
  'Cierre de la asesoría',
] as const;

export type NombreEtapaFlujo = (typeof ETAPAS_FLUJO_ASESORIA)[number];

export interface EtapaFlujoEstado {
  orden: number;
  nombre: NombreEtapaFlujo;
  estado: EstadoEtapa;
  fechaActualizacion?: string;
  responsable?: string;
  nota?: string;
}

export interface AsesoriaCalidad {
  id: string;
  codigo: string;
  titulo: string;
  motivo: string;
  areaSolicitante: string;
  procesoRelacionado: string;
  solicitante: string;
  responsable: string;
  fechaSolicitud: string;
  fechaObjetivo: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  estado: EstadoEtapa;
  etapaActualIndex: number;
  etapas: EtapaFlujoEstado[];
  esDemostracion: boolean;
}

export interface DiagnosticoProceso {
  id: string;
  codigo: string;
  asesoriaId: string;
  procesoEvaluado: string;
  area: string;
  evaluador: string;
  fechaDiagnostico: string;
  nivelCumplimiento: number;
  situacionActual: string;
  necesidadesIdentificadas: string;
  dificultadesDetectadas: string;
  oportunidadesMejora: string;
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface ActividadPlanificada {
  id: string;
  asesoriaId: string;
  codigo: string;
  titulo: string;
  objetivo: string;
  responsable: string;
  recursos: string;
  fechaInicio: string;
  fechaLimite: string;
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface ArchivoAdjuntoQM {
  id: string;
  nombre: string;
  tamanoTexto: string;
  tipoMime: string;
  dataUrl: string;
  fechaCarga: string;
}

export interface EvidenciaAsesoria {
  id: string;
  asesoriaId: string;
  actividadId?: string;
  fechaEjecucion: string;
  ejecutadoPor: string;
  actividadRealizada: string;
  recomendaciones: string;
  observaciones: string;
  archivos: ArchivoAdjuntoQM[];
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface CompromisoSeguimiento {
  id: string;
  asesoriaId: string;
  codigo: string;
  descripcion: string;
  areaResponsable: string;
  responsable: string;
  fechaCompromiso: string;
  avancePorcentaje: number;
  evidenciaVerificacion: string;
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface HallazgoCalidad {
  id: string;
  codigo: string;
  asesoriaId: string;
  procesoArea: string;
  tipo: 'No conformidad' | 'Observación' | 'Oportunidad de mejora';
  severidad: 'Crítica' | 'Mayor' | 'Menor';
  descripcionIncumplimiento: string;
  causaRaiz: string;
  accionPropuesta: string;
  responsable: string;
  fechaDeteccion: string;
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface AccionMejoramiento {
  id: string;
  codigo: string;
  asesoriaId: string;
  hallazgoId?: string;
  tipoAccion: 'Correctiva' | 'Preventiva' | 'De mejora';
  descripcion: string;
  responsable: string;
  fechaInicio: string;
  fechaCumplimiento: string;
  verificacionEficacia: string;
  estado: EstadoEtapa;
  esDemostracion: boolean;
}

export interface DocumentoCalidad {
  id: string;
  codigo: string;
  titulo: string;
  tipo: 'Procedimiento' | 'Formato' | 'Registro' | 'Instructivo' | 'Manual';
  procesoAsociado: string;
  version: string;
  fechaVigencia: string;
  responsable: string;
  archivoNombre: string;
  archivoTamano: string;
  archivoDataUrl?: string;
  estado: 'Vigente' | 'En revisión' | 'Obsoleto';
  esDemostracion: boolean;
}

export interface NormaRequisito {
  id: string;
  codigo: string;
  titulo: string;
  categoria: 'Técnica' | 'Legal';
  entidadEmisora: string;
  fuenteReferencia: string;
  procesosAplicables: string[];
  requisitoClave: string;
  estadoValidacion: 'Validada' | 'En revisión' | 'Pendiente';
  fechaValidacion: string;
  esDemostracion: boolean;
}

export interface UsuarioQM {
  id: string;
  nombre: string;
  usuarioLogin?: string;
  claveAcceso?: string;
  cargo: string;
  area: string;
  rol: RolQM;
  email: string;
  activo: boolean;
  esDemostracion: boolean;
}

export interface HistorialCambio {
  id: string;
  fechaHora: string;
  modulo: ModuloQM;
  entidad: string;
  entidadId: string;
  accion: string;
  detalle: string;
  usuario: string;
  rol: RolQM;
}

export type EstadoVigenciaNorma = 'Pendiente de validación' | 'En revisión' | 'Validada';
export type EstadoPasoProceso = 'Pendiente' | 'En proceso' | 'Completada';

export interface PasoCaracterizacion {
  id: string;
  orden: number;
  cicloPHVA: 'Planear' | 'Hacer' | 'Verificar' | 'Actuar';
  etapaFlujoAsesoria: NombreEtapaFlujo;
  nombre: string;
  descripcion: string;
  responsable: string;
  proveedor: string;
  entrada: string;
  salida: string;
  cliente: string;
  registroControl: string;
  estado: EstadoPasoProceso;
}

export interface NormaTecnicaCaracterizacion {
  id: string;
  codigo: string;
  nombre: string;
  entidadEmisora: string;
  anioEdicion: string;
  alcance: string;
  criteriosCumplimiento?: string;
  fuenteConsulta: string;
  estadoVigencia: EstadoVigenciaNorma;
  vinculadaNormaId?: string;
}

export interface NormaLegalCaracterizacion {
  id: string;
  norma: string;
  entidadEmisora: string;
  anio: string;
  requisitosRelacionados: string;
  evidenciaCumplimiento?: string;
  fuenteVerificable: string;
  estadoVigencia: EstadoVigenciaNorma;
  vinculadaNormaId?: string;
}

export interface IndicadorCaracterizacion {
  id: string;
  nombre: string;
  formula: string;
  meta: string;
  frecuencia: string;
  responsable: string;
}

export interface RiesgoProcesoCaracterizacion {
  id: string;
  codigo: string;
  descripcion: string;
  causaPotencial: string;
  nivel: 'Alto' | 'Medio' | 'Bajo';
  controlExistente: string;
  responsable: string;
  hallazgoVinculadoId?: string;
}

export interface RecursosCaracterizacion {
  humanos: string[];
  tecnologicos: string[];
  infraestructuraEquipos: string[];
  informacion: string[];
  ambienteTrabajo: string[];
}

export interface AprobacionCaracterizacion {
  rol: string;
  nombre: string;
  fecha: string;
}

export interface VersionProcesoQM {
  id: string;
  version: string;
  fechaHora: string;
  publicadoPor: string;
  rolPublicador: RolQM;
  resumenConsolidado: string;
  actividadesCompletadas: number;
  totalActividades: number;
  normasValidadas: number;
  totalNormas: number;
  asesoriasCerradas: number;
  totalAsesorias: number;
}

export interface CaracterizacionProcesoQM {
  id: string;
  codigoProceso: string;
  nombreProceso: string;
  cargoResponsableCodigo: string;
  cargoResponsableNombre: string;
  tipoProceso: 'Estratégico' | 'Misional' | 'Apoyo' | 'Evaluación y Control';
  version: string;
  fechaActualizacion: string;
  objetivo: string;
  importanciaTAPASEL: string;
  alcanceInicio: string;
  alcanceFin: string;
  responsable: string;
  participantes: string;
  proveedores: string[];
  entradas: string[];
  actividades: PasoCaracterizacion[];
  salidas: string[];
  clientes: string[];
  recursos: RecursosCaracterizacion;
  documentosRegistros: string[];
  indicadores: IndicadorCaracterizacion[];
  riesgos: RiesgoProcesoCaracterizacion[];
  normasTecnicas: NormaTecnicaCaracterizacion[];
  normasLegales: NormaLegalCaracterizacion[];
  elaboradoPor: AprobacionCaracterizacion;
  revisadoPor: AprobacionCaracterizacion;
  aprobadoPor: AprobacionCaracterizacion;
}

export interface TAPASELQMState {
  autenticado: boolean;
  usuarioActivoId: string;
  estadoProceso: EstadoProcesoPublicacion;
  ultimoGuardadoAt?: string;
  versionesPublicadas: VersionProcesoQM[];
  caracterizacion: CaracterizacionProcesoQM;
  asesorias: AsesoriaCalidad[];
  diagnosticos: DiagnosticoProceso[];
  actividades: ActividadPlanificada[];
  ejecuciones: EvidenciaAsesoria[];
  compromisos: CompromisoSeguimiento[];
  hallazgos: HallazgoCalidad[];
  planesMejora: AccionMejoramiento[];
  documentos: DocumentoCalidad[];
  normas: NormaRequisito[];
  usuarios: UsuarioQM[];
  historial: HistorialCambio[];
}
