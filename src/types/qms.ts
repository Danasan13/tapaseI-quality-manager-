export type Entorno = 'MANIFESTACIÓN' | 'PRODUCCION';

export type RolUsuario =
  | 'Administrador del sistema'
  | 'Resp. Calidad'
  | 'Inspector'
  | 'Ingeniería'
  | 'Producción'
  | 'Compras / Almacén'
  | 'Auditor/Cliente';

export type EstadoTablero =
  | 'Pedido recibido'
  | 'Requisitos en revisión'
  | 'Plan de inspección aprobado'
  | 'En fabricación'
  | 'Inspección en proceso'
  | 'Pendiente de pruebas finales'
  | 'No conforme / en contención'
  | 'Pendiente de reinspección'
  | 'Pendiente de liberación'
  | 'Liberado'
  | 'Entregado';

export type ModuloSistema =
  | 'ficha_proceso'
  | 'tablero'
  | 'consola'
  | 'normativa'
  | 'metrologia'
  | 'no_conformidades'
  | 'auditoria'
  | 'configuracion';

export interface JobPositionBackup {
  id: string;
  code: string;
  title: string;
  department: string;
  reportsTo: string;
  associatedProcessCategory: string;
  associatedProcessName: string;
  roleType: string;
  objective: string;
  education: string;
  experience: string;
  responsibilities: string[];
  competencies: string[];
}

export interface ActivityBackup {
  id: string;
  number: number;
  stage: 'Planear' | 'Hacer' | 'Verificar' | 'Actuar' | string;
  name: string;
  description?: string;
  procedureDescription?: string;
  stepType?: 'operation' | 'decision' | 'document' | string;
  decisionCriteria?: string;
  supplier: string;
  inputs: string;
  outputs: string;
  customer: string;
  responsibleRole: string;
}

export interface MeasurementControlBackup {
  id: string;
  activityId?: string;
  activityName: string;
  variableToControl: string;
  specification: string;
  acceptanceCriteria: string;
  inspectorRole: string;
  inspectionRecord: string;
  contingencyAction: string;
}

export interface ProcessBackup {
  id: string;
  code: string;
  version: string;
  pageInfo: string;
  name: string;
  category: string;
  leaderRole: string;
  participants: string;
  objective: string;
  productOrService: string;
  scopeStart: string;
  scopeEnd: string;
  legalAndTechnicalNorms: string[];
  technologicalResources: string[];
  informationResources: string[];
  humanResources: string[];
  requiredFormats: string[];
  indicators: {
    id: string;
    name: string;
    formula: string;
    target: string;
    frequency: string;
    responsible: string;
  }[];
  infrastructureAndEquipment: string[];
  workEnvironment: string[];
  activities: ActivityBackup[];
  measurementPlan: MeasurementControlBackup[];
  approvals: {
    elaboratedBy: { name: string; role: string; date: string; signature: string };
    reviewedBy: { name: string; role: string; date: string; signature: string };
    approvedBy: { name: string; role: string; date: string; signature: string };
  };
  createdAt: string;
  updatedAt: string;
  currentProcedureSummary?: string;
  globalInputs?: string[];
}

export interface BackupCaracterizacion {
  organization: {
    name: string;
    nit: string;
    mission: string;
    vision: string;
    values: string[];
    policies: string[];
    representativeName: string;
    sector: string;
  };
  processes: ProcessBackup[];
  jobPositions: JobPositionBackup[];
}

export interface UsuarioSistema {
  id: string;
  nombre: string;
  cargo: string;
  rol: RolUsuario;
  email: string;
  activo: boolean;
  ordenesAutorizadasIds?: string[];
}

export interface PaisMercado {
  id: string;
  codigo: string;
  nombre: string;
  region: string;
  activo: boolean;
}

