import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  BookCheck,
  CheckCircle2,
  ClipboardList,
  Edit3,
  ExternalLink,
  FileText,
  Layers,
  Link2,
  Plus,
  Printer,
  Save,
  Scale,
  ShieldAlert,
  Target,
  Trash2,
  X,
} from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import {
  CaracterizacionProcesoQM,
  ETAPAS_FLUJO_ASESORIA,
  EstadoPasoProceso,
  EstadoVigenciaNorma,
  IndicadorCaracterizacion,
  ModuloQM,
  NormaLegalCaracterizacion,
  NormaRequisito,
  NormaTecnicaCaracterizacion,
  PasoCaracterizacion,
  RiesgoProcesoCaracterizacion,
  SeccionCaracterizacion,
  TAPASELQMState,
} from '../../types/qm';
import { esEstadoFinal, getPermisosEfectivosQM, QM_TODAY } from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface CaracterizacionProcesoViewProps {
  state: TAPASELQMState;
  seccionActiva?: SeccionCaracterizacion;
  onChangeSeccion?: (sec: SeccionCaracterizacion) => void;
  onUpdateCaracterizacion: (
    updated: CaracterizacionProcesoQM,
    detalleHistorial: string
  ) => void;
  onOpenPrintModal: () => void;
  onOpenLogin?: () => void;
  onNuevaRevisionBorrador?: () => void;
  onNavigateModulo: (
    modulo: ModuloQM,
    options?: {
      asesoriaId?: string;
      crearAsesoriaParaProceso?: string;
    }
  ) => void;
  onSyncNormaToMatriz: (norma: Omit<NormaRequisito, 'id' | 'esDemostracion'>) => string;
}

const SECCIONES: { id: SeccionCaracterizacion; numero: string; titulo: string }[] = [
  { id: 'identificacion', numero: '01', titulo: 'Identificación' },
  { id: 'objetivo', numero: '02', titulo: 'Objetivo e importancia' },
  { id: 'actividades', numero: '03', titulo: 'Pasos y actividades' },
  { id: 'normas_tecnicas', numero: '04', titulo: 'Normas técnicas' },
  { id: 'normas_legales', numero: '05', titulo: 'Normas legales' },
  { id: 'ficha_final', numero: '06', titulo: 'Ficha final y PDF' },
];

const ESTADOS_VIGENCIA: EstadoVigenciaNorma[] = [
  'Pendiente de validación',
  'En revisión',
  'Validada',
];

const ESTADOS_PASO: EstadoPasoProceso[] = ['Pendiente', 'En proceso', 'Completada'];

