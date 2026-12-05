import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  CheckSquare,
  Download,
  FileSpreadsheet,
  GitBranch,
  Printer,
  Scale,
  Search,
  ShieldCheck,
  Square,
  Target,
  Wrench,
} from 'lucide-react';
import {
  CargoEvaluacion,
  clasificarNormas,
  evaluarCargosMasEstructurados,
} from '../data/caracterizacionData';
import { BackupCaracterizacion } from '../types/qms';
import { exportarCSV } from '../utils/rulesEngine';
import { FichaApprovals } from './FichaFinalPrintModal';

interface FichaProcesoViewProps {
  backupData: BackupCaracterizacion;
  loadingBackup: boolean;
  backupError: string | null;
  onOpenFichaPrint: (params: {
    evaluacion: CargoEvaluacion;
    approvals: FichaApprovals;
  }) => void;
}

type FichaSubTab = 'medicion' | 'recursos' | 'formatos' | 'aprobaciones';
type EtapaPHVA = 'Todos' | 'Planear' | 'Hacer' | 'Verificar' | 'Actuar';

const STAGE_STYLE: Record<string, string> = {
  Planear: 'bg-blue-50 text-blue-800 border-blue-200',
  Hacer: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Verificar: 'bg-amber-50 text-amber-800 border-amber-200',
  Actuar: 'bg-slate-100 text-slate-800 border-slate-300',
};