export interface FamiliaProducto {
  id: string;
  codigo: string;
  nombre: string;
  tensionNominal: string;
  descripcion: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type EstadoNorma = 'Borrador' | 'Aprobada / Vigente' | 'Obsoleta';

export interface NormaAplicable {
  id: string;
  codigo: string;
  titulo: string;
  entidadEmisora: string;
  edicionAnio: string;
  alcance: string;
  fuenteUrl: string;
  paisId: string;
  familiaIds: string[];
  estado: EstadoNorma;
  aprobadoPor: string;
  fechaAprobacion?: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type EtapaInspeccion = 'Recepción' | 'Proceso' | 'Final';

export interface PuntoControlITP {
  id: string;
  codigo: string;
  etapa: EtapaInspeccion;
  descripcion: string;
  criterioAceptacion: string;
  tipoMedicion: 'Atributo' | 'Numérico';
  unidad?: string;
  toleranciaMin?: number;
  toleranciaMax?: number;
  obligatorio: boolean;
  requiereInstrumento: boolean;
  normaRefId?: string;
}

export interface PlanInspeccion {
  id: string;
  codigo: string;
  nombre: string;
  familiaId: string;
  version: string;
  estado: 'Borrador' | 'Aprobado' | 'Obsoleto';
  aprobadoPor?: string;
  fechaAprobacion?: string;
  puntosControl: PuntoControlITP[];
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export interface OrdenFabricacion {
  id: string;
  numeroOF: string;
  cliente: string;
  nitCliente: string;
  paisId: string | null;
  familiaId: string;
  descripcionProyecto: string;
  fechaEntregaCompromiso: string;
  costoInternoCOP: number;
  autorizadoCliente: boolean;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export interface TableroElectrico {
  id: string;
  ordenId: string;
  numeroOF: string;
  numeroSerie: string;
  lote: string;
  nombreTablero: string;
  familiaId: string;
  planInspeccionId: string;
  estado: EstadoTablero;
  conExcepcion: boolean;
  justificacionExcepcion?: string;
  referenciaConcesion?: string;
  autorizadoPor?: string;
  fechaLiberacion?: string;
  comentariosInternosProduccion: string;
  autorizadoCliente: boolean;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type EstadoPlano = 'Borrador' | 'En vigor' | 'Obsoleto';

export interface RequisitoYPlano {
  id: string;
  tableroId: string;
  codigoPlano: string;
  titulo: string;
  tipo: 'Eléctrico' | 'Mecánico' | 'Unifilar' | 'Disposición General';
  revision: string;
  estado: EstadoPlano;
  archivoRef: string;
  aprobadoPor?: string;
  fechaAprobacion?: string;
  notasCambio?: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export interface RecepcionMaterial {
  id: string;
  tableroId: string;
  componente: string;
  referenciaFabricante: string;
  lote: string;
  proveedorInterno: string;
  certificadoRef: string;
  cantidad: number;
  resultado: 'Conforme' | 'No conforme' | 'Cuarentena';
  inspectorId: string;
  inspectorNombre: string;
  fechaInspeccion: string;
  observaciones: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type EstadoEquipo = 'Vigente' | 'Próximo a vencer' | 'Vencido' | 'Fuera de servicio / Bloqueado';

export interface EquipoMedicion {
  id: string;
  codigo: string;
  nombre: string;
  tipo: string;
  marcaModelo: string;
  numeroSerie: string;
  certificadoCalibracion: string;
  fechaCalibracion: string;
  fechaVencimiento: string;
  bloqueadoManual: boolean;
  motivoBloqueo?: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type ResultadoEvaluacion = 'De acuerdo a' | 'No conforme' | 'N / A';

export interface EvidenciaAdjunta {
  id: string;
  nombre: string;
  tipo: 'image' | 'document';
  dataUrl: string;
  fecha: string;
}

export interface EjecucionInspeccion {
  id: string;
  tableroId: string;
  numeroSerie: string;
  lote: string;
  etapa: 'Proceso' | 'Final';
  puntoControlId: string;
  puntoCodigo: string;
  puntoDescripcion: string;
  criterioAceptacion: string;
  componenteId?: string;
  planoId: string;
  codigoPlano: string;
  revisionPlano: string;
  requisitoNormaId: string;
  inspectorId: string;
  inspectorNombre: string;
  resultado: ResultadoEvaluacion;
  valorMedido?: number;
  unidad?: string;
  toleranciaMin?: number;
  toleranciaMax?: number;
  instrumentoId?: string;
  instrumentoCodigo?: string;
  instrumentoFechaCalibracion?: string;
  evidencias: EvidenciaAdjunta[];
  observaciones: string;
  bloqueado: boolean;
  reinspeccionDeId?: string;
  horaCierre: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export type EstadoNC =
  | 'Abierta'
  | 'En contención'
  | 'En retrabajo'
  | 'Pendiente de reinspección'
  | 'Cerrada';

export type DisposicionNC = 'Pendiente' | 'Retrabajo' | 'Concesión' | 'Rechazo';

export interface NoConformidad {
  id: string;
  codigoNC: string;
  tableroId: string;
  ejecucionOrigenId?: string;
  etapaDeteccion: string;
  descripcionHallazgo: string;
  severidad: 'Crítica' | 'Mayor' | 'Menor';
  contencionInmediata: string;
  causaRaiz: string;
  disposicion: DisposicionNC;
  planRetrabajo: string;
  accionCorrectivaCAPA: string;
  responsable: string;
  estado: EstadoNC;
  fechaCierre?: string;
  cerradoPor?: string;
  entorno: Entorno;
  creadoPor: string;
  fechaCreacion: string;
}

export interface DocumentoDossier {
  id: string;
  nombre: string;
  codigoFormato: string;
  obligatorio: boolean;
  aprobado: boolean;
  archivoRef: string;
  fechaAprobacion?: string;
  aprobadoPor?: string;
}

export interface DossierYLiberacion {
  tableroId: string;
  checklistDocumentos: DocumentoDossier[];
  liberadoPor?: string;
  fechaLiberacion?: string;
  esExcepcion: boolean;
  justificacionExcepcion?: string;
  referenciaConcesion?: string;
  avalIngenieria?: string;
  firmaCalidad?: string;
  entorno: Entorno;
}

export interface BitacoraAuditoria {
  id: string;
  entidadTipo: string;
  entidadId: string;
  tableroId?: string;
  ordenId?: string;
  usuario: string;
  rol: RolUsuario;
  accion: string;
  detalleAntes: string;
  detalleDespues: string;
  timestamp: string;
  entorno: Entorno;
}

export interface CaracterizacionProceso {
  id: string;
  code: string;
  name: string;
  category: string;
  leaderRole: string;
  objective: string;
  legalAndTechnicalNorms: string[];
  requiredFormats: string[];
  indicators: {
    id: string;
    name: string;
    formula: string;
    target: string;
    frequency: string;
  }[];
}

export interface QMSState {
  entornoActivo: Entorno;
  usuarioActivoId: string;
  usuarios: UsuarioSistema[];
  paises: PaisMercado[];
  familias: FamiliaProducto[];
  normas: NormaAplicable[];
  planesInspeccion: PlanInspeccion[];
  ordenes: OrdenFabricacion[];
  tableros: TableroElectrico[];
  requisitosPlanos: RequisitoYPlano[];
  recepcionesMaterial: RecepcionMaterial[];
  equiposMedicion: EquipoMedicion[];
  ejecuciones: EjecucionInspeccion[];
  noConformidades: NoConformidad[];
  dossiers: DossierYLiberacion[];
  bitacora: BitacoraAuditoria[];
}