function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function normalizarCampo(valor: string): string {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : 'Pendiente de validación';
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export const CaracterizacionProcesoView: React.FC<CaracterizacionProcesoViewProps> = ({
  state,
  seccionActiva,
  onChangeSeccion,
  onUpdateCaracterizacion,
  onOpenPrintModal,
  onOpenLogin,
  onNuevaRevisionBorrador,
  onNavigateModulo,
  onSyncNormaToMatriz,
}) => {
  const usuarioActivo =
    state.usuarios.find((u) => u.id === state.usuarioActivoId) || state.usuarios[0];
  const permisos = getPermisosEfectivosQM(state);
  const puedeEditar = permisos.editarCaracterizacion;
  const car = state.caracterizacion;

  const [localSeccion, setLocalSeccion] = useState<SeccionCaracterizacion>('identificacion');
  const seccion = seccionActiva ?? localSeccion;
  const setSeccion = (next: SeccionCaracterizacion) => {
    setLocalSeccion(next);
    onChangeSeccion?.(next);
  };
  const [feedback, setFeedback] = useState<string | null>(null);

  // Edit mode states for Identification & Objective
  const [editIdent, setEditIdent] = useState(false);
  const [formIdent, setFormIdent] = useState({
    codigoProceso: car.codigoProceso,
    nombreProceso: car.nombreProceso,
    tipoProceso: car.tipoProceso,
    version: car.version,
    cargoResponsableCodigo: car.cargoResponsableCodigo,
    cargoResponsableNombre: car.cargoResponsableNombre,
    responsable: car.responsable,
    participantes: car.participantes,
  });

  const [editObj, setEditObj] = useState(false);
  const [formObj, setFormObj] = useState({
    objetivo: car.objetivo,
    importanciaTAPASEL: car.importanciaTAPASEL,
    alcanceInicio: car.alcanceInicio,
    alcanceFin: car.alcanceFin,
  });

  // Activity form & filter
  const [filtroPHVA, setFiltroPHVA] = useState<'Todos' | PasoCaracterizacion['cicloPHVA']>('Todos');
  const [showActForm, setShowActForm] = useState(false);
  const [editActId, setEditActId] = useState<string | null>(null);
  const [actForm, setActForm] = useState<Omit<PasoCaracterizacion, 'id' | 'orden'>>({
    cicloPHVA: 'Planear',
    etapaFlujoAsesoria: ETAPAS_FLUJO_ASESORIA[0],
    nombre: '',
    descripcion: '',
    responsable: 'Asesor de Calidad (TAP-AL-002)',
    proveedor: '',
    entrada: '',
    salida: '',
    cliente: '',
    registroControl: '',
    estado: 'Pendiente',
  });

  // Technical norm form
  const [showNtForm, setShowNtForm] = useState(false);
  const [editNtId, setEditNtId] = useState<string | null>(null);
  const [ntForm, setNtForm] = useState<Omit<NormaTecnicaCaracterizacion, 'id'>>({
    codigo: '',
    nombre: '',
    entidadEmisora: '',
    anioEdicion: '',
    alcance: '',
    criteriosCumplimiento: '',
    fuenteConsulta: '',
    estadoVigencia: 'Pendiente de validación',
  });

  // Legal norm form
  const [showNlForm, setShowNlForm] = useState(false);
  const [editNlId, setEditNlId] = useState<string | null>(null);
  const [nlForm, setNlForm] = useState<Omit<NormaLegalCaracterizacion, 'id'>>({
    norma: '',
    entidadEmisora: '',
    anio: '',
    requisitosRelacionados: '',
    evidenciaCumplimiento: '',
    fuenteVerificable: '',
    estadoVigencia: 'Pendiente de validación',
  });

  // Ficha Final inline editors (SIPOC, Recursos, Documentos, Indicadores, Riesgos, Aprobaciones)
  const [editFichaBlock, setEditFichaBlock] = useState<
    null | 'sipoc' | 'recursos' | 'documentos' | 'aprobaciones'
  >(null);
  const [sipocText, setSipocText] = useState({
    proveedores: car.proveedores.join('\n'),
    entradas: car.entradas.join('\n'),
    salidas: car.salidas.join('\n'),
    clientes: car.clientes.join('\n'),
  });
  const [recursosText, setRecursosText] = useState({
    humanos: car.recursos.humanos.join('\n'),
    tecnologicos: car.recursos.tecnologicos.join('\n'),
    infraestructuraEquipos: car.recursos.infraestructuraEquipos.join('\n'),
    informacion: car.recursos.informacion.join('\n'),
    ambienteTrabajo: car.recursos.ambienteTrabajo.join('\n'),
  });
  const [docsText, setDocsText] = useState(car.documentosRegistros.join('\n'));
  const [aprobForm, setAprobForm] = useState({
    elaboradoPor: { ...car.elaboradoPor },
    revisadoPor: { ...car.revisadoPor },
    aprobadoPor: { ...car.aprobadoPor },
  });

  // Indicator & Risk modals inside Ficha Final
  const [showIndForm, setShowIndForm] = useState(false);
  const [editIndId, setEditIndId] = useState<string | null>(null);
  const [indForm, setIndForm] = useState<Omit<IndicadorCaracterizacion, 'id'>>({
    nombre: '',
    formula: '',
    meta: '',
    frecuencia: 'Mensual',
    responsable: 'Asesor de Calidad (TAP-AL-002)',
  });

  const [showRiesgoForm, setShowRiesgoForm] = useState(false);
  const [editRiesgoId, setEditRiesgoId] = useState<string | null>(null);
  const [riesgoForm, setRiesgoForm] = useState<Omit<RiesgoProcesoCaracterizacion, 'id'>>({
    codigo: '',
    descripcion: '',
    causaPotencial: '',
    nivel: 'Medio',
    controlExistente: '',
    responsable: 'Asesor de Calidad (TAP-AL-002)',
    hallazgoVinculadoId: '',
  });

  const notify = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 4000);
  };

  // Live operational metrics linked from TAPASELQMState
  const liveMetrics = useMemo(() => {
    const totalAse = state.asesorias.length;
    const cerradasAse = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
    const pctAse = totalAse > 0 ? Math.round((cerradasAse / totalAse) * 100) : 0;

    const totalAct = state.actividades.length;
    const cerradasAct = state.actividades.filter((a) => esEstadoFinal(a.estado)).length;
    const pctAct = totalAct > 0 ? Math.round((cerradasAct / totalAct) * 100) : 0;

    const totalCapa = state.planesMejora.length;
    const cerradosCapa = state.planesMejora.filter((p) => esEstadoFinal(p.estado)).length;
    const pctCapa = totalCapa > 0 ? Math.round((cerradosCapa / totalCapa) * 100) : 0;

    const promDiag =
      state.diagnosticos.length > 0
        ? Math.round(
            state.diagnosticos.reduce((acc, d) => acc + d.nivelCumplimiento, 0) /
              state.diagnosticos.length
          )
        : 0;

    const normasPendientesValidacion =
      car.normasTecnicas.filter((n) => n.estadoVigencia === 'Pendiente de validación').length +
      car.normasLegales.filter((n) => n.estadoVigencia === 'Pendiente de validación').length;

    return {
      totalAse,
      cerradasAse,
      pctAse,
      totalAct,
      cerradasAct,
      pctAct,
      totalCapa,
      cerradosCapa,
      pctCapa,
      promDiag,
      normasPendientesValidacion,
    };
  }, [state, car.normasTecnicas, car.normasLegales]);

  // Handlers
  const saveIdentificacion = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        codigoProceso: normalizarCampo(formIdent.codigoProceso),
        nombreProceso: normalizarCampo(formIdent.nombreProceso),
        tipoProceso: formIdent.tipoProceso,
        version: normalizarCampo(formIdent.version),
        cargoResponsableCodigo: normalizarCampo(formIdent.cargoResponsableCodigo),
        cargoResponsableNombre: normalizarCampo(formIdent.cargoResponsableNombre),
        responsable: normalizarCampo(formIdent.responsable),
        participantes: normalizarCampo(formIdent.participantes),
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó identificación, código, tipo y responsable del proceso.'
    );
    setEditIdent(false);
    notify('Identificación del proceso actualizada y registrada en trazabilidad.');
  };

  const saveObjetivo = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        objetivo: normalizarCampo(formObj.objetivo),
        importanciaTAPASEL: normalizarCampo(formObj.importanciaTAPASEL),
        alcanceInicio: normalizarCampo(formObj.alcanceInicio),
        alcanceFin: normalizarCampo(formObj.alcanceFin),
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó objetivo, importancia para TAPASEL S.A.S. y alcance del proceso.'
    );
    setEditObj(false);
    notify('Objetivo, importancia corporativa y alcance actualizados.');
  };

  const openNewAct = () => {
    setEditActId(null);
    setActForm({
      cicloPHVA: 'Planear',
      etapaFlujoAsesoria: ETAPAS_FLUJO_ASESORIA[0],
      nombre: '',
      descripcion: '',
      responsable: car.responsable,
      proveedor: '',
      entrada: '',
      salida: '',
      cliente: '',
      registroControl: '',
      estado: 'Pendiente',
    });
    setShowActForm(true);
  };

  const openEditAct = (act: PasoCaracterizacion) => {
    setEditActId(act.id);
    setActForm({
      cicloPHVA: act.cicloPHVA,
      etapaFlujoAsesoria: act.etapaFlujoAsesoria,
      nombre: act.nombre,
      descripcion: act.descripcion,
      responsable: act.responsable,
      proveedor: act.proveedor,
      entrada: act.entrada,
      salida: act.salida,
      cliente: act.cliente,
      registroControl: act.registroControl,
      estado: act.estado || 'Pendiente',
    });
    setShowActForm(true);
  };

  const saveActividad = (e: React.FormEvent) => {
    e.preventDefault();
    if (!actForm.nombre.trim() || !actForm.descripcion.trim()) return;
    let nextActs: PasoCaracterizacion[];
    if (editActId) {
      nextActs = car.actividades.map((a) =>
        a.id === editActId
          ? {
              ...a,
              ...actForm,
              proveedor: normalizarCampo(actForm.proveedor),
              entrada: normalizarCampo(actForm.entrada),
              salida: normalizarCampo(actForm.salida),
              cliente: normalizarCampo(actForm.cliente),
              registroControl: normalizarCampo(actForm.registroControl),
              estado: actForm.estado || 'Pendiente',
            }
          : a
      );
    } else {
      const nuevo: PasoCaracterizacion = {
        id: `paso-${Date.now()}`,
        orden: car.actividades.length + 1,
        ...actForm,
        proveedor: normalizarCampo(actForm.proveedor),
        entrada: normalizarCampo(actForm.entrada),
        salida: normalizarCampo(actForm.salida),
        cliente: normalizarCampo(actForm.cliente),
        registroControl: normalizarCampo(actForm.registroControl),
        estado: actForm.estado || 'Pendiente',
      };
      nextActs = [...car.actividades, nuevo];
    }
    onUpdateCaracterizacion(
      { ...car, actividades: nextActs, fechaActualizacion: QM_TODAY },
      editActId
        ? `Editó paso operativo: ${actForm.nombre}`
        : `Agregó paso operativo: ${actForm.nombre}`
    );
    setShowActForm(false);
    notify('Secuencia de actividades actualizada.');
  };

  const changeActividadEstado = (id: string, nuevoEstado: EstadoPasoProceso) => {
    if (!puedeEditar) return;
    const nextActs = car.actividades.map((a) =>
      a.id === id ? { ...a, estado: nuevoEstado } : a
    );
    const target = car.actividades.find((a) => a.id === id);
    onUpdateCaracterizacion(
      { ...car, actividades: nextActs, fechaActualizacion: QM_TODAY },
      `Cambió estado del paso ${target?.orden || ''} (${target?.nombre || id}) a ${nuevoEstado}.`
    );
    notify(`Estado de actividad actualizado a "${nuevoEstado}".`);
  };

  const moveActividad = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= car.actividades.length) return;
    const copy = [...car.actividades];
    const [item] = copy.splice(index, 1);
    copy.splice(target, 0, item);
    const renumbered = copy.map((a, idx) => ({ ...a, orden: idx + 1 }));
    onUpdateCaracterizacion(
      { ...car, actividades: renumbered, fechaActualizacion: QM_TODAY },
      `Reordenó secuencia lógica de actividades (${item.nombre}).`
    );
  };

  const deleteActividad = (id: string) => {
    const filtered = car.actividades
      .filter((a) => a.id !== id)
      .map((a, idx) => ({ ...a, orden: idx + 1 }));
    onUpdateCaracterizacion(
      { ...car, actividades: filtered, fechaActualizacion: QM_TODAY },
      'Eliminó un paso de la secuencia de actividades.'
    );
  };

  // Technical Norms CRUD
  const openNewNt = () => {
    setEditNtId(null);
    setNtForm({
      codigo: '',
      nombre: '',
      entidadEmisora: '',
      anioEdicion: '',
      alcance: '',
      criteriosCumplimiento: '',
      fuenteConsulta: '',
      estadoVigencia: 'Pendiente de validación',
    });
    setShowNtForm(true);
  };

  const openEditNt = (nt: NormaTecnicaCaracterizacion) => {
    setEditNtId(nt.id);
    setNtForm({
      codigo: nt.codigo,
      nombre: nt.nombre,
      entidadEmisora: nt.entidadEmisora,
      anioEdicion: nt.anioEdicion,
      alcance: nt.alcance,
      criteriosCumplimiento: nt.criteriosCumplimiento || '',
      fuenteConsulta: nt.fuenteConsulta,
      estadoVigencia: nt.estadoVigencia,
      vinculadaNormaId: nt.vinculadaNormaId,
    });
    setShowNtForm(true);
  };

  const saveNormaTecnica = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: Omit<NormaTecnicaCaracterizacion, 'id'> = {
      codigo: normalizarCampo(ntForm.codigo),
      nombre: normalizarCampo(ntForm.nombre),
      entidadEmisora: normalizarCampo(ntForm.entidadEmisora),
      anioEdicion: normalizarCampo(ntForm.anioEdicion),
      alcance: normalizarCampo(ntForm.alcance),
      criteriosCumplimiento: normalizarCampo(ntForm.criteriosCumplimiento || ''),
      fuenteConsulta: normalizarCampo(ntForm.fuenteConsulta),
      estadoVigencia: ntForm.estadoVigencia,
      vinculadaNormaId: ntForm.vinculadaNormaId,
    };
    const next = editNtId
      ? car.normasTecnicas.map((n) => (n.id === editNtId ? { ...n, ...cleaned } : n))
      : [...car.normasTecnicas, { id: `nt-${Date.now()}`, ...cleaned }];
    onUpdateCaracterizacion(
      { ...car, normasTecnicas: next, fechaActualizacion: QM_TODAY },
      `${editNtId ? 'Actualizó' : 'Registró'} norma técnica: ${cleaned.codigo}`
    );
    setShowNtForm(false);
    notify(`Norma técnica ${cleaned.codigo} guardada.`);
  };

  const syncTecnicaToMatriz = (nt: NormaTecnicaCaracterizacion) => {
    const newId = onSyncNormaToMatriz({
      codigo: nt.codigo,
      titulo: nt.nombre,
      categoria: 'Técnica',
      entidadEmisora: nt.entidadEmisora,
      fuenteReferencia: nt.fuenteConsulta,
      procesosAplicables: [car.codigoProceso],
      requisitoClave: `${nt.alcance} (Año/edición: ${nt.anioEdicion})`,
      estadoValidacion:
        nt.estadoVigencia === 'Validada'
          ? 'Validada'
          : nt.estadoVigencia === 'En revisión'
          ? 'En revisión'
          : 'Pendiente',
      fechaValidacion: QM_TODAY,
    });
    onUpdateCaracterizacion(
      {
        ...car,
        normasTecnicas: car.normasTecnicas.map((item) =>
          item.id === nt.id ? { ...item, vinculadaNormaId: newId } : item
        ),
      },
      `Sincronizó norma técnica ${nt.codigo} con el módulo Normas y requisitos.`
    );
    notify(`Norma técnica ${nt.codigo} vinculada en Normas y requisitos.`);
  };

  // Legal Norms CRUD
  const openNewNl = () => {
    setEditNlId(null);
    setNlForm({
      norma: '',
      entidadEmisora: '',
      anio: '',
      requisitosRelacionados: '',
      evidenciaCumplimiento: '',
      fuenteVerificable: '',
      estadoVigencia: 'Pendiente de validación',
    });
    setShowNlForm(true);
  };

  const openEditNl = (nl: NormaLegalCaracterizacion) => {
    setEditNlId(nl.id);
    setNlForm({
      norma: nl.norma,
      entidadEmisora: nl.entidadEmisora,
      anio: nl.anio,
      requisitosRelacionados: nl.requisitosRelacionados,
      evidenciaCumplimiento: nl.evidenciaCumplimiento || '',
      fuenteVerificable: nl.fuenteVerificable,
      estadoVigencia: nl.estadoVigencia,
      vinculadaNormaId: nl.vinculadaNormaId,
    });
    setShowNlForm(true);
  };

  const saveNormaLegal = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: Omit<NormaLegalCaracterizacion, 'id'> = {
      norma: normalizarCampo(nlForm.norma),
      entidadEmisora: normalizarCampo(nlForm.entidadEmisora),
      anio: normalizarCampo(nlForm.anio),
      requisitosRelacionados: normalizarCampo(nlForm.requisitosRelacionados),
      evidenciaCumplimiento: normalizarCampo(nlForm.evidenciaCumplimiento || ''),
      fuenteVerificable: normalizarCampo(nlForm.fuenteVerificable),
      estadoVigencia: nlForm.estadoVigencia,
      vinculadaNormaId: nlForm.vinculadaNormaId,
    };
    const next = editNlId
      ? car.normasLegales.map((n) => (n.id === editNlId ? { ...n, ...cleaned } : n))
      : [...car.normasLegales, { id: `nl-${Date.now()}`, ...cleaned }];
    onUpdateCaracterizacion(
      { ...car, normasLegales: next, fechaActualizacion: QM_TODAY },
      `${editNlId ? 'Actualizó' : 'Registró'} norma legal: ${cleaned.norma}`
    );
    setShowNlForm(false);
    notify(`Norma legal guardada.`);
  };

  const syncLegalToMatriz = (nl: NormaLegalCaracterizacion) => {
    const newId = onSyncNormaToMatriz({
      codigo: nl.norma,
      titulo: nl.norma,
      categoria: 'Legal',
      entidadEmisora: nl.entidadEmisora,
      fuenteReferencia: nl.fuenteVerificable,
      procesosAplicables: [car.codigoProceso],
      requisitoClave: `${nl.requisitosRelacionados} (Año: ${nl.anio})`,
      estadoValidacion:
        nl.estadoVigencia === 'Validada'
          ? 'Validada'
          : nl.estadoVigencia === 'En revisión'
          ? 'En revisión'
          : 'Pendiente',
      fechaValidacion: QM_TODAY,
    });
    onUpdateCaracterizacion(
      {
        ...car,
        normasLegales: car.normasLegales.map((item) =>
          item.id === nl.id ? { ...item, vinculadaNormaId: newId } : item
        ),
      },
      `Sincronizó norma legal ${nl.norma} con el módulo Normas y requisitos.`
    );
    notify(`Norma legal vinculada en Normas y requisitos.`);
  };

  // Ficha Final Block Saves
  const saveSipoc = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        proveedores: splitLines(sipocText.proveedores),
        entradas: splitLines(sipocText.entradas),
        salidas: splitLines(sipocText.salidas),
        clientes: splitLines(sipocText.clientes),
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó Proveedores, Entradas, Salidas y Clientes en Ficha Final.'
    );
    setEditFichaBlock(null);
    notify('Bloque SIPOC de la Ficha Final guardado.');
  };

  const saveRecursos = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        recursos: {
          humanos: splitLines(recursosText.humanos),
          tecnologicos: splitLines(recursosText.tecnologicos),
          infraestructuraEquipos: splitLines(recursosText.infraestructuraEquipos),
          informacion: splitLines(recursosText.informacion),
          ambienteTrabajo: splitLines(recursosText.ambienteTrabajo),
        },
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó los recursos asignados en Ficha Final.'
    );
    setEditFichaBlock(null);
    notify('Recursos de la Ficha Final guardados.');
  };

  const saveDocumentos = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        documentosRegistros: splitLines(docsText),
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó lista de documentos y registros en Ficha Final.'
    );
    setEditFichaBlock(null);
    notify('Documentos y registros actualizados.');
  };

  const saveAprobaciones = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateCaracterizacion(
      {
        ...car,
        elaboradoPor: aprobForm.elaboradoPor,
        revisadoPor: aprobForm.revisadoPor,
        aprobadoPor: aprobForm.aprobadoPor,
        fechaActualizacion: QM_TODAY,
      },
      'Actualizó firmas de elaboración, revisión y aprobación de la Ficha Final.'
    );
    setEditFichaBlock(null);
    notify('Control de aprobación actualizado.');
  };

  const saveIndicador = (e: React.FormEvent) => {
    e.preventDefault();
    if (!indForm.nombre.trim()) return;
    const next = editIndId
      ? car.indicadores.map((i) => (i.id === editIndId ? { ...i, ...indForm } : i))
      : [...car.indicadores, { id: `ind-${Date.now()}`, ...indForm }];
    onUpdateCaracterizacion(
      { ...car, indicadores: next, fechaActualizacion: QM_TODAY },
      `${editIndId ? 'Actualizó' : 'Agregó'} indicador: ${indForm.nombre}`
    );
    setShowIndForm(false);
    notify('Indicador guardado en la Ficha Final.');
  };

  const saveRiesgo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!riesgoForm.descripcion.trim()) return;
    const cleaned = {
      ...riesgoForm,
      codigo: normalizarCampo(riesgoForm.codigo),
      causaPotencial: normalizarCampo(riesgoForm.causaPotencial),
      controlExistente: normalizarCampo(riesgoForm.controlExistente),
      responsable: normalizarCampo(riesgoForm.responsable),
      hallazgoVinculadoId: riesgoForm.hallazgoVinculadoId || undefined,
    };
    const next = editRiesgoId
      ? car.riesgos.map((r) => (r.id === editRiesgoId ? { ...r, ...cleaned } : r))
      : [...car.riesgos, { id: `rie-${Date.now()}`, ...cleaned }];
    onUpdateCaracterizacion(
      { ...car, riesgos: next, fechaActualizacion: QM_TODAY },
      `${editRiesgoId ? 'Actualizó' : 'Registró'} riesgo: ${cleaned.codigo}`
    );
    setShowRiesgoForm(false);
    notify('Matriz de riesgos del proceso actualizada.');
  };

  const actividadesFiltradas = useMemo(() => {
    if (filtroPHVA === 'Todos') return car.actividades;
    return car.actividades.filter((a) => a.cicloPHVA === filtroPHVA);
  }, [car.actividades, filtroPHVA]);

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono font-semibold text-[#0B3B28]">
              <span>{car.codigoProceso}</span>
              <span className="text-slate-300">·</span>
              <span>Cargo {car.cargoResponsableCodigo} ({car.cargoResponsableNombre})</span>
              <span className="text-slate-300">·</span>
              <span>Versión {car.version}</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              Caracterización del Proceso — {car.nombreProceso}
            </h1>
            <p className="text-xs text-slate-600">
              Documentación académica e ISO 9001 del proceso de Asesoría de Calidad en{' '}
              <span className="font-semibold">{TAPASEL_CORPORATE_INFO.companyName}</span>, vinculada
              en tiempo real con la gestión de asesorías, hallazgos, documentación y matriz normativa.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onNavigateModulo('asesorias', {
                  crearAsesoriaParaProceso: `${car.codigoProceso} · ${car.nombreProceso}`,
                })
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
            >
              <ClipboardList className="w-4 h-4" />
              <span>Solicitar asesoría del proceso</span>
            </button>

            <button
              type="button"
              onClick={onOpenPrintModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
            >
              <Printer className="w-4 h-4" />
              <span>Exportar Ficha PDF</span>
            </button>
          </div>
        </div>

        {/* Section Tabs (1..6) */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-3 border-t border-slate-200"
          role="tablist"
          aria-label="Secciones de caracterización del proceso"
        >
          {SECCIONES.map((tab) => {
            const active = seccion === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSeccion(tab.id)}
                className={`px-3 py-2 rounded-md text-left border transition-colors ${
                  active
                    ? 'bg-[#0B3B28] text-white border-[#0B3B28]'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                <div
                  className={`font-mono text-[10px] font-bold ${
                    active ? 'text-emerald-200' : 'text-[#0B3B28]'
                  }`}
                >
                  PUNTO {tab.numero}
                </div>
                <div className="text-xs font-semibold truncate mt-0.5">{tab.titulo}</div>
              </button>
            );
          })}
        </div>
      </section>

      {feedback && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-md px-4 py-2.5 text-xs text-emerald-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {!puedeEditar && (
        <div className="bg-slate-100 border border-slate-300 rounded-md px-4 py-2.5 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
          <div>
            {!state.autenticado ? (
              <>
                <span className="font-bold text-slate-900">Modo de consulta previa:</span> Está
                visualizando los 6 puntos en solo lectura. Ingrese con su nombre y clave para
                editar o guardar avances.
              </>
            ) : state.estadoProceso === 'Publicado' ? (
              <>
                <span className="font-bold text-[#0B3B28]">
                  Proceso Publicado (v{car.version}):
                </span>{' '}
                La versión final consolidada se encuentra bloqueada contra edición.
              </>
            ) : (
              <>
                Modo consulta activo para el rol{' '}
                <span className="font-semibold">{usuarioActivo.rol}</span>. Para editar la
                caracterización, ingrese como <span className="font-semibold">Asesor de calidad</span>{' '}
                o <span className="font-semibold">Administrador del sistema</span>.
              </>
            )}
          </div>
          {!state.autenticado && onOpenLogin && (
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-3 py-1 text-xs font-semibold text-white bg-[#0B3B28] rounded-md shrink-0"
            >
              Ingresar por Nombre y Clave
            </button>
          )}
          {state.autenticado && state.estadoProceso === 'Publicado' && onNuevaRevisionBorrador && (
            <button
              type="button"
              onClick={onNuevaRevisionBorrador}
              className="px-3 py-1 text-xs font-semibold text-amber-900 bg-amber-100 border border-amber-300 rounded-md shrink-0"
            >
              Nueva revisión (Borrador)
            </button>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* 1. IDENTIFICACIÓN Y NOMBRE DEL PROCESO                    */}
      {/* ========================================================= */}
      {seccion === 'identificacion' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                1. Identificación y Nombre del Proceso de Asesoría de Calidad
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Estructura oficial del proceso asignado al cargo mejor estructurado ({car.cargoResponsableCodigo} · {car.cargoResponsableNombre}).
              </p>
            </div>
            {puedeEditar && !editIdent && (
              <button
                type="button"
                onClick={() => {
                  setFormIdent({
                    codigoProceso: car.codigoProceso,
                    nombreProceso: car.nombreProceso,
                    tipoProceso: car.tipoProceso,
                    version: car.version,
                    cargoResponsableCodigo: car.cargoResponsableCodigo,
                    cargoResponsableNombre: car.cargoResponsableNombre,
                    responsable: car.responsable,
                    participantes: car.participantes,
                  });
                  setEditIdent(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar identificación</span>
              </button>
            )}
          </div>

          {editIdent ? (
            <form onSubmit={saveIdentificacion} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Código del proceso *
                </label>
                <input
                  type="text"
                  value={formIdent.codigoProceso}
                  onChange={(e) => setFormIdent({ ...formIdent, codigoProceso: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre del proceso *
                </label>
                <input
                  type="text"
                  value={formIdent.nombreProceso}
                  onChange={(e) => setFormIdent({ ...formIdent, nombreProceso: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tipo de proceso *
                </label>
                <select
                  value={formIdent.tipoProceso}
                  onChange={(e) =>
                    setFormIdent({
                      ...formIdent,
                      tipoProceso: e.target.value as CaracterizacionProcesoQM['tipoProceso'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="Misional">Misional</option>
                  <option value="Estratégico">Estratégico</option>
                  <option value="Apoyo">Apoyo</option>
                  <option value="Evaluación y Control">Evaluación y Control</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Versión *</label>
                <input
                  type="text"
                  value={formIdent.version}
                  onChange={(e) => setFormIdent({ ...formIdent, version: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Código del cargo líder
                </label>
                <input
                  type="text"
                  value={formIdent.cargoResponsableCodigo}
                  onChange={(e) =>
                    setFormIdent({ ...formIdent, cargoResponsableCodigo: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre del cargo responsable
                </label>
                <input
                  type="text"
                  value={formIdent.cargoResponsableNombre}
                  onChange={(e) =>
                    setFormIdent({ ...formIdent, cargoResponsableNombre: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Responsable del proceso *
                </label>
                <input
                  type="text"
                  value={formIdent.responsable}
                  onChange={(e) => setFormIdent({ ...formIdent, responsable: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Participantes e interrelaciones
                </label>
                <input
                  type="text"
                  value={formIdent.participantes}
                  onChange={(e) => setFormIdent({ ...formIdent, participantes: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditIdent(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar identificación</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-md p-4 space-y-2 bg-slate-50/50">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    Datos del Proceso
                  </div>
                  <div>
                    <span className="text-slate-500">Nombre:</span>{' '}
                    <span className="font-bold text-slate-900">{car.nombreProceso}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Código oficial:</span>{' '}
                    <span className="font-mono font-bold text-[#0B3B28]">{car.codigoProceso}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Clasificación / Tipo:</span>{' '}
                    <span className="font-semibold text-slate-900">{car.tipoProceso}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Versión y estado:</span>{' '}
                    <span className="font-mono text-slate-800">
                      v{car.version} · {state.estadoProceso} · Actualizado {car.fechaActualizacion}
                    </span>
                  </div>
                </div>

                <div className="border border-slate-200 rounded-md p-4 space-y-2 bg-slate-50/50">
                  <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">
                    Contexto en TAPASEL S.A.S. y Liderazgo
                  </div>
                  <div>
                    <span className="text-slate-500">Empresa:</span>{' '}
                    <span className="font-semibold text-slate-900">
                      {TAPASEL_CORPORATE_INFO.companyName} (NIT {TAPASEL_CORPORATE_INFO.nit})
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500">Actividad CIIU / Sector:</span>{' '}
                    <span className="text-slate-800">{TAPASEL_CORPORATE_INFO.sector}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Responsable líder:</span>{' '}
                    <span className="font-semibold text-slate-900">{car.responsable}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Participantes:</span>{' '}
                    <span className="text-slate-800">{car.participantes}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-md p-4 space-y-2">
                  <div className="font-bold text-[#0B3B28]">Alcance dentro de la empresa</div>
                  <div>
                    <span className="font-semibold text-slate-800">Inicia con:</span>{' '}
                    <span className="text-slate-700">{car.alcanceInicio}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Finaliza con:</span>{' '}
                    <span className="text-slate-700">{car.alcanceFin}</span>
                  </div>
                </div>
                <div className="border border-slate-200 rounded-md p-4 space-y-2">
                  <div className="font-bold text-[#0B3B28]">
                    Proveedores y Clientes del Proceso
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Proveedores clave:</span>{' '}
                    <span className="text-slate-700">{car.proveedores.join(' · ')}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-slate-800">Clientes destinatarios:</span>{' '}
                    <span className="text-slate-700">{car.clientes.join(' · ')}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-md p-4 bg-slate-50/40">
                  <div className="font-bold text-[#0B3B28] mb-2">
                    Entradas principales ({car.entradas.length})
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {car.entradas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div className="border border-slate-200 rounded-md p-4 bg-slate-50/40">
                  <div className="font-bold text-[#0B3B28] mb-2">
                    Salidas principales ({car.salidas.length})
                  </div>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700">
                    {car.salidas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========================================================= */}
      {/* 2. OBJETIVO E IMPORTANCIA PARA TAPASEL S.A.S.             */}
      {/* ========================================================= */}
      {seccion === 'objetivo' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-[#0B3B28]" />
              <h2 className="text-base font-bold text-slate-900">
                2. Objetivo del Proceso y su Importancia para TAPASEL S.A.S.
              </h2>
            </div>
            {puedeEditar && !editObj && (
              <button
                type="button"
                onClick={() => {
                  setFormObj({
                    objetivo: car.objetivo,
                    importanciaTAPASEL: car.importanciaTAPASEL,
                    alcanceInicio: car.alcanceInicio,
                    alcanceFin: car.alcanceFin,
                  });
                  setEditObj(true);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 border border-slate-300 rounded-md hover:bg-slate-50"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Editar objetivo y alcance</span>
              </button>
            )}
          </div>

          {editObj ? (
            <form onSubmit={saveObjetivo} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Objetivo del proceso *
                </label>
                <textarea
                  rows={3}
                  value={formObj.objetivo}
                  onChange={(e) => setFormObj({ ...formObj, objetivo: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Importancia para TAPASEL S.A.S. *
                </label>
                <textarea
                  rows={3}
                  value={formObj.importanciaTAPASEL}
                  onChange={(e) => setFormObj({ ...formObj, importanciaTAPASEL: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alcance — Inicia con *
                  </label>
                  <textarea
                    rows={2}
                    value={formObj.alcanceInicio}
                    onChange={(e) => setFormObj({ ...formObj, alcanceInicio: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Alcance — Finaliza con *
                  </label>
                  <textarea
                    rows={2}
                    value={formObj.alcanceFin}
                    onChange={(e) => setFormObj({ ...formObj, alcanceFin: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setEditObj(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Guardar cambios</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="border border-slate-200 rounded-md p-4">
                <div className="text-xs font-bold text-[#0B3B28] mb-1">Objetivo del proceso</div>
                <p className="text-xs text-slate-800 leading-relaxed">{car.objetivo}</p>
              </div>

              <div className="border border-slate-200 rounded-md p-4 bg-emerald-50/40">
                <div className="text-xs font-bold text-[#0B3B28] mb-1">
                  Importancia estratégica y operativa para TAPASEL S.A.S.
                </div>
                <p className="text-xs text-slate-800 leading-relaxed">{car.importanciaTAPASEL}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-slate-200 rounded-md p-4">
                  <div className="text-xs font-bold text-slate-900 mb-1">Alcance — Inicio</div>
                  <p className="text-xs text-slate-700">{car.alcanceInicio}</p>
                </div>
                <div className="border border-slate-200 rounded-md p-4">
                  <div className="text-xs font-bold text-slate-900 mb-1">Alcance — Cierre</div>
                  <p className="text-xs text-slate-700">{car.alcanceFin}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                <div className="text-xs text-slate-700 space-y-1">
                  <div className="font-bold text-slate-900">Alineación con Misión corporativa</div>
                  <p>{TAPASEL_CORPORATE_INFO.mission}</p>
                </div>
                <div className="text-xs text-slate-700 space-y-1">
                  <div className="font-bold text-slate-900">Alineación con Visión 2030</div>
                  <p>{TAPASEL_CORPORATE_INFO.vision2030}</p>
                </div>
              </div>

              {/* Métricas clave del proceso en Punto 02 */}
              <div className="pt-3 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold text-[#0B3B28]">
                    Métricas Clave del Proceso ({car.indicadores.length} indicadores definidos)
                  </div>
                  <button
                    type="button"
                    onClick={() => setSeccion('ficha_final')}
                    className="text-[11px] font-semibold text-[#0B3B28] hover:underline"
                  >
                    Ver indicadores en Ficha Final →
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {car.indicadores.map((ind) => (
                    <div
                      key={ind.id}
                      className="border border-slate-200 rounded-md p-3 bg-slate-50 space-y-1"
                    >
                      <div className="text-xs font-bold text-slate-900">{ind.nombre}</div>
                      <div className="text-[11px] font-mono text-[#0B3B28] font-bold">
                        Meta: {ind.meta} · {ind.frecuencia}
                      </div>
                      <div className="text-[11px] text-slate-600">{ind.formula}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      {/* ========================================================= */}
      {/* 3. PASOS Y ACTIVIDADES (INICIO A CIERRE)                  */}
      {/* ========================================================= */}
      {seccion === 'actividades' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                3. Descripción Detallada de Pasos y Actividades (Inicio hasta Cierre)
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Secuencia lógica organizada bajo el ciclo PHVA y vinculada con las 11 etapas operativas de Gestión de Asesorías.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={filtroPHVA}
                onChange={(e) =>
                  setFiltroPHVA(e.target.value as 'Todos' | PasoCaracterizacion['cicloPHVA'])
                }
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                aria-label="Filtrar por ciclo PHVA"
              >
                <option value="Todos">Todo el ciclo PHVA ({car.actividades.length})</option>
                <option value="Planear">Planear</option>
                <option value="Hacer">Hacer</option>
                <option value="Verificar">Verificar</option>
                <option value="Actuar">Actuar</option>
              </select>
              {puedeEditar && (
                <button
                  type="button"
                  onClick={openNewAct}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar actividad</span>
                </button>
              )}
            </div>
          </div>

          {showActForm && (
            <form
              onSubmit={saveActividad}
              className="border border-slate-300 rounded-lg p-4 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <div className="md:col-span-2 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-900">
                  {editActId ? 'Editar paso del proceso' : 'Agregar paso al proceso'}
                </span>
                <button
                  type="button"
                  onClick={() => setShowActForm(false)}
                  className="text-slate-500 hover:text-slate-900"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ciclo PHVA *
                </label>
                <select
                  value={actForm.cicloPHVA}
                  onChange={(e) =>
                    setActForm({
                      ...actForm,
                      cicloPHVA: e.target.value as PasoCaracterizacion['cicloPHVA'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  <option value="Planear">Planear</option>
                  <option value="Hacer">Hacer</option>
                  <option value="Verificar">Verificar</option>
                  <option value="Actuar">Actuar</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Etapa vinculada en Gestión de Asesorías *
                </label>
                <select
                  value={actForm.etapaFlujoAsesoria}
                  onChange={(e) =>
                    setActForm({
                      ...actForm,
                      etapaFlujoAsesoria: e.target.value as PasoCaracterizacion['etapaFlujoAsesoria'],
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ETAPAS_FLUJO_ASESORIA.map((et) => (
                    <option key={et} value={et}>
                      {et}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nombre de la actividad *
                </label>
                <input
                  type="text"
                  value={actForm.nombre}
                  onChange={(e) => setActForm({ ...actForm, nombre: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  required
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Descripción detallada *
                </label>
                <textarea
                  rows={2}
                  value={actForm.descripcion}
                  onChange={(e) => setActForm({ ...actForm, descripcion: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Responsable
                </label>
                <input
                  type="text"
                  value={actForm.responsable}
                  onChange={(e) => setActForm({ ...actForm, responsable: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registro / Evidencia de control
                </label>
                <input
                  type="text"
                  value={actForm.registroControl}
                  onChange={(e) => setActForm({ ...actForm, registroControl: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estado de la actividad
                </label>
                <select
                  value={actForm.estado}
                  onChange={(e) =>
                    setActForm({ ...actForm, estado: e.target.value as EstadoPasoProceso })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS_PASO.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Proveedor</label>
                <input
                  type="text"
                  value={actForm.proveedor}
                  onChange={(e) => setActForm({ ...actForm, proveedor: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Entrada</label>
                <input
                  type="text"
                  value={actForm.entrada}
                  onChange={(e) => setActForm({ ...actForm, entrada: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Salida</label>
                <input
                  type="text"
                  value={actForm.salida}
                  onChange={(e) => setActForm({ ...actForm, salida: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cliente</label>
                <input
                  type="text"
                  value={actForm.cliente}
                  onChange={(e) => setActForm({ ...actForm, cliente: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>

              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowActForm(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                >
                  {editActId ? 'Guardar paso' : 'Agregar paso'}
                </button>
              </div>
            </form>
          )}

          {/* Progress summary strip for Punto 03 */}
          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="border border-slate-200 rounded-md p-2.5 bg-emerald-50/50">
              <span className="text-slate-600">Completadas:</span>{' '}
              <span className="font-mono font-bold text-[#0B3B28] tabular-nums">
                {car.actividades.filter((a) => a.estado === 'Completada').length}
              </span>
            </div>
            <div className="border border-slate-200 rounded-md p-2.5 bg-sky-50/60">
              <span className="text-slate-600">En proceso:</span>{' '}
              <span className="font-mono font-bold text-sky-900 tabular-nums">
                {car.actividades.filter((a) => a.estado === 'En proceso').length}
              </span>
            </div>
            <div className="border border-slate-200 rounded-md p-2.5 bg-amber-50/60">
              <span className="text-slate-600">Pendientes:</span>{' '}
              <span className="font-mono font-bold text-amber-900 tabular-nums">
                {car.actividades.filter((a) => !a.estado || a.estado === 'Pendiente').length}
              </span>
            </div>
          </div>

          <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
            {actividadesFiltradas.map((act, idx) => {
              const asesoriasEnEtapa = state.asesorias.filter(
                (a) => a.etapas[a.etapaActualIndex]?.nombre === act.etapaFlujoAsesoria
              );
              const actEstado = act.estado || 'Pendiente';
              return (
                <div key={act.id} className="p-4 hover:bg-slate-50 space-y-2">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#0B3B28] tabular-nums">
                          PASO {String(act.orden).padStart(2, '0')}
                        </span>
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                          PHVA: {act.cicloPHVA}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                            actEstado === 'Completada'
                              ? 'bg-emerald-50 text-[#0B3B28] border-emerald-200'
                              : actEstado === 'En proceso'
                              ? 'bg-sky-50 text-sky-900 border-sky-200'
                              : 'bg-amber-50 text-amber-900 border-amber-200'
                          }`}
                        >
                          {actEstado}
                        </span>
                        <span className="text-[11px] text-emerald-800 font-medium">
                          Etapa vinculada: {act.etapaFlujoAsesoria}
                        </span>
                        {asesoriasEnEtapa.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              onNavigateModulo('asesorias', {
                                asesoriaId: asesoriasEnEtapa[0].id,
                              })
                            }
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3B28] underline"
                          >
                            <Link2 className="w-3 h-3" />
                            <span>
                              {asesoriasEnEtapa.length} asesoría(s) en esta etapa (
                              {asesoriasEnEtapa.map((a) => a.codigo).join(', ')})
                            </span>
                          </button>
                        )}
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{act.nombre}</h3>
                      <p className="text-xs text-slate-700 leading-relaxed">{act.descripcion}</p>
                    </div>

                    {puedeEditar && (
                      <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                        <select
                          aria-label={`Cambiar estado del paso ${act.orden}`}
                          value={actEstado}
                          onChange={(e) =>
                            changeActividadEstado(act.id, e.target.value as EstadoPasoProceso)
                          }
                          className="px-2 py-1 text-[11px] font-semibold border border-slate-300 rounded bg-white text-slate-800"
                        >
                          {ESTADOS_PASO.map((es) => (
                            <option key={es} value={es}>
                              {es}
                            </option>
                          ))}
                        </select>
                        {filtroPHVA === 'Todos' && (
                          <>
                            <button
                              type="button"
                              onClick={() => moveActividad(idx, -1)}
                              disabled={idx === 0}
                              className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 border border-slate-200 rounded bg-white"
                              aria-label="Subir paso"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveActividad(idx, 1)}
                              disabled={idx === car.actividades.length - 1}
                              className="p-1.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 border border-slate-200 rounded bg-white"
                              aria-label="Bajar paso"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditAct(act)}
                          className="p-1.5 text-slate-600 hover:text-[#0B3B28] border border-slate-200 rounded bg-white"
                          aria-label="Editar paso"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteActividad(act.id)}
                          className="p-1.5 text-slate-600 hover:text-red-700 border border-slate-200 rounded bg-white"
                          aria-label="Eliminar paso"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2 text-[11px] text-slate-600 border-t border-slate-100">
                    <div>
                      <span className="font-semibold text-slate-800">Proveedor:</span>{' '}
                      {act.proveedor}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Entrada:</span> {act.entrada}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Salida:</span> {act.salida}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Cliente:</span> {act.cliente}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-800">Registro / Responsable:</span>{' '}
                      {act.registroControl} ({act.responsable})
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 4. NORMAS TÉCNICAS APLICABLES                             */}
      {/* ========================================================= */}
      {seccion === 'normas_tecnicas' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <BookCheck className="w-4 h-4 text-[#0B3B28]" />
                <h2 className="text-base font-bold text-slate-900">
                  4. Normas Técnicas Aplicables al Proceso
                </h2>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Registro con código, nombre, entidad emisora, año o edición, alcance y fuente de consulta.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateModulo('normas')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B3B28] border border-emerald-300 bg-emerald-50 rounded-md hover:bg-emerald-100"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Abrir matriz Normas y requisitos</span>
              </button>
              {puedeEditar && (
                <button
                  type="button"
                  onClick={openNewNt}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar norma técnica</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Control de veracidad normativa:</span> No se afirman
              vigencias ni fuentes no verificadas. Todo campo faltante o sin confirmación documental
              en organismo emisor se identifica explícitamente como{' '}
              <span className="font-bold">&ldquo;Pendiente de validación&rdquo;</span> hasta que el
              responsable lo verifique.
            </div>
          </div>

          {showNtForm && (
            <form
              onSubmit={saveNormaTecnica}
              className="border border-slate-300 rounded-lg p-4 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <div className="md:col-span-2 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-900">
                  {editNtId ? 'Editar norma técnica' : 'Registrar norma técnica'}
                </span>
                <button type="button" onClick={() => setShowNtForm(false)}>
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Código</label>
                <input
                  type="text"
                  value={ntForm.codigo}
                  onChange={(e) => setNtForm({ ...ntForm, codigo: e.target.value })}
                  placeholder="Si falta, dejar vacío → Pendiente de validación"
                  className="w-full px-3 py-2 text-xs font-mono border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Año o edición
                </label>
                <input
                  type="text"
                  value={ntForm.anioEdicion}
                  onChange={(e) => setNtForm({ ...ntForm, anioEdicion: e.target.value })}
                  placeholder="Ej. 2015 o Pendiente de validación"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nombre</label>
                <input
                  type="text"
                  value={ntForm.nombre}
                  onChange={(e) => setNtForm({ ...ntForm, nombre: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Entidad emisora
                </label>
                <input
                  type="text"
                  value={ntForm.entidadEmisora}
                  onChange={(e) => setNtForm({ ...ntForm, entidadEmisora: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Estado de verificación de vigencia
                </label>
                <select
                  value={ntForm.estadoVigencia}
                  onChange={(e) =>
                    setNtForm({
                      ...ntForm,
                      estadoVigencia: e.target.value as EstadoVigenciaNorma,
                    })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                >
                  {ESTADOS_VIGENCIA.map((es) => (
                    <option key={es} value={es}>
                      {es}
                    </option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alcance</label>
                <textarea
                  rows={2}
                  value={ntForm.alcance}
                  onChange={(e) => setNtForm({ ...ntForm, alcance: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Criterios de cumplimiento técnico
                </label>
                <textarea
                  rows={2}
                  value={ntForm.criteriosCumplimiento || ''}
                  onChange={(e) =>
                    setNtForm({ ...ntForm, criteriosCumplimiento: e.target.value })
                  }
                  placeholder="Criterios de aceptación o verificación aplicables..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fuente de consulta verificable (URL o referencia oficial)
                </label>
                <input
                  type="text"
                  value={ntForm.fuenteConsulta}
                  onChange={(e) => setNtForm({ ...ntForm, fuenteConsulta: e.target.value })}
                  placeholder="Si no ha sido verificada, dejar vacío → Pendiente de validación"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNtForm(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                >
                  Guardar norma técnica
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Código</th>
                  <th className="py-2.5 px-3 font-semibold">Nombre, Alcance y Criterios</th>
                  <th className="py-2.5 px-3 font-semibold">Entidad Emisora</th>
                  <th className="py-2.5 px-3 font-semibold">Año o Edición</th>
                  <th className="py-2.5 px-3 font-semibold">Fuente de Consulta</th>
                  <th className="py-2.5 px-3 font-semibold">Vigencia</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {car.normasTecnicas.map((nt) => (
                  <tr key={nt.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-mono font-bold text-[#0B3B28] align-top">
                      {nt.codigo}
                    </td>
                    <td className="py-3 px-3 align-top max-w-md space-y-1">
                      <div className="font-semibold text-slate-900">{nt.nombre}</div>
                      <div className="text-slate-600">{nt.alcance}</div>
                      {nt.criteriosCumplimiento && (
                        <div className="text-[11px] text-slate-700 bg-slate-50 border border-slate-200 rounded p-1.5">
                          <span className="font-semibold text-[#0B3B28]">Criterios:</span>{' '}
                          {nt.criteriosCumplimiento}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top text-slate-800">{nt.entidadEmisora}</td>
                    <td className="py-3 px-3 align-top text-slate-700">{nt.anioEdicion}</td>
                    <td className="py-3 px-3 align-top max-w-xs">
                      {isSafeHttpUrl(nt.fuenteConsulta) ? (
                        <a
                          href={nt.fuenteConsulta}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0B3B28] font-medium hover:underline"
                        >
                          <span>{nt.fuenteConsulta}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-amber-800 font-medium">{nt.fuenteConsulta}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold ${
                          nt.estadoVigencia === 'Validada'
                            ? 'text-emerald-700'
                            : nt.estadoVigencia === 'En revisión'
                            ? 'text-amber-700'
                            : 'text-amber-900'
                        }`}
                      >
                        {nt.estadoVigencia}
                      </span>
                    </td>
                    <td className="py-3 px-3 align-top text-right whitespace-nowrap space-x-1">
                      {puedeEditar && (
                        <>
                          {!nt.vinculadaNormaId && (
                            <button
                              type="button"
                              onClick={() => syncTecnicaToMatriz(nt)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded"
                              title="Sincronizar hacia Normas y requisitos"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>Sincronizar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditNt(nt)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 rounded bg-white"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Editar</span>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 5. NORMAS LEGALES APLICABLES                              */}
      {/* ========================================================= */}
      {seccion === 'normas_legales' && (
        <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#0B3B28]" />
                <h2 className="text-base font-bold text-slate-900">
                  5. Normas Legales Aplicables al Proceso
                </h2>
              </div>
              <p className="text-xs text-slate-600 mt-0.5">
                Registro de norma legal, entidad emisora, año, requisitos relacionados y fuente verificable.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onNavigateModulo('normas')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#0B3B28] border border-emerald-300 bg-emerald-50 rounded-md hover:bg-emerald-100"
              >
                <Link2 className="w-3.5 h-3.5" />
                <span>Abrir matriz Normas y requisitos</span>
              </button>
              {puedeEditar && (
                <button
                  type="button"
                  onClick={openNewNl}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar norma legal</span>
                </button>
              )}
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-xs text-amber-950 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Advertencia de verificación legal:</span> Las normas
              legales listadas provienen del archivo de caracterización base y del contexto eléctrico
              de TAPASEL S.A.S.; su vigencia jurídica actual y enlace oficial figuran como{' '}
              <span className="font-bold">&ldquo;Pendiente de validación&rdquo;</span> hasta ser
              confirmados en diarios oficiales o portales gubernamentales.
            </div>
          </div>

          {showNlForm && (
            <form
              onSubmit={saveNormaLegal}
              className="border border-slate-300 rounded-lg p-4 bg-slate-50 grid grid-cols-1 md:grid-cols-2 gap-3"
            >
              <div className="md:col-span-2 flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="text-xs font-bold text-slate-900">
                  {editNlId ? 'Editar norma legal' : 'Registrar norma legal'}
                </span>
                <button type="button" onClick={() => setShowNlForm(false)}>
                  <X className="w-4 h-4 text-slate-500" />
                </button>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Norma</label>
                <input
                  type="text"
                  value={nlForm.norma}
                  onChange={(e) => setNlForm({ ...nlForm, norma: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Entidad emisora
                </label>
                <input
                  type="text"
                  value={nlForm.entidadEmisora}
                  onChange={(e) => setNlForm({ ...nlForm, entidadEmisora: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Año</label>
                  <input
                    type="text"
                    value={nlForm.anio}
                    onChange={(e) => setNlForm({ ...nlForm, anio: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estado vigencia
                  </label>
                  <select
                    value={nlForm.estadoVigencia}
                    onChange={(e) =>
                      setNlForm({
                        ...nlForm,
                        estadoVigencia: e.target.value as EstadoVigenciaNorma,
                      })
                    }
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                  >
                    {ESTADOS_VIGENCIA.map((es) => (
                      <option key={es} value={es}>
                        {es}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Requisitos relacionados y obligaciones
                </label>
                <textarea
                  rows={2}
                  value={nlForm.requisitosRelacionados}
                  onChange={(e) =>
                    setNlForm({ ...nlForm, requisitosRelacionados: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Evidencia de cumplimiento verificable
                </label>
                <textarea
                  rows={2}
                  value={nlForm.evidenciaCumplimiento || ''}
                  onChange={(e) =>
                    setNlForm({ ...nlForm, evidenciaCumplimiento: e.target.value })
                  }
                  placeholder="Registros, actas o certificados que soportan el cumplimiento..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Fuente verificable
                </label>
                <input
                  type="text"
                  value={nlForm.fuenteVerificable}
                  onChange={(e) => setNlForm({ ...nlForm, fuenteVerificable: e.target.value })}
                  placeholder="URL oficial o referencia verificable (si falta → Pendiente de validación)"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                />
              </div>
              <div className="md:col-span-2 flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNlForm(false)}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                >
                  Guardar norma legal
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Norma</th>
                  <th className="py-2.5 px-3 font-semibold">Entidad Emisora</th>
                  <th className="py-2.5 px-3 font-semibold">Año</th>
                  <th className="py-2.5 px-3 font-semibold">Requisitos y Evidencias</th>
                  <th className="py-2.5 px-3 font-semibold">Fuente Verificable</th>
                  <th className="py-2.5 px-3 font-semibold">Vigencia</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {car.normasLegales.map((nl) => (
                  <tr key={nl.id} className="hover:bg-slate-50">
                    <td className="py-3 px-3 font-semibold text-slate-900 align-top max-w-xs">
                      {nl.norma}
                    </td>
                    <td className="py-3 px-3 align-top text-slate-800">{nl.entidadEmisora}</td>
                    <td className="py-3 px-3 align-top text-slate-700">{nl.anio}</td>
                    <td className="py-3 px-3 align-top text-slate-700 max-w-sm space-y-1">
                      <div>{nl.requisitosRelacionados}</div>
                      {nl.evidenciaCumplimiento && (
                        <div className="text-[11px] bg-slate-50 border border-slate-200 rounded p-1.5">
                          <span className="font-semibold text-[#0B3B28]">Evidencia:</span>{' '}
                          {nl.evidenciaCumplimiento}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top max-w-xs">
                      {isSafeHttpUrl(nl.fuenteVerificable) ? (
                        <a
                          href={nl.fuenteVerificable}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#0B3B28] font-medium hover:underline"
                        >
                          <span>{nl.fuenteVerificable}</span>
                          <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      ) : (
                        <span className="text-amber-800 font-medium">{nl.fuenteVerificable}</span>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold ${
                          nl.estadoVigencia === 'Validada'
                            ? 'text-emerald-700'
                            : nl.estadoVigencia === 'En revisión'
                            ? 'text-amber-700'
                            : 'text-amber-900'
                        }`}
                      >
                        {nl.estadoVigencia}
                      </span>
                    </td>
                    <td className="py-3 px-3 align-top text-right whitespace-nowrap space-x-1">
                      {puedeEditar && (
                        <>
                          {!nl.vinculadaNormaId && (
                            <button
                              type="button"
                              onClick={() => syncLegalToMatriz(nl)}
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded"
                            >
                              <Link2 className="w-3 h-3" />
                              <span>Sincronizar</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => openEditNl(nl)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 rounded bg-white"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Editar</span>
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* 6. FICHA FINAL DE CARACTERIZACIÓN DEL PROCESO (CONSOLIDADO) */}
      {/* ========================================================= */}
      {seccion === 'ficha_final' && (
        <div className="space-y-6">
          {/* Top Formal ISO 9001 Ficha Card (1..5) */}
          <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 bg-[#0B3B28] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-emerald-200">
                  6. FICHA FINAL DE CARACTERIZACIÓN DEL PROCESO · {car.codigoProceso} · v
                  {car.version}
                </div>
                <h2 className="text-base font-bold mt-0.5">{car.nombreProceso}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={onOpenPrintModal}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#0B3B28] bg-white hover:bg-emerald-50 rounded-md"
                >
                  <Printer className="w-4 h-4" />
                  <span>Exportar Ficha Final en PDF</span>
                </button>
              </div>
            </div>

            <div className="p-6 space-y-5 text-xs">
              {/* 1-5 Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-b border-slate-200 pb-5">
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">
                    Nombre y código del proceso
                  </div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    <span className="font-mono text-[#0B3B28]">{car.codigoProceso}</span> —{' '}
                    {car.nombreProceso}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">Tipo de proceso</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{car.tipoProceso}</div>
                </div>
                <div>
                  <div className="text-[11px] font-semibold text-slate-500">Responsable</div>
                  <div className="font-semibold text-slate-900 mt-0.5">{car.responsable}</div>
                </div>

                <div className="md:col-span-3">
                  <div className="text-[11px] font-semibold text-slate-500">Objetivo</div>
                  <p className="text-slate-800 mt-0.5 leading-relaxed">{car.objetivo}</p>
                </div>

                <div className="md:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                    <span className="font-bold text-slate-900">Alcance (Inicio):</span>{' '}
                    <span className="text-slate-700">{car.alcanceInicio}</span>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                    <span className="font-bold text-slate-900">Alcance (Cierre):</span>{' '}
                    <span className="text-slate-700">{car.alcanceFin}</span>
                  </div>
                </div>

                {puedeEditar && (
                  <div className="md:col-span-3 flex flex-wrap gap-3 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSeccion('identificacion')}
                      className="font-semibold text-[#0B3B28] hover:underline"
                    >
                      Editar identificación / tipo / responsable →
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeccion('objetivo')}
                      className="font-semibold text-[#0B3B28] hover:underline"
                    >
                      Editar objetivo / alcance →
                    </button>
                  </div>
                )}
              </div>

              {/* Proveedores, Entradas, Salidas, Clientes */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Proveedores, Entradas, Salidas y Clientes (SIPOC)
                  </h3>
                  {puedeEditar && editFichaBlock !== 'sipoc' && (
                    <button
                      type="button"
                      onClick={() => {
                        setSipocText({
                          proveedores: car.proveedores.join('\n'),
                          entradas: car.entradas.join('\n'),
                          salidas: car.salidas.join('\n'),
                          clientes: car.clientes.join('\n'),
                        });
                        setEditFichaBlock('sipoc');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-300 rounded bg-white hover:bg-slate-50"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Editar SIPOC</span>
                    </button>
                  )}
                </div>

                {editFichaBlock === 'sipoc' ? (
                  <form onSubmit={saveSipoc} className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-300">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Proveedores (uno por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={sipocText.proveedores}
                        onChange={(e) => setSipocText({ ...sipocText, proveedores: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Entradas (una por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={sipocText.entradas}
                        onChange={(e) => setSipocText({ ...sipocText, entradas: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Salidas (una por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={sipocText.salidas}
                        onChange={(e) => setSipocText({ ...sipocText, salidas: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Clientes (uno por línea)
                      </label>
                      <textarea
                        rows={5}
                        value={sipocText.clientes}
                        onChange={(e) => setSipocText({ ...sipocText, clientes: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditFichaBlock(null)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-md"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded-md"
                      >
                        Guardar SIPOC
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="border border-slate-200 rounded-md p-3 bg-slate-50/40">
                      <div className="font-bold text-[#0B3B28] mb-2">Proveedores</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {car.proveedores.map((p, i) => (
                          <li key={i}>{p}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border border-slate-200 rounded-md p-3 bg-slate-50/40">
                      <div className="font-bold text-[#0B3B28] mb-2">Entradas</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {car.entradas.map((en, i) => (
                          <li key={i}>{en}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border border-slate-200 rounded-md p-3 bg-slate-50/40">
                      <div className="font-bold text-[#0B3B28] mb-2">Salidas</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {car.salidas.map((s, i) => (
                          <li key={i}>{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="border border-slate-200 rounded-md p-3 bg-slate-50/40">
                      <div className="font-bold text-[#0B3B28] mb-2">Clientes</div>
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {car.clientes.map((cl, i) => (
                          <li key={i}>{cl}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              {/* Actividades Resumen */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Actividades del Proceso ({car.actividades.length} pasos · Inicio a Cierre)
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSeccion('actividades')}
                    className="text-[11px] font-semibold text-[#0B3B28] hover:underline"
                  >
                    Gestionar secuencia detallada →
                  </button>
                </div>
                <div className="overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 font-semibold">#</th>
                        <th className="py-2 px-3 font-semibold">PHVA</th>
                        <th className="py-2 px-3 font-semibold">Actividad</th>
                        <th className="py-2 px-3 font-semibold">Etapa en Gestión de Asesorías</th>
                        <th className="py-2 px-3 font-semibold">Responsable</th>
                        <th className="py-2 px-3 font-semibold">Estado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {car.actividades.map((a) => (
                        <tr key={a.id} className="hover:bg-slate-50">
                          <td className="py-2 px-3 font-mono font-bold text-[#0B3B28] tabular-nums">
                            {String(a.orden).padStart(2, '0')}
                          </td>
                          <td className="py-2 px-3 font-semibold text-slate-800">{a.cicloPHVA}</td>
                          <td className="py-2 px-3 text-slate-900 font-medium">{a.nombre}</td>
                          <td className="py-2 px-3 text-slate-600">{a.etapaFlujoAsesoria}</td>
                          <td className="py-2 px-3 text-slate-700">{a.responsable}</td>
                          <td className="py-2 px-3 font-semibold text-slate-800">
                            {a.estado || 'Pendiente'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recursos y Documentos/Registros */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-b border-slate-200 pb-5">
                {/* Recursos */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Recursos</h3>
                    {puedeEditar && editFichaBlock !== 'recursos' && (
                      <button
                        type="button"
                        onClick={() => {
                          setRecursosText({
                            humanos: car.recursos.humanos.join('\n'),
                            tecnologicos: car.recursos.tecnologicos.join('\n'),
                            infraestructuraEquipos: car.recursos.infraestructuraEquipos.join('\n'),
                            informacion: car.recursos.informacion.join('\n'),
                            ambienteTrabajo: car.recursos.ambienteTrabajo.join('\n'),
                          });
                          setEditFichaBlock('recursos');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-300 rounded bg-white hover:bg-slate-50"
                      >
                        <Edit3 className="w-3 h-3" />
                        <span>Editar recursos</span>
                      </button>
                    )}
                  </div>

                  {editFichaBlock === 'recursos' ? (
                    <form
                      onSubmit={saveRecursos}
                      className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-300"
                    >
                      {(
                        [
                          ['humanos', 'Humanos'],
                          ['tecnologicos', 'Tecnológicos'],
                          ['infraestructuraEquipos', 'Infraestructura y equipos'],
                          ['informacion', 'Información'],
                          ['ambienteTrabajo', 'Ambiente de trabajo'],
                        ] as const
                      ).map(([key, label]) => (
                        <div key={key}>
                          <label className="block text-xs font-semibold text-slate-700 mb-1">
                            {label} (uno por línea)
                          </label>
                          <textarea
                            rows={3}
                            value={recursosText[key]}
                            onChange={(e) =>
                              setRecursosText({ ...recursosText, [key]: e.target.value })
                            }
                            className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                          />
                        </div>
                      ))}
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditFichaBlock(null)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded"
                        >
                          Guardar recursos
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="border border-slate-200 rounded-md p-4 space-y-2.5">
                      <div>
                        <span className="font-bold text-slate-900">Humanos:</span>{' '}
                        <span className="text-slate-700">{car.recursos.humanos.join(' · ')}</span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Tecnológicos:</span>{' '}
                        <span className="text-slate-700">
                          {car.recursos.tecnologicos.join(' · ')}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Infraestructura y equipos:</span>{' '}
                        <span className="text-slate-700">
                          {car.recursos.infraestructuraEquipos.join(' · ')}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Información:</span>{' '}
                        <span className="text-slate-700">
                          {car.recursos.informacion.join(' · ')}
                        </span>
                      </div>
                      <div>
                        <span className="font-bold text-slate-900">Ambiente de trabajo:</span>{' '}
                        <span className="text-slate-700">
                          {car.recursos.ambienteTrabajo.join(' · ')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Documentos y Registros */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-slate-900">Documentos y Registros</h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onNavigateModulo('documentacion')}
                        className="text-[11px] font-semibold text-[#0B3B28] hover:underline"
                      >
                        Ir a Documentación ({state.documentos.length})
                      </button>
                      {puedeEditar && editFichaBlock !== 'documentos' && (
                        <button
                          type="button"
                          onClick={() => {
                            setDocsText(car.documentosRegistros.join('\n'));
                            setEditFichaBlock('documentos');
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-300 rounded bg-white hover:bg-slate-50"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Editar</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {editFichaBlock === 'documentos' ? (
                    <form
                      onSubmit={saveDocumentos}
                      className="space-y-3 bg-slate-50 p-4 rounded-lg border border-slate-300"
                    >
                      <label className="block text-xs font-semibold text-slate-700">
                        Documentos y registros requeridos (uno por línea)
                      </label>
                      <textarea
                        rows={7}
                        value={docsText}
                        onChange={(e) => setDocsText(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-slate-300 rounded bg-white"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditFichaBlock(null)}
                          className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded"
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded"
                        >
                          Guardar lista
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="border border-slate-200 rounded-md p-4 space-y-3">
                      <ul className="list-disc pl-4 space-y-1 text-slate-700">
                        {car.documentosRegistros.map((d, i) => (
                          <li key={i}>{d}</li>
                        ))}
                      </ul>
                      <div className="pt-2 border-t border-slate-200">
                        <div className="text-[11px] font-semibold text-slate-600 mb-1.5">
                          Documentos controlados activos en el repositorio SGC:
                        </div>
                        <div className="space-y-1">
                          {state.documentos.slice(0, 4).map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-2 text-[11px] bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200"
                            >
                              <span className="truncate">
                                <span className="font-mono font-bold text-[#0B3B28]">
                                  {doc.codigo}
                                </span>{' '}
                                · {doc.titulo}
                              </span>
                              <QMStatusText estado={doc.estado} />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Indicadores del Proceso (with live platform data) */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Indicadores del Proceso y Resultados Actuales
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Valores calculados automáticamente desde los registros activos de Gestión de Asesorías, Diagnósticos y Planes CAPA.
                    </p>
                  </div>
                  {puedeEditar && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditIndId(null);
                        setIndForm({
                          nombre: '',
                          formula: '',
                          meta: '≥ 90%',
                          frecuencia: 'Mensual',
                          responsable: car.responsable,
                        });
                        setShowIndForm(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Agregar indicador</span>
                    </button>
                  )}
                </div>

                {/* Live metrics strip */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Cierre de Asesorías</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-[#0B3B28]">
                      {liveMetrics.pctAse}% ({liveMetrics.cerradasAse}/{liveMetrics.totalAse})
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Actividades Completadas</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                      {liveMetrics.pctAct}% ({liveMetrics.cerradasAct}/{liveMetrics.totalAct})
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Eficacia Planes CAPA</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-slate-900">
                      {liveMetrics.pctCapa}% ({liveMetrics.cerradosCapa}/{liveMetrics.totalCapa})
                    </div>
                  </div>
                  <div className="border border-slate-200 rounded-md p-3 bg-slate-50">
                    <div className="text-[11px] text-slate-500">Promedio Diagnósticos</div>
                    <div className="text-lg font-bold font-mono tabular-nums text-[#0B3B28]">
                      {liveMetrics.promDiag}%
                    </div>
                  </div>
                </div>

                {showIndForm && (
                  <form
                    onSubmit={saveIndicador}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nombre del indicador *
                      </label>
                      <input
                        type="text"
                        value={indForm.nombre}
                        onChange={(e) => setIndForm({ ...indForm, nombre: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Fórmula *
                      </label>
                      <input
                        type="text"
                        value={indForm.formula}
                        onChange={(e) => setIndForm({ ...indForm, formula: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Meta *
                        </label>
                        <input
                          type="text"
                          value={indForm.meta}
                          onChange={(e) => setIndForm({ ...indForm, meta: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Frecuencia
                        </label>
                        <input
                          type="text"
                          value={indForm.frecuencia}
                          onChange={(e) => setIndForm({ ...indForm, frecuencia: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Responsable
                        </label>
                        <input
                          type="text"
                          value={indForm.responsable}
                          onChange={(e) => setIndForm({ ...indForm, responsable: e.target.value })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                      </div>
                    </div>
                    <div className="flex items-end justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowIndForm(false)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded"
                      >
                        Guardar indicador
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Indicador</th>
                        <th className="py-2 px-3 font-semibold">Fórmula</th>
                        <th className="py-2 px-3 font-semibold">Meta</th>
                        <th className="py-2 px-3 font-semibold">Frecuencia</th>
                        <th className="py-2 px-3 font-semibold">Responsable</th>
                        {puedeEditar && <th className="py-2 px-3 font-semibold text-right">Editar</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {car.indicadores.map((ind) => (
                        <tr key={ind.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-semibold text-slate-900">{ind.nombre}</td>
                          <td className="py-2.5 px-3 font-mono text-[11px] text-slate-600">
                            {ind.formula}
                          </td>
                          <td className="py-2.5 px-3 font-mono font-bold text-[#0B3B28]">
                            {ind.meta}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">{ind.frecuencia}</td>
                          <td className="py-2.5 px-3 text-slate-700">{ind.responsable}</td>
                          {puedeEditar && (
                            <td className="py-2.5 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditIndId(ind.id);
                                  setIndForm({
                                    nombre: ind.nombre,
                                    formula: ind.formula,
                                    meta: ind.meta,
                                    frecuencia: ind.frecuencia,
                                    responsable: ind.responsable,
                                  });
                                  setShowIndForm(true);
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 rounded bg-white"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                            </td>
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Riesgos del Proceso */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-700" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Riesgos del Proceso y Vinculación con Hallazgos
                    </h3>
                  </div>
                  {puedeEditar && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditRiesgoId(null);
                        setRiesgoForm({
                          codigo: `RIE-CAL-${String(car.riesgos.length + 1).padStart(2, '0')}`,
                          descripcion: '',
                          causaPotencial: '',
                          nivel: 'Medio',
                          controlExistente: '',
                          responsable: car.responsable,
                          hallazgoVinculadoId: '',
                        });
                        setShowRiesgoForm(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-200 rounded"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Registrar riesgo</span>
                    </button>
                  )}
                </div>

                {showRiesgoForm && (
                  <form
                    onSubmit={saveRiesgo}
                    className="grid grid-cols-1 md:grid-cols-2 gap-3 p-4 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Código riesgo
                      </label>
                      <input
                        type="text"
                        value={riesgoForm.codigo}
                        onChange={(e) => setRiesgoForm({ ...riesgoForm, codigo: e.target.value })}
                        className="w-full px-3 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Nivel
                        </label>
                        <select
                          value={riesgoForm.nivel}
                          onChange={(e) =>
                            setRiesgoForm({
                              ...riesgoForm,
                              nivel: e.target.value as RiesgoProcesoCaracterizacion['nivel'],
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        >
                          <option value="Alto">Alto</option>
                          <option value="Medio">Medio</option>
                          <option value="Bajo">Bajo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          Hallazgo vinculado
                        </label>
                        <select
                          value={riesgoForm.hallazgoVinculadoId || ''}
                          onChange={(e) =>
                            setRiesgoForm({ ...riesgoForm, hallazgoVinculadoId: e.target.value })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        >
                          <option value="">Ninguno</option>
                          {state.hallazgos.map((h) => (
                            <option key={h.id} value={h.id}>
                              {h.codigo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Descripción del riesgo *
                      </label>
                      <input
                        type="text"
                        value={riesgoForm.descripcion}
                        onChange={(e) =>
                          setRiesgoForm({ ...riesgoForm, descripcion: e.target.value })
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Causa potencial
                      </label>
                      <input
                        type="text"
                        value={riesgoForm.causaPotencial}
                        onChange={(e) =>
                          setRiesgoForm({ ...riesgoForm, causaPotencial: e.target.value })
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Control existente
                      </label>
                      <input
                        type="text"
                        value={riesgoForm.controlExistente}
                        onChange={(e) =>
                          setRiesgoForm({ ...riesgoForm, controlExistente: e.target.value })
                        }
                        className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
                      />
                    </div>
                    <div className="md:col-span-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowRiesgoForm(false)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded"
                      >
                        Guardar riesgo
                      </button>
                    </div>
                  </form>
                )}

                <div className="overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Código / Nivel</th>
                        <th className="py-2 px-3 font-semibold">Riesgo y Causa</th>
                        <th className="py-2 px-3 font-semibold">Control Existente</th>
                        <th className="py-2 px-3 font-semibold">Vinculación SGC</th>
                        {puedeEditar && <th className="py-2 px-3 font-semibold text-right">Editar</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {car.riesgos.map((r) => {
                        const hallazgo = state.hallazgos.find((h) => h.id === r.hallazgoVinculadoId);
                        return (
                          <tr key={r.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 align-top whitespace-nowrap">
                              <div className="font-mono font-bold text-[#0B3B28]">{r.codigo}</div>
                              <div
                                className={`text-[11px] font-semibold mt-0.5 ${
                                  r.nivel === 'Alto'
                                    ? 'text-red-700'
                                    : r.nivel === 'Medio'
                                    ? 'text-amber-700'
                                    : 'text-slate-600'
                                }`}
                              >
                                Nivel {r.nivel}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 align-top max-w-sm">
                              <div className="font-semibold text-slate-900">{r.descripcion}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">
                                Causa: {r.causaPotencial}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 align-top text-slate-700 max-w-sm">
                              {r.controlExistente}
                            </td>
                            <td className="py-2.5 px-3 align-top whitespace-nowrap">
                              {hallazgo ? (
                                <button
                                  type="button"
                                  onClick={() => onNavigateModulo('hallazgos')}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3B28] hover:underline"
                                >
                                  <Link2 className="w-3 h-3" />
                                  <span>{hallazgo.codigo}</span>
                                </button>
                              ) : (
                                <span className="text-[11px] text-slate-500">Control preventivo</span>
                              )}
                            </td>
                            {puedeEditar && (
                              <td className="py-2.5 px-3 align-top text-right">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditRiesgoId(r.id);
                                    setRiesgoForm({
                                      codigo: r.codigo,
                                      descripcion: r.descripcion,
                                      causaPotencial: r.causaPotencial,
                                      nivel: r.nivel,
                                      controlExistente: r.controlExistente,
                                      responsable: r.responsable,
                                      hallazgoVinculadoId: r.hallazgoVinculadoId || '',
                                    });
                                    setShowRiesgoForm(true);
                                  }}
                                  className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold text-slate-700 border border-slate-200 rounded bg-white"
                                >
                                  <Edit3 className="w-3 h-3" />
                                </button>
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Normas Técnicas y Legales Resumen */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      Normas Técnicas y Legales Aplicables ({car.normasTecnicas.length} técnicas ·{' '}
                      {car.normasLegales.length} legales)
                    </h3>
                    <p className="text-[11px] text-amber-800">
                      {liveMetrics.normasPendientesValidacion} registro(s) marcados como
                      &ldquo;Pendiente de validación&rdquo; sin verificación oficial.
                    </p>
                  </div>
                  <div className="flex items-center gap-3 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setSeccion('normas_tecnicas')}
                      className="font-semibold text-[#0B3B28] hover:underline"
                    >
                      Ver / Editar Normas Técnicas →
                    </button>
                    <button
                      type="button"
                      onClick={() => setSeccion('normas_legales')}
                      className="font-semibold text-[#0B3B28] hover:underline"
                    >
                      Ver / Editar Normas Legales →
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border border-slate-200 rounded-md p-3.5 space-y-2">
                    <div className="font-bold text-[#0B3B28] flex items-center gap-1.5">
                      <BookCheck className="w-3.5 h-3.5" />
                      <span>Normas Técnicas</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {car.normasTecnicas.map((nt) => (
                        <div key={nt.id} className="py-1.5 flex items-start justify-between gap-2">
                          <div>
                            <span className="font-mono font-semibold text-slate-900">
                              {nt.codigo}
                            </span>{' '}
                            <span className="text-slate-600">— {nt.nombre}</span>
                          </div>
                          <span className="text-[10px] font-semibold text-amber-900 shrink-0">
                            {nt.estadoVigencia}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="border border-slate-200 rounded-md p-3.5 space-y-2">
                    <div className="font-bold text-[#0B3B28] flex items-center gap-1.5">
                      <Scale className="w-3.5 h-3.5" />
                      <span>Normas Legales</span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {car.normasLegales.map((nl) => (
                        <div key={nl.id} className="py-1.5 flex items-start justify-between gap-2">
                          <div className="text-slate-800">{nl.norma}</div>
                          <span className="text-[10px] font-semibold text-amber-900 shrink-0">
                            {nl.estadoVigencia}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Relación Directa con Gestión de Asesorías de Calidad */}
              <div className="space-y-3 border-b border-slate-200 pb-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#0B3B28]" />
                      <span>Vinculación Activa con Gestión de Asesorías de Calidad</span>
                    </h3>
                    <p className="text-[11px] text-slate-600">
                      Asesorías en curso y cerradas ejecutadas bajo la caracterización {car.codigoProceso}. Haga clic en cualquier registro para gestionarlo.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigateModulo('asesorias', {
                        crearAsesoriaParaProceso: `${car.codigoProceso} · ${car.nombreProceso}`,
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md self-start"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Nueva asesoría desde caracterización</span>
                  </button>
                </div>

                <div className="overflow-x-auto border border-slate-200 rounded-md">
                  <table className="w-full text-xs text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                      <tr>
                        <th className="py-2 px-3 font-semibold">Código</th>
                        <th className="py-2 px-3 font-semibold">Asesoría y Proceso Atendido</th>
                        <th className="py-2 px-3 font-semibold">Etapa Actual</th>
                        <th className="py-2 px-3 font-semibold">Estado</th>
                        <th className="py-2 px-3 font-semibold text-right">Acción</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {state.asesorias.map((a) => {
                        const completadas = a.etapas.filter((e) => esEstadoFinal(e.estado)).length;
                        return (
                          <tr key={a.id} className="hover:bg-slate-50">
                            <td className="py-2.5 px-3 font-mono font-bold text-[#0B3B28] whitespace-nowrap">
                              {a.codigo}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-semibold text-slate-900">{a.titulo}</div>
                              <div className="text-[11px] text-slate-500">
                                {a.procesoRelacionado} · {a.areaSolicitante}
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-slate-700">
                              <span className="font-mono font-semibold">{completadas}/11</span> ·{' '}
                              {a.etapas[a.etapaActualIndex]?.nombre || 'Inicio'}
                            </td>
                            <td className="py-2.5 px-3">
                              <QMStatusText estado={a.estado} />
                            </td>
                            <td className="py-2.5 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() =>
                                  onNavigateModulo('asesorias', { asesoriaId: a.id })
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0B3B28] hover:underline"
                              >
                                <span>Gestionar</span>
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Control de Aprobaciones */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-[#0B3B28]" />
                    <span>Control de Elaboración, Revisión y Aprobación</span>
                  </h3>
                  {puedeEditar && editFichaBlock !== 'aprobaciones' && (
                    <button
                      type="button"
                      onClick={() => {
                        setAprobForm({
                          elaboradoPor: { ...car.elaboradoPor },
                          revisadoPor: { ...car.revisadoPor },
                          aprobadoPor: { ...car.aprobadoPor },
                        });
                        setEditFichaBlock('aprobaciones');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-slate-700 border border-slate-300 rounded bg-white hover:bg-slate-50"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Editar responsables de firma</span>
                    </button>
                  )}
                </div>

                {editFichaBlock === 'aprobaciones' ? (
                  <form
                    onSubmit={saveAprobaciones}
                    className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 border border-slate-300 rounded-lg"
                  >
                    {(
                      [
                        ['elaboradoPor', 'Elaborado por'],
                        ['revisadoPor', 'Revisado por'],
                        ['aprobadoPor', 'Aprobado por'],
                      ] as const
                    ).map(([key, title]) => (
                      <div key={key} className="space-y-2">
                        <div className="text-xs font-bold text-slate-900">{title}</div>
                        <input
                          type="text"
                          value={aprobForm[key].nombre}
                          onChange={(e) =>
                            setAprobForm({
                              ...aprobForm,
                              [key]: { ...aprobForm[key], nombre: e.target.value },
                            })
                          }
                          placeholder="Nombre completo o Pendiente de validación"
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                        <input
                          type="text"
                          value={aprobForm[key].rol}
                          onChange={(e) =>
                            setAprobForm({
                              ...aprobForm,
                              [key]: { ...aprobForm[key], rol: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                        />
                        <input
                          type="date"
                          value={aprobForm[key].fecha}
                          onChange={(e) =>
                            setAprobForm({
                              ...aprobForm,
                              [key]: { ...aprobForm[key], fecha: e.target.value },
                            })
                          }
                          className="w-full px-2.5 py-1.5 text-xs font-mono border border-slate-300 rounded bg-white"
                        />
                      </div>
                    ))}
                    <div className="md:col-span-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditFichaBlock(null)}
                        className="px-3 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        className="px-4 py-1.5 text-xs font-semibold text-white bg-[#0B3B28] rounded"
                      >
                        Guardar aprobaciones
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'Elaborado por', data: car.elaboradoPor },
                      { label: 'Revisado por', data: car.revisadoPor },
                      { label: 'Aprobado por', data: car.aprobadoPor },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="border border-slate-200 rounded-md p-3.5 bg-slate-50/50 space-y-1"
                      >
                        <div className="text-[11px] font-semibold text-slate-500 uppercase">
                          {item.label}
                        </div>
                        <div className="font-bold text-slate-900">{item.data.nombre}</div>
                        <div className="text-slate-700">{item.data.rol}</div>
                        <div className="font-mono text-[11px] text-slate-500">
                          Fecha: {item.data.fecha}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Registro de Versiones Consolidadas */}
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">
                    Registro de Versiones Consolidadas (Guardado Final del Proceso)
                  </h3>
                  <span className="font-mono text-[11px] text-slate-600 tabular-nums">
                    {state.versionesPublicadas.length} publicación(es)
                  </span>
                </div>

                {state.versionesPublicadas.length === 0 ? (
                  <div className="border border-slate-200 rounded-md p-3.5 bg-slate-50 text-xs text-slate-600">
                    Aún no se ha generado un <span className="font-semibold">Guardado Final del Proceso</span>.
                    Cuando finalice la revisión de los Puntos 01 a 06, utilice el botón superior{' '}
                    <span className="font-semibold">&ldquo;Guardado Final del Proceso&rdquo;</span>{' '}
                    para publicar y congelar una versión oficial.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                    {state.versionesPublicadas.map((ver) => (
                      <div key={ver.id} className="p-3 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-[#0B3B28]">
                              Versión {ver.version}
                            </span>
                            <span className="text-[11px] text-slate-500 font-mono">
                              {ver.fechaHora}
                            </span>
                            <span className="text-[11px] font-semibold text-emerald-800">
                              Publicada por {ver.publicadoPor} ({ver.rolPublicador})
                            </span>
                          </div>
                          <div className="text-xs text-slate-700">{ver.resumenConsolidado}</div>
                        </div>
                        <div className="text-[11px] font-mono text-slate-600 shrink-0 tabular-nums">
                          Pasos {ver.actividadesCompletadas}/{ver.totalActividades} · Normas{' '}
                          {ver.normasValidadas}/{ver.totalNormas} · Asesorías{' '}
                          {ver.asesoriasCerradas}/{ver.totalAsesorias}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