export const FichaProcesoView: React.FC<FichaProcesoViewProps> = ({
  backupData,
  loadingBackup,
  backupError,
  onOpenFichaPrint,
}) => {
  const evaluaciones = useMemo(
    () => evaluarCargosMasEstructurados(backupData),
    [backupData]
  );

  const mejorEvaluacion = evaluaciones[0];
  const [selectedCargoId, setSelectedCargoId] = useState<string>('');
  const [mostrarComparativo, setMostrarComparativo] = useState(false);

  const [etapaFilter, setEtapaFilter] = useState<EtapaPHVA>('Todos');
  const [searchPaso, setSearchPaso] = useState('');
  const [pasosVerificados, setPasosVerificados] = useState<Record<string, boolean>>({});

  const [fichaSubTab, setFichaSubTab] = useState<FichaSubTab>('medicion');
  const [searchControl, setSearchControl] = useState('');

  const evaluacionActiva = useMemo(() => {
    if (!evaluaciones.length) return undefined;
    return evaluaciones.find((e) => e.cargo.id === selectedCargoId) || mejorEvaluacion;
  }, [evaluaciones, mejorEvaluacion, selectedCargoId]);

  const [approvals, setApprovals] = useState<FichaApprovals>({
    elaboratedBy: {
      name: 'Camila Andrea Torres',
      role: 'Asesor de Calidad · Líder del Proceso',
      date: '2026-12-05',
      signature: 'Firma digital verificada',
    },
    reviewedBy: {
      name: 'Jefe de Calidad SGC',
      role: 'Coordinador SGI / Calidad',
      date: '2026-12-05',
      signature: 'Revisión conforme ISO 9001',
    },
    approvedBy: {
      name: backupData.organization.representativeName.trim() || 'Hernán Ramiro Rua López',
      role: 'Gerente General',
      date: '2026-12-05',
      signature: 'Aprobación Gerencia General',
    },
  });

  useEffect(() => {
    if (evaluacionActiva?.proceso) {
      const p = evaluacionActiva.proceso;
      setApprovals((prev) => ({
        elaboratedBy: {
          name: p.approvals.elaboratedBy.name || prev.elaboratedBy.name || evaluacionActiva.cargo.title,
          role: p.approvals.elaboratedBy.role || evaluacionActiva.cargo.title,
          date: p.approvals.elaboratedBy.date || '2026-12-05',
          signature: p.approvals.elaboratedBy.signature || prev.elaboratedBy.signature,
        },
        reviewedBy: {
          name: p.approvals.reviewedBy.name || prev.reviewedBy.name,
          role: p.approvals.reviewedBy.role || 'Coordinador SGI / Calidad',
          date: p.approvals.reviewedBy.date || '2026-12-05',
          signature: p.approvals.reviewedBy.signature || prev.reviewedBy.signature,
        },
        approvedBy: {
          name:
            p.approvals.approvedBy.name ||
            backupData.organization.representativeName.trim() ||
            'Hernán Ramiro Rua López',
          role: p.approvals.approvedBy.role || 'Gerente General',
          date: p.approvals.approvedBy.date || '2026-12-05',
          signature: p.approvals.approvedBy.signature || prev.approvedBy.signature,
        },
      }));
    }
  }, [evaluacionActiva?.cargo.id, backupData.organization.representativeName]);

  if (loadingBackup && !evaluacionActiva) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-12 text-center text-sm text-slate-600">
        Cargando caracterización oficial de procesos y cargos de {backupData.organization.name}...
      </div>
    );
  }

  if (!evaluacionActiva || !evaluacionActiva.proceso) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 space-y-3">
        <div className="text-base font-semibold text-slate-900">
          No se encontró información de procesos en el respaldo
        </div>
        <p className="text-sm text-slate-600">
          {backupError || 'Verifica que el archivo JSON de caracterización esté disponible.'}
        </p>
      </div>
    );
  }

  const { cargo, proceso } = evaluacionActiva;
  const { normasTecnicas, normasLegales } = clasificarNormas(proceso.legalAndTechnicalNorms);
  const competenciasLimpias = Array.from(new Set(cargo.competencies.map((c) => c.trim())));

  const conteoPHVA = {
    Planear: proceso.activities.filter((a) => a.stage === 'Planear').length,
    Hacer: proceso.activities.filter((a) => a.stage === 'Hacer').length,
    Verificar: proceso.activities.filter((a) => a.stage === 'Verificar').length,
    Actuar: proceso.activities.filter((a) => a.stage === 'Actuar').length,
  };

  const pasosFiltrados = proceso.activities.filter((act) => {
    const matchStage = etapaFilter === 'Todos' || act.stage === etapaFilter;
    const q = searchPaso.trim().toLowerCase();
    const matchQuery =
      !q ||
      act.name.toLowerCase().includes(q) ||
      (act.procedureDescription || '').toLowerCase().includes(q) ||
      act.responsibleRole.toLowerCase().includes(q);
    return matchStage && matchQuery;
  });

  const verificadosCount = proceso.activities.filter((a) => pasosVerificados[a.id]).length;

  const controlesFiltrados = proceso.measurementPlan.filter((c) => {
    const q = searchControl.trim().toLowerCase();
    if (!q) return true;
    return (
      c.activityName.toLowerCase().includes(q) ||
      c.variableToControl.toLowerCase().includes(q) ||
      c.acceptanceCriteria.toLowerCase().includes(q)
    );
  });

  const togglePaso = (id: string) => {
    setPasosVerificados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleExportFichaCSV = () => {
    exportarCSV(
      `Ficha_Final_${proceso.code}_${cargo.code}.csv`,
      [
        'Sección',
        'Ítem / Paso',
        'Ciclo PHVA / Tipo',
        'Detalle / Variable',
        'Criterio / Entrada-Salida',
        'Responsable',
      ],
      [
        [
          'IDENTIFICACION',
          `${proceso.code} · ${proceso.name}`,
          proceso.category,
          `Cargo Líder: ${cargo.title} (${cargo.code})`,
          `Alcance: ${proceso.scopeStart} -> ${proceso.scopeEnd}`,
          cargo.reportsTo,
        ],
        ['OBJETIVO', proceso.name, 'Estratégico', proceso.objective, proceso.productOrService, cargo.title],
        ...normasTecnicas.map((n, idx) => [
          'NORMA_TECNICA',
          `NT-${idx + 1}`,
          'Técnica',
          n,
          'Cumplimiento técnico obligatorio',
          cargo.title,
        ]),
        ...normasLegales.map((n, idx) => [
          'NORMA_LEGAL',
          `NL-${idx + 1}`,
          'Legal',
          n,
          'Cumplimiento normativo legal',
          cargo.title,
        ]),
        ...proceso.activities.map((a) => [
          'PASO_PROCESO',
          `Paso ${a.number}: ${a.name}`,
          a.stage,
          a.procedureDescription || a.description || 'Ejecución operativa',
          `E: ${a.inputs} | S: ${a.outputs}`,
          a.responsibleRole,
        ]),
        ...proceso.measurementPlan.map((m, idx) => [
          'PLAN_MEDICION',
          `Control ${idx + 1}: ${m.activityName}`,
          m.inspectionRecord,
          m.variableToControl,
          `${m.specification} · Criterio: ${m.acceptanceCriteria}`,
          m.inspectorRole,
        ]),
      ]
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Best-Structured Cargo Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-blue-800">
              <Award className="w-4 h-4 shrink-0" />
              <span>Cargo Mejor Estructurado Seleccionado</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-slate-700">{cargo.code}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono text-slate-700">{proceso.code}</span>
              <span className="text-slate-300">·</span>
              <span className="text-slate-700">Versión {proceso.version}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {cargo.title} — {proceso.name}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              {evaluacionActiva.esRecomendado
                ? `Seleccionado como el cargo mejor estructurado del respaldo (${evaluacionActiva.puntajeEstructura}/100 pts): `
                : `Comparando cargo seleccionado (${evaluacionActiva.puntajeEstructura}/100 pts): `}
              {evaluacionActiva.motivo}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleExportFichaCSV}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              <Download className="w-4 h-4" />
              <span>Exportar Ficha CSV</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenFichaPrint({ evaluacion: evaluacionActiva, approvals })}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF Ficha Final</span>
            </button>
          </div>
        </div>

        {/* Cargo Selector & Structural Comparison Toggle */}
        <div className="pt-4 border-t border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="cargo-select" className="text-xs font-semibold text-slate-700">
              Cargo / Proceso evaluado:
            </label>
            <select
              id="cargo-select"
              value={cargo.id}
              onChange={(e) => {
                setSelectedCargoId(e.target.value);
                setPasosVerificados({});
              }}
              className="bg-slate-50 border border-slate-300 text-slate-900 text-xs font-medium rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-600"
            >
              {evaluaciones.map((ev, idx) => (
                <option key={ev.cargo.id} value={ev.cargo.id}>
                  #{idx + 1} · {ev.cargo.title} ({ev.cargo.code}) —{' '}
                  {ev.proceso ? `${ev.proceso.code} · ${ev.puntajeEstructura} pts` : 'Sin proceso'}
                  {ev.esRecomendado ? ' [Mejor estructurado]' : ''}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => setMostrarComparativo((v) => !v)}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 text-left md:text-right"
          >
            {mostrarComparativo
              ? 'Ocultar matriz comparativa de cargos'
              : `Ver ranking estructural de los ${evaluaciones.length} cargos del respaldo`}
          </button>
        </div>

        {mostrarComparativo && (
          <div className="overflow-x-auto border border-slate-200 rounded-md">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">Ranking</th>
                  <th className="py-2.5 px-3 font-semibold">Cargo</th>
                  <th className="py-2.5 px-3 font-semibold">Proceso Asociado</th>
                  <th className="py-2.5 px-3 font-semibold">Tipo</th>
                  <th className="py-2.5 px-3 font-semibold text-right tabular-nums">Pasos</th>
                  <th className="py-2.5 px-3 font-semibold text-right tabular-nums">Controles</th>
                  <th className="py-2.5 px-3 font-semibold text-right tabular-nums">Puntaje</th>
                  <th className="py-2.5 px-3 font-semibold">Evaluación Estructural</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {evaluaciones.map((ev, idx) => (
                  <tr
                    key={ev.cargo.id}
                    className={ev.cargo.id === cargo.id ? 'bg-blue-50/50' : 'hover:bg-slate-50'}
                  >
                    <td className="py-2 px-3 font-mono tabular-nums font-semibold">#{idx + 1}</td>
                    <td className="py-2 px-3">
                      <button
                        type="button"
                        onClick={() => setSelectedCargoId(ev.cargo.id)}
                        className="font-semibold text-slate-900 hover:text-blue-700 text-left"
                      >
                        {ev.cargo.title}
                      </button>
                      <div className="font-mono text-[11px] text-slate-500">{ev.cargo.code}</div>
                    </td>
                    <td className="py-2 px-3 text-slate-700">
                      {ev.proceso ? `${ev.proceso.code} · ${ev.proceso.name}` : 'Sin proceso'}
                    </td>
                    <td className="py-2 px-3 text-slate-600">{ev.proceso?.category || '—'}</td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {ev.proceso?.activities.length ?? 0}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums">
                      {ev.proceso?.measurementPlan.length ?? 0}
                    </td>
                    <td className="py-2 px-3 text-right font-mono tabular-nums font-bold text-slate-900">
                      {ev.puntajeEstructura}
                    </td>
                    <td className="py-2 px-3 text-slate-600 max-w-xs">{ev.motivo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* 4 Summary Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Pasos del Proceso (PHVA)</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {proceso.activities.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            P:{conteoPHVA.Planear} · H:{conteoPHVA.Hacer} · V:{conteoPHVA.Verificar} · A:
            {conteoPHVA.Actuar}
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Normas Técnicas vs Legales</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {normasTecnicas.length} / {normasLegales.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {normasTecnicas.length} técnicas · {normasLegales.length} legales aplicables
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Controles de Medición</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {proceso.measurementPlan.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Variables, criterios y contingencias
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs font-medium text-slate-500">Formatos y Recursos</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1">
            {proceso.requiredFormats.length} /{' '}
            {proceso.technologicalResources.length + proceso.informationResources.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {proceso.requiredFormats.length} formatos · {competenciasLimpias.length} competencias
          </div>
        </div>
      </section>

      {/* 1. Proceso de la Empresa & 2. Objetivo del Proceso para la Empresa */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-200 pb-3">
            <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
            <span>1. Proceso de la Empresa y Alcance Operativo</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <div className="text-slate-500 font-medium">Organización</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {backupData.organization.name}
              </div>
              <div className="font-mono text-slate-500">NIT {backupData.organization.nit}</div>
            </div>
            <div>
              <div className="text-slate-500 font-medium">Proceso y Clasificación</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {proceso.code} — {proceso.name}
              </div>
              <div className="text-slate-600">
                Categoría: <span className="font-semibold">{proceso.category}</span> · Versión{' '}
                {proceso.version}
              </div>
            </div>
            <div>
              <div className="text-slate-500 font-medium">Cargo Líder del Proceso</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {cargo.title} ({cargo.code})
              </div>
              <div className="text-slate-600">
                Área: {cargo.department} · Reporta a {cargo.reportsTo}
              </div>
            </div>
            <div>
              <div className="text-slate-500 font-medium">Participantes del Proceso</div>
              <div className="text-slate-800 mt-0.5">{proceso.participants}</div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 space-y-2 text-xs">
            <div>
              <span className="font-semibold text-slate-800">Inicio del alcance: </span>
              <span className="text-slate-700">{proceso.scopeStart}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Fin del alcance: </span>
              <span className="text-slate-700">{proceso.scopeEnd}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Producto / Servicio: </span>
              <span className="text-slate-700">{proceso.productOrService}</span>
            </div>
            {proceso.currentProcedureSummary && (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-slate-700 leading-relaxed">
                <span className="font-semibold text-slate-900">Descripción del procedimiento: </span>
                {proceso.currentProcedureSummary}
              </div>
            )}
          </div>

          {proceso.globalInputs && proceso.globalInputs.length > 0 && (
            <div className="pt-2 space-y-1.5">
              <div className="text-xs font-semibold text-slate-800">
                Entradas Globales del Proceso ({proceso.globalInputs.length})
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-700">
                {proceso.globalInputs.map((inp, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="font-mono text-blue-700 font-semibold">{idx + 1}.</span>
                    <span>{inp}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-base border-b border-slate-200 pb-3">
            <Target className="w-4 h-4 text-blue-700 shrink-0" />
            <span>2. Objetivo del Proceso para la Empresa</span>
          </div>

          <div className="p-4 bg-blue-50/70 border border-blue-200 rounded-md space-y-1.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-blue-900">
              Propósito Central ({proceso.code})
            </div>
            <p className="text-sm font-medium text-slate-900 leading-relaxed">
              {proceso.objective}
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div>
              <div className="font-semibold text-slate-800">
                Alineación con la Misión Corporativa
              </div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {backupData.organization.mission}
              </p>
            </div>
            <div>
              <div className="font-semibold text-slate-800">Aporte a la Visión 2030</div>
              <p className="text-slate-600 mt-1 leading-relaxed">
                {backupData.organization.vision}
              </p>
            </div>
            <div className="pt-2 border-t border-slate-200">
              <div className="font-semibold text-slate-800">Perfil del Cargo ({cargo.code})</div>
              <div className="text-slate-600 mt-1">
                <span className="font-medium text-slate-800">Formación:</span> {cargo.education}
              </div>
              <div className="text-slate-600 mt-1">
                <span className="font-medium text-slate-800">Experiencia:</span> {cargo.experience}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Pasos que se deben dar en ese proceso */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <GitBranch className="w-4 h-4 text-blue-700 shrink-0" />
              <span>3. Pasos que se deben dar en el Proceso (Ciclo PHVA y Despliegue SIPOC)</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Secuencia operativa completa desde la planeación hasta la mejora continua. Marca los
              pasos verificados para validar la ejecución del proceso (
              <span className="font-mono font-semibold text-slate-900">
                {verificadosCount}/{proceso.activities.length}
              </span>{' '}
              verificados).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['Todos', 'Planear', 'Hacer', 'Verificar', 'Actuar'] as EtapaPHVA[]).map((stage) => (
              <button
                key={stage}
                type="button"
                onClick={() => setEtapaFilter(stage)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                  etapaFilter === stage
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {stage}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchPaso}
              onChange={(e) => setSearchPaso(e.target.value)}
              placeholder="Filtrar paso por actividad, descripción o responsable..."
              className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-md">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 w-10 text-center font-semibold">OK</th>
                <th className="py-2.5 px-3 w-14 text-center font-semibold">Paso</th>
                <th className="py-2.5 px-3 w-24 font-semibold">Ciclo</th>
                <th className="py-2.5 px-3 font-semibold">Actividad y Criterio de Ejecución</th>
                <th className="py-2.5 px-3 w-48 font-semibold">Entradas → Salidas (SIPOC)</th>
                <th className="py-2.5 px-3 w-36 font-semibold">Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {pasosFiltrados.map((act) => {
                const checked = Boolean(pasosVerificados[act.id]);
                const badgeClass =
                  STAGE_STYLE[act.stage] || 'bg-slate-100 text-slate-800 border-slate-300';
                return (
                  <tr
                    key={act.id}
                    className={checked ? 'bg-emerald-50/40' : 'hover:bg-slate-50'}
                  >
                    <td className="py-3 px-3 text-center align-top">
                      <button
                        type="button"
                        onClick={() => togglePaso(act.id)}
                        className="text-slate-500 hover:text-blue-700"
                        aria-label={`Marcar paso ${act.number}`}
                      >
                        {checked ? (
                          <CheckSquare className="w-4 h-4 text-emerald-700" />
                        ) : (
                          <Square className="w-4 h-4" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-3 text-center font-mono tabular-nums font-bold text-slate-700 align-top">
                      {String(act.number).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-3 align-top">
                      <span
                        className={`inline-block px-2 py-0.5 text-[11px] font-semibold border rounded ${badgeClass}`}
                      >
                        {act.stage}
                      </span>
                      {act.stepType && (
                        <div className="text-[11px] text-slate-500 mt-1 capitalize">
                          {act.stepType === 'decision'
                            ? 'Decisión'
                            : act.stepType === 'document'
                            ? 'Registro'
                            : 'Operación'}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top space-y-1">
                      <div className="font-semibold text-slate-900">{act.name}</div>
                      {(act.procedureDescription || act.description) && (
                        <div className="text-slate-600">
                          {act.procedureDescription || act.description}
                        </div>
                      )}
                      {act.decisionCriteria && (
                        <div className="inline-block px-2 py-1 bg-amber-50 border border-amber-200 rounded text-[11px] font-medium text-amber-900">
                          Criterio de decisión: {act.decisionCriteria}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 align-top text-slate-600 space-y-1">
                      <div>
                        <span className="font-semibold text-slate-800">Proveedor:</span>{' '}
                        {act.supplier}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Entrada:</span> {act.inputs}
                      </div>
                      <div>
                        <span className="font-semibold text-slate-800">Salida:</span> {act.outputs}
                      </div>
                    </td>
                    <td className="py-3 px-3 align-top font-medium text-slate-800">
                      {act.responsibleRole}
                    </td>
                  </tr>
                );
              })}
              {pasosFiltrados.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No hay pasos que coincidan con el filtro aplicado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Normas Técnicas & 5. Normas Legales */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <ShieldCheck className="w-4 h-4 text-blue-700 shrink-0" />
              <span>4. Normas Técnicas del Proceso</span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {normasTecnicas.length} normas
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Estándares técnicos nacionales e internacionales (ISO, NTC y buenas prácticas de
            manufactura eléctrica) que rigen la calidad y operación del proceso.
          </p>
          <ul className="divide-y divide-slate-200">
            {normasTecnicas.map((norma, idx) => (
              <li key={idx} className="py-3 flex items-start gap-3 text-xs">
                <span className="font-mono text-blue-700 font-bold shrink-0">
                  NT-{String(idx + 1).padStart(2, '0')}
                </span>
                <span className="text-slate-800 font-medium leading-relaxed">{norma}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <Scale className="w-4 h-4 text-amber-700 shrink-0" />
              <span>5. Normas Legales del Proceso</span>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-600 tabular-nums">
              {normasLegales.length} disposiciones
            </span>
          </div>
          <p className="text-xs text-slate-600">
            Decretos, resoluciones y reglamentos legales de cumplimiento obligatorio aplicables al
            desarrollo seguro y regulado del proceso en Colombia.
          </p>
          <ul className="divide-y divide-slate-200">
            {normasLegales.length > 0 ? (
              normasLegales.map((norma, idx) => (
                <li key={idx} className="py-3 flex items-start gap-3 text-xs">
                  <span className="font-mono text-amber-800 font-bold shrink-0">
                    NL-{String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="text-slate-800 font-medium leading-relaxed">{norma}</span>
                </li>
              ))
            ) : (
              <li className="py-4 text-xs text-slate-500">
                Este proceso agrupa sus requisitos en normativa técnica sectorial.
              </li>
            )}
          </ul>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-md text-xs text-slate-700">
            <span className="font-semibold text-slate-900">Políticas vinculadas: </span>
            {backupData.organization.policies.join(' · ')}
          </div>
        </div>
      </section>

      {/* 6. Caracterización del Proceso — "Ficha Final" */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <FileSpreadsheet className="w-4 h-4 text-blue-700 shrink-0" />
              <span>6. Caracterización del Proceso — "Ficha Final" ({proceso.code})</span>
            </div>
            <p className="text-xs text-slate-600 mt-1">
              Consolidado oficial ISO 9001 con plan de medición, recursos, formatos, indicadores y
              cuadro de aprobación listo para impresión PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenFichaPrint({ evaluacion: evaluacionActiva, approvals })}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md shrink-0"
          >
            <Printer className="w-4 h-4" />
            <span>Abrir Ficha Final para Imprimir / PDF</span>
          </button>
        </div>

        {/* Sub-tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            {
              id: 'medicion' as const,
              label: `Plan de Medición y Control (${proceso.measurementPlan.length})`,
            },
            {
              id: 'recursos' as const,
              label: 'Recursos, Infraestructura y Ambiente',
            },
            {
              id: 'formatos' as const,
              label: `Formatos (${proceso.requiredFormats.length}) e Indicadores (${proceso.indicators.length})`,
            },
            {
              id: 'aprobaciones' as const,
              label: 'Control Documental y Firmas de Aprobación',
            },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFichaSubTab(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors ${
                fichaSubTab === tab.id
                  ? 'bg-blue-700 text-white border-blue-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Sub-tab 1: Measurement Plan */}
        {fichaSubTab === 'medicion' && (
          <div className="space-y-3">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchControl}
                onChange={(e) => setSearchControl(e.target.value)}
                placeholder="Buscar variable de control o actividad..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-md">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  <tr>
                    <th className="py-2.5 px-3 font-semibold">#</th>
                    <th className="py-2.5 px-3 font-semibold">Actividad Controlada</th>
                    <th className="py-2.5 px-3 font-semibold">Variable / Especificación</th>
                    <th className="py-2.5 px-3 font-semibold">Criterio de Aceptación</th>
                    <th className="py-2.5 px-3 font-semibold">Registro</th>
                    <th className="py-2.5 px-3 font-semibold">Acción de Contingencia</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {controlesFiltrados.map((ctrl, idx) => (
                    <tr key={ctrl.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-500 align-top">
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 align-top">
                        {ctrl.activityName}
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          Inspector: {ctrl.inspectorRole}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 align-top">
                        <div className="font-medium text-slate-900">{ctrl.variableToControl}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {ctrl.specification}
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-emerald-800 font-medium align-top">
                        {ctrl.acceptanceCriteria}
                      </td>
                      <td className="py-2.5 px-3 text-slate-700 align-top">
                        {ctrl.inspectionRecord}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 align-top">
                        {ctrl.contingencyAction}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Sub-tab 2: Resources, Infrastructure, Environment, Competencies */}
        {fichaSubTab === 'recursos' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
            <div className="space-y-4">
              <div>
                <div className="font-bold text-slate-900 mb-2 flex items-center gap-2">
                  <Wrench className="w-3.5 h-3.5 text-blue-700" />
                  <span>Recursos Tecnológicos ({proceso.technologicalResources.length})</span>
                </div>
                <ul className="space-y-1 text-slate-700 list-disc pl-5">
                  {proceso.technologicalResources.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="font-bold text-slate-900 mb-2">
                  Recursos de Información ({proceso.informationResources.length})
                </div>
                <ul className="space-y-1 text-slate-700 list-disc pl-5">
                  {proceso.informationResources.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <div className="font-bold text-slate-900 mb-2">
                  Infraestructura y Equipos ({proceso.infrastructureAndEquipment.length})
                </div>
                <ul className="space-y-1 text-slate-700 list-disc pl-5">
                  {proceso.infrastructureAndEquipment.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="font-bold text-slate-900 mb-2">
                  Ambiente de Trabajo y SST ({proceso.workEnvironment.length})
                </div>
                <ul className="space-y-1 text-slate-700 list-disc pl-5">
                  {proceso.workEnvironment.map((r, idx) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-3 border-t border-slate-200">
                <div className="font-bold text-slate-900 mb-2">
                  Competencias Clave del Cargo ({competenciasLimpias.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {competenciasLimpias.map((c, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-1 bg-slate-100 border border-slate-200 rounded text-slate-800"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Sub-tab 3: Required Formats & Indicators */}
        {fichaSubTab === 'formatos' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
            <div className="space-y-3">
              <div className="font-bold text-slate-900">
                Formatos y Registros Requeridos ({proceso.requiredFormats.length})
              </div>
              <ul className="divide-y divide-slate-200 border border-slate-200 rounded-md">
                {proceso.requiredFormats.map((fmt, idx) => (
                  <li key={idx} className="px-3 py-2.5 flex items-center gap-2.5">
                    <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span className="font-mono text-[11px] text-slate-500 shrink-0">
                      FOR-{String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="text-slate-800 font-medium">{fmt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <div className="font-bold text-slate-900">
                Indicadores de Desempeño del Proceso ({proceso.indicators.length})
              </div>
              <div className="space-y-3">
                {proceso.indicators.map((ind) => (
                  <div
                    key={ind.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-md space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-slate-900 text-sm">{ind.name}</span>
                      <span className="font-mono font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        Meta: {ind.target}
                      </span>
                    </div>
                    <div className="font-mono text-[11px] text-slate-700 bg-white border border-slate-200 p-2 rounded">
                      Fórmula: {ind.formula}
                    </div>
                    <div className="flex items-center justify-between text-slate-600">
                      <span>Frecuencia: {ind.frequency}</span>
                      <span>Responsable: {ind.responsible}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Sub-tab 4: Editable Approvals for Ficha Final */}
        {fichaSubTab === 'aprobaciones' && (
          <div className="space-y-4 text-xs">
            <p className="text-slate-600">
              Completa o ajusta los responsables de Elaboró, Revisó y Aprobó antes de emitir la
              Ficha Final en PDF.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(
                [
                  { key: 'elaboratedBy', title: 'Elaboró' },
                  { key: 'reviewedBy', title: 'Revisó' },
                  { key: 'approvedBy', title: 'Aprobó' },
                ] as const
              ).map(({ key, title }) => (
                <div key={key} className="p-4 border border-slate-200 rounded-md space-y-3 bg-slate-50">
                  <div className="font-bold text-slate-900 text-sm">{title}</div>
                  <div>
                    <label className="block text-slate-600 mb-1">Nombre completo</label>
                    <input
                      type="text"
                      value={approvals[key].name}
                      onChange={(e) =>
                        setApprovals((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], name: e.target.value },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Cargo</label>
                    <input
                      type="text"
                      value={approvals[key].role}
                      onChange={(e) =>
                        setApprovals((prev) => ({
                          ...prev,
                          [key]: { ...prev[key], role: e.target.value },
                        }))
                      }
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-600 mb-1">Fecha</label>
                      <input
                        type="text"
                        value={approvals[key].date}
                        onChange={(e) =>
                          setApprovals((prev) => ({
                            ...prev,
                            [key]: { ...prev[key], date: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1">Sello / Firma</label>
                      <input
                        type="text"
                        value={approvals[key].signature}
                        onChange={(e) =>
                          setApprovals((prev) => ({
                            ...prev,
                            [key]: { ...prev[key], signature: e.target.value },
                          }))
                        }
                        className="w-full px-2.5 py-1.5 bg-white border border-slate-300 rounded text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
