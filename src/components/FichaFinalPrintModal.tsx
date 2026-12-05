import React from 'react';
import { Printer, X } from 'lucide-react';
import { clasificarNormas } from '../data/caracterizacionData';
import { BackupCaracterizacion, JobPositionBackup, ProcessBackup } from '../types/qms';

export interface FichaApprovals {
  elaboratedBy: { name: string; role: string; date: string; signature: string };
  reviewedBy: { name: string; role: string; date: string; signature: string };
  approvedBy: { name: string; role: string; date: string; signature: string };
}

interface FichaFinalPrintModalProps {
  organization: BackupCaracterizacion['organization'];
  proceso: ProcessBackup;
  cargo: JobPositionBackup;
  approvals: FichaApprovals;
  onClose: () => void;
}

export const FichaFinalPrintModal: React.FC<FichaFinalPrintModalProps> = ({
  organization,
  proceso,
  cargo,
  approvals,
  onClose,
}) => {
  const { normasTecnicas, normasLegales } = clasificarNormas(proceso.legalAndTechnicalNorms);
  const competenciasLimpias = Array.from(new Set(cargo.competencies.map((c) => c.trim())));

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 overflow-y-auto p-4 sm:p-8">
      <div className="max-w-5xl mx-auto bg-white text-slate-900 rounded-lg border border-slate-300 shadow-xl">
        {/* Non-printable Action Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print bg-slate-50 rounded-t-lg">
          <div className="text-sm font-semibold text-slate-800">
            Ficha Final de Caracterización de Proceso — {proceso.code} ({proceso.name})
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-slate-500 hover:text-slate-900 rounded-md"
              aria-label="Cerrar ficha final"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable ISO 9001 Process Characterization Sheet */}
        <div className="p-6 sm:p-8 space-y-5 text-xs">
          {/* Official ISO Header Table */}
          <table className="w-full border border-slate-900 border-collapse">
            <tbody>
              <tr>
                <td className="border border-slate-900 p-3 w-1/4 align-top">
                  <div className="font-bold text-sm text-slate-900">{organization.name}</div>
                  <div className="font-mono text-[11px] text-slate-600 mt-0.5">
                    NIT: {organization.nit}
                  </div>
                  <div className="text-[11px] text-slate-600 mt-1">{organization.sector}</div>
                </td>
                <td className="border border-slate-900 p-3 w-2/4 text-center align-middle">
                  <div className="text-[11px] uppercase tracking-wider text-slate-600 font-semibold">
                    Sistema de Gestión de Calidad · ISO 9001:2015
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-1">
                    CARACTERIZACIÓN DEL PROCESO — FICHA FINAL
                  </div>
                  <div className="text-xs font-semibold text-blue-800 mt-0.5">{proceso.name}</div>
                </td>
                <td className="border border-slate-900 p-3 w-1/4 font-mono text-[11px] space-y-1 align-top">
                  <div>
                    <span className="text-slate-500">Código:</span>{' '}
                    <span className="font-bold text-slate-900">{proceso.code}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Versión:</span>{' '}
                    <span className="font-bold text-slate-900">{proceso.version}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Vigencia:</span>{' '}
                    <span className="font-bold text-slate-900">{proceso.updatedAt}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Página:</span>{' '}
                    <span className="font-bold text-slate-900">{proceso.pageInfo}</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* 1. Identification & Objective */}
          <table className="w-full border border-slate-300 border-collapse print-break-inside-avoid">
            <tbody>
              <tr className="bg-slate-100">
                <th colSpan={4} className="border border-slate-300 px-3 py-1.5 text-left font-bold">
                  1. IDENTIFICACIÓN, CARGO LÍDER Y OBJETIVO DEL PROCESO
                </th>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50 w-1/5">
                  Tipo de Proceso
                </td>
                <td className="border border-slate-300 px-3 py-2 w-1/4">{proceso.category}</td>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50 w-1/5">
                  Cargo Líder Estructurado
                </td>
                <td className="border border-slate-300 px-3 py-2 font-semibold">
                  {cargo.title} ({cargo.code})
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                  Dependencia / Reporta a
                </td>
                <td className="border border-slate-300 px-3 py-2">
                  {cargo.department} · Reporta a {cargo.reportsTo}
                </td>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                  Participantes
                </td>
                <td className="border border-slate-300 px-3 py-2">{proceso.participants}</td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                  Objetivo para la Empresa
                </td>
                <td colSpan={3} className="border border-slate-300 px-3 py-2 leading-relaxed">
                  {proceso.objective}
                </td>
              </tr>
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                  Alcance (Inicio → Fin)
                </td>
                <td colSpan={3} className="border border-slate-300 px-3 py-2">
                  <span className="font-semibold">Inicia:</span> {proceso.scopeStart} ·{' '}
                  <span className="font-semibold">Finaliza:</span> {proceso.scopeEnd}
                </td>
              </tr>
              {proceso.globalInputs && proceso.globalInputs.length > 0 && (
                <tr>
                  <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                    Entradas Globales
                  </td>
                  <td colSpan={3} className="border border-slate-300 px-3 py-2">
                    {proceso.globalInputs.join(' · ')}
                  </td>
                </tr>
              )}
              <tr>
                <td className="border border-slate-300 px-3 py-2 font-semibold bg-slate-50">
                  Producto / Servicio
                </td>
                <td colSpan={3} className="border border-slate-300 px-3 py-2">
                  {proceso.productOrService}
                </td>
              </tr>
            </tbody>
          </table>

          {/* 2. Technical vs Legal Norms */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-break-inside-avoid">
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                2A. NORMAS TÉCNICAS DEL PROCESO ({normasTecnicas.length})
              </div>
              <ul className="p-3 space-y-1.5 list-disc pl-6 text-slate-800">
                {normasTecnicas.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                2B. NORMAS LEGALES DEL PROCESO ({normasLegales.length})
              </div>
              <ul className="p-3 space-y-1.5 list-disc pl-6 text-slate-800">
                {normasLegales.map((n, idx) => (
                  <li key={idx}>{n}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 3. PHVA Steps / SIPOC Table */}
          <div className="space-y-1.5">
            <div className="font-bold text-slate-900 border-b border-slate-300 pb-1">
              3. PASOS DEL PROCESO (CICLO PHVA Y DESPLIEGUE SIPOC — {proceso.activities.length} PASOS)
            </div>
            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="border border-slate-300 p-1.5 text-center w-10">#</th>
                  <th className="border border-slate-300 p-1.5 text-left w-20">Ciclo</th>
                  <th className="border border-slate-300 p-1.5 text-left">Actividad / Paso</th>
                  <th className="border border-slate-300 p-1.5 text-left w-28">Proveedor</th>
                  <th className="border border-slate-300 p-1.5 text-left w-36">Entradas / Salidas</th>
                  <th className="border border-slate-300 p-1.5 text-left w-28">Responsable</th>
                </tr>
              </thead>
              <tbody>
                {proceso.activities.map((act) => (
                  <tr key={act.id} className="print-break-inside-avoid">
                    <td className="border border-slate-300 p-1.5 text-center font-mono">
                      {act.number}
                    </td>
                    <td className="border border-slate-300 p-1.5 font-semibold">{act.stage}</td>
                    <td className="border border-slate-300 p-1.5">
                      <div className="font-medium text-slate-900">{act.name}</div>
                      {act.procedureDescription && (
                        <div className="text-[11px] text-slate-600 mt-0.5">
                          {act.procedureDescription}
                        </div>
                      )}
                      {act.decisionCriteria && (
                        <div className="text-[11px] font-semibold text-amber-800 mt-0.5">
                          Punto de decisión: {act.decisionCriteria}
                        </div>
                      )}
                    </td>
                    <td className="border border-slate-300 p-1.5">{act.supplier}</td>
                    <td className="border border-slate-300 p-1.5 text-[11px]">
                      <div>
                        <span className="font-semibold">E:</span> {act.inputs}
                      </div>
                      <div className="mt-0.5">
                        <span className="font-semibold">S:</span> {act.outputs}
                      </div>
                    </td>
                    <td className="border border-slate-300 p-1.5">{act.responsibleRole}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. Resources & Cargo Profile */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-break-inside-avoid">
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                4A. PERFIL DEL CARGO Y COMPETENCIAS ({cargo.code})
              </div>
              <div className="p-3 space-y-2">
                <div>
                  <span className="font-semibold">Educación:</span> {cargo.education}
                </div>
                <div>
                  <span className="font-semibold">Experiencia:</span> {cargo.experience}
                </div>
                <div>
                  <span className="font-semibold">Competencias clave:</span>{' '}
                  {competenciasLimpias.join(' · ')}
                </div>
              </div>
            </div>
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                4B. FORMATOS REQUERIDOS ({proceso.requiredFormats.length})
              </div>
              <ul className="p-3 space-y-1 list-disc pl-6">
                {proceso.requiredFormats.map((f, idx) => (
                  <li key={idx}>{f}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* 5. Infrastructure, Tech, Info, Work Environment */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print-break-inside-avoid">
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                5A. RECURSOS TECNOLÓGICOS E INFORMACIÓN
              </div>
              <div className="p-3 space-y-2">
                <div>
                  <span className="font-semibold">Tecnológicos:</span>{' '}
                  {proceso.technologicalResources.join(' ')}
                </div>
                <div>
                  <span className="font-semibold">Información Documentada:</span>{' '}
                  {proceso.informationResources.join(' ')}
                </div>
              </div>
            </div>
            <div className="border border-slate-300">
              <div className="bg-slate-100 border-b border-slate-300 px-3 py-1.5 font-bold">
                5B. INFRAESTRUCTURA Y AMBIENTE DE TRABAJO
              </div>
              <div className="p-3 space-y-2">
                <div>
                  <span className="font-semibold">Infraestructura:</span>{' '}
                  {proceso.infrastructureAndEquipment.join(' ')}
                </div>
                <div>
                  <span className="font-semibold">Ambiente de Trabajo:</span>{' '}
                  {proceso.workEnvironment.join(' ')}
                </div>
              </div>
            </div>
          </div>

          {/* 6. Indicators & Measurement Plan */}
          <div className="space-y-3 print-break-inside-avoid">
            <div className="font-bold text-slate-900 border-b border-slate-300 pb-1">
              6. INDICADORES Y PLAN DE MEDICIÓN Y CONTROL ({proceso.measurementPlan.length} CONTROLES)
            </div>
            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1.5 text-left">Indicador</th>
                  <th className="border border-slate-300 p-1.5 text-left">Fórmula</th>
                  <th className="border border-slate-300 p-1.5 text-left">Meta</th>
                  <th className="border border-slate-300 p-1.5 text-left">Frecuencia</th>
                  <th className="border border-slate-300 p-1.5 text-left">Responsable</th>
                </tr>
              </thead>
              <tbody>
                {proceso.indicators.map((ind) => (
                  <tr key={ind.id}>
                    <td className="border border-slate-300 p-1.5 font-semibold">{ind.name}</td>
                    <td className="border border-slate-300 p-1.5 font-mono text-[11px]">
                      {ind.formula}
                    </td>
                    <td className="border border-slate-300 p-1.5 font-mono font-bold">
                      {ind.target}
                    </td>
                    <td className="border border-slate-300 p-1.5">{ind.frequency}</td>
                    <td className="border border-slate-300 p-1.5">{ind.responsible}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-1.5 text-left">Actividad Controlada</th>
                  <th className="border border-slate-300 p-1.5 text-left">Variable a Controlar</th>
                  <th className="border border-slate-300 p-1.5 text-left">Criterio Aceptación</th>
                  <th className="border border-slate-300 p-1.5 text-left">Registro</th>
                  <th className="border border-slate-300 p-1.5 text-left">Contingencia</th>
                </tr>
              </thead>
              <tbody>
                {proceso.measurementPlan.map((ctrl) => (
                  <tr key={ctrl.id} className="print-break-inside-avoid">
                    <td className="border border-slate-300 p-1.5 font-medium">
                      {ctrl.activityName}
                    </td>
                    <td className="border border-slate-300 p-1.5">{ctrl.variableToControl}</td>
                    <td className="border border-slate-300 p-1.5">{ctrl.acceptanceCriteria}</td>
                    <td className="border border-slate-300 p-1.5">{ctrl.inspectionRecord}</td>
                    <td className="border border-slate-300 p-1.5">{ctrl.contingencyAction}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 7. Approvals Block */}
          <table className="w-full border border-slate-900 border-collapse print-break-inside-avoid">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-900 p-2 text-left w-1/3">ELABORÓ</th>
                <th className="border border-slate-900 p-2 text-left w-1/3">REVISÓ</th>
                <th className="border border-slate-900 p-2 text-left w-1/3">APROBÓ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-900 p-3 space-y-1">
                  <div className="font-bold text-slate-900">
                    {approvals.elaboratedBy.name || 'Por diligenciar'}
                  </div>
                  <div className="text-slate-600">{approvals.elaboratedBy.role}</div>
                  <div className="font-mono text-[11px] text-slate-500">
                    Fecha: {approvals.elaboratedBy.date}
                  </div>
                  <div className="pt-2 border-t border-dashed border-slate-300 font-mono text-[11px] text-slate-700">
                    Firma: {approvals.elaboratedBy.signature || '________________'}
                  </div>
                </td>
                <td className="border border-slate-900 p-3 space-y-1">
                  <div className="font-bold text-slate-900">
                    {approvals.reviewedBy.name || 'Por diligenciar'}
                  </div>
                  <div className="text-slate-600">{approvals.reviewedBy.role}</div>
                  <div className="font-mono text-[11px] text-slate-500">
                    Fecha: {approvals.reviewedBy.date}
                  </div>
                  <div className="pt-2 border-t border-dashed border-slate-300 font-mono text-[11px] text-slate-700">
                    Firma: {approvals.reviewedBy.signature || '________________'}
                  </div>
                </td>
                <td className="border border-slate-900 p-3 space-y-1">
                  <div className="font-bold text-slate-900">
                    {approvals.approvedBy.name || 'Por diligenciar'}
                  </div>
                  <div className="text-slate-600">{approvals.approvedBy.role}</div>
                  <div className="font-mono text-[11px] text-slate-500">
                    Fecha: {approvals.approvedBy.date}
                  </div>
                  <div className="pt-2 border-t border-dashed border-slate-300 font-mono text-[11px] text-slate-700">
                    Firma: {approvals.approvedBy.signature || '________________'}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
