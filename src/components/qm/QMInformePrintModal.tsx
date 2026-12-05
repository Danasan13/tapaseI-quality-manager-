import React from 'react';
import { Printer, X } from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import { TAPASELQMState } from '../../types/qm';
import { esEstadoFinal, QM_TODAY } from '../../utils/qmEngine';

interface QMInformePrintModalProps {
  state: TAPASELQMState;
  onClose: () => void;
}

export const QMInformePrintModal: React.FC<QMInformePrintModalProps> = ({ state, onClose }) => {
  const cerradas = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
  const actsCerradas = state.actividades.filter((a) => esEstadoFinal(a.estado)).length;
  const capaCerrados = state.planesMejora.filter((p) => esEstadoFinal(p.estado)).length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 overflow-y-auto p-4 md:p-8 print:static print:bg-white print:p-0 print:overflow-visible">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl border border-slate-300 print:shadow-none print:border-0">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between no-print">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Informe Ejecutivo de Asesoría de Calidad — {TAPASEL_CORPORATE_INFO.shortName}
            </h2>
            <p className="text-xs text-slate-600">
              Consolidado operativo de asesorías, hallazgos, planes CAPA y normas ({QM_TODAY}).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 rounded-md"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-5 text-xs text-slate-900 print:p-0">
          <div className="border-b-2 border-[#0B3B28] pb-3 flex items-start justify-between gap-4">
            <div>
              <div className="font-bold text-base text-[#0B3B28]">
                {TAPASEL_CORPORATE_INFO.companyName}
              </div>
              <div className="text-[11px] text-slate-600">
                NIT {TAPASEL_CORPORATE_INFO.nit} · {TAPASEL_CORPORATE_INFO.processCode} —{' '}
                {TAPASEL_CORPORATE_INFO.processName}
              </div>
            </div>
            <div className="text-right font-mono text-[11px]">
              <div>Fecha: {QM_TODAY}</div>
              <div>DATOS DE DEMOSTRACIÓN</div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="border border-slate-300 p-3 rounded">
              <div className="text-[11px] text-slate-600">Asesorías Cerradas</div>
              <div className="text-lg font-bold font-mono">
                {cerradas} / {state.asesorias.length}
              </div>
            </div>
            <div className="border border-slate-300 p-3 rounded">
              <div className="text-[11px] text-slate-600">Actividades Completadas</div>
              <div className="text-lg font-bold font-mono">
                {actsCerradas} / {state.actividades.length}
              </div>
            </div>
            <div className="border border-slate-300 p-3 rounded">
              <div className="text-[11px] text-slate-600">Planes CAPA Cerrados</div>
              <div className="text-lg font-bold font-mono">
                {capaCerrados} / {state.planesMejora.length}
              </div>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-[#0B3B28] mb-2">Resumen de Asesorías de Calidad</h3>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 text-left">Código</th>
                  <th className="border border-slate-300 p-2 text-left">Título y Área</th>
                  <th className="border border-slate-300 p-2 text-left">Responsable</th>
                  <th className="border border-slate-300 p-2 text-center">Etapas</th>
                  <th className="border border-slate-300 p-2 text-left">Estado</th>
                </tr>
              </thead>
              <tbody>
                {state.asesorias.map((a) => (
                  <tr key={a.id}>
                    <td className="border border-slate-300 p-2 font-mono font-bold">{a.codigo}</td>
                    <td className="border border-slate-300 p-2">
                      <div className="font-semibold">{a.titulo}</div>
                      <div className="text-slate-600">{a.areaSolicitante}</div>
                    </td>
                    <td className="border border-slate-300 p-2">{a.responsable}</td>
                    <td className="border border-slate-300 p-2 text-center font-mono">
                      {a.etapas.filter((e) => esEstadoFinal(e.estado)).length}/11
                    </td>
                    <td className="border border-slate-300 p-2 font-semibold">{a.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div>
            <h3 className="font-bold text-[#0B3B28] mb-2">
              Hallazgos y Planes de Mejoramiento (CAPA)
            </h3>
            <table className="w-full border-collapse border border-slate-300 text-[11px]">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 text-left">Código</th>
                  <th className="border border-slate-300 p-2 text-left">Tipo</th>
                  <th className="border border-slate-300 p-2 text-left">Descripción</th>
                  <th className="border border-slate-300 p-2 text-left">Límite</th>
                  <th className="border border-slate-300 p-2 text-left">Estado</th>
                </tr>
              </thead>
              <tbody>
                {state.planesMejora.map((p) => (
                  <tr key={p.id}>
                    <td className="border border-slate-300 p-2 font-mono font-bold">{p.codigo}</td>
                    <td className="border border-slate-300 p-2">{p.tipoAccion}</td>
                    <td className="border border-slate-300 p-2">{p.descripcion}</td>
                    <td className="border border-slate-300 p-2 font-mono">{p.fechaCumplimiento}</td>
                    <td className="border border-slate-300 p-2 font-semibold">{p.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
