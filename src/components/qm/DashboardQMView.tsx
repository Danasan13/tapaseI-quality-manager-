import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  ShieldCheck,
} from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import { ModuloQM, SeccionCaracterizacion, TAPASELQMState } from '../../types/qm';
import {
  esEstadoFinal,
  getAlertasVencimiento,
  getPermisosEfectivosQM,
} from '../../utils/qmEngine';
import { QMStatusText } from './QMStatusText';

interface DashboardQMViewProps {
  state: TAPASELQMState;
  onNavigate: (modulo: ModuloQM) => void;
  onSelectPuntoProceso: (sec: SeccionCaracterizacion) => void;
}

const PUNTOS_RESUMEN: {
  id: SeccionCaracterizacion;
  num: string;
  titulo: string;
  sub: string;
}[] = [
  { id: 'identificacion', num: '01', titulo: 'Proceso e Identificación', sub: 'Contexto, alcance, entradas/salidas' },
  { id: 'objetivo', num: '02', titulo: 'Objetivo e Importancia', sub: 'Propósito estratégico y KPIs' },
  { id: 'actividades', num: '03', titulo: 'Pasos y Actividades', sub: 'Flujo PHVA y estado operativo' },
  { id: 'normas_tecnicas', num: '04', titulo: 'Normas Técnicas', sub: 'Estándares y criterios' },
  { id: 'normas_legales', num: '05', titulo: 'Normas Legales', sub: 'Marco legal y evidencias' },
  { id: 'ficha_final', num: '06', titulo: 'Ficha Final y PDF', sub: 'Consolidado y versiones' },
];

export const DashboardQMView: React.FC<DashboardQMViewProps> = ({
  state,
  onNavigate,
  onSelectPuntoProceso,
}) => {
  const permisos = getPermisosEfectivosQM(state);
  const alertas = getAlertasVencimiento(state);

  const asesoriasTotal = state.asesorias.length;
  const asesoriasCerradas = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
  const actividadesPendientes = state.actividades.filter((a) => !esEstadoFinal(a.estado));
  const compromisosPendientes = state.compromisos.filter((c) => !esEstadoFinal(c.estado));
  const hallazgosAbiertos = state.hallazgos.filter((h) => !esEstadoFinal(h.estado));
  const accionesMejoraActivas = state.planesMejora.filter((p) => !esEstadoFinal(p.estado));
  const cumplimientoPromedio =
    state.diagnosticos.length > 0
      ? Math.round(
          state.diagnosticos.reduce((acc, d) => acc + d.nivelCumplimiento, 0) /
            state.diagnosticos.length
        )
      : 0;

  const pasosCompletados = state.caracterizacion.actividades.filter(
    (p) => p.estado === 'Completada'
  ).length;
  const totalPasos = state.caracterizacion.actividades.length;

  return (
    <div className="space-y-6">
      {/* Corporate Banner */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#0B3B28]">
              <span>{TAPASEL_CORPORATE_INFO.companyName}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono">NIT {TAPASEL_CORPORATE_INFO.nit}</span>
              <span className="text-slate-300">·</span>
              <span className="font-mono">{state.caracterizacion.codigoProceso}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {TAPASEL_CORPORATE_INFO.processName}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Administración integral del proceso liderado por el cargo{' '}
              <span className="font-semibold text-slate-900">
                Asesor de Calidad (TAP-AL-002)
              </span>{' '}
              para la fabricación de tableros eléctricos. Estado actual del proceso:{' '}
              <span className="font-bold text-[#0B3B28]">{state.estadoProceso}</span>
              {state.ultimoGuardadoAt ? ` · Último guardado: ${state.ultimoGuardadoAt}` : ''}.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0 self-start lg:self-center">
            <button
              type="button"
              onClick={() => onSelectPuntoProceso('ficha_final')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
            >
              <span>Ficha Final ({state.caracterizacion.codigoProceso})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            {permisos.verModulo.asesorias && (
              <button
                type="button"
                onClick={() => onNavigate('asesorias')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Ir a Gestión de asesorías</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Puntos 01-06 Quick Process Map */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
              Estructura del Proceso Ciclo SET (Puntos 01 a 06)
            </span>
            <span className="text-xs font-mono text-slate-600 tabular-nums">
              Pasos completados: {pasosCompletados}/{totalPasos} · Versiones publicadas:{' '}
              {state.versionesPublicadas.length}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {PUNTOS_RESUMEN.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectPuntoProceso(p.id)}
                className="text-left p-3 rounded-md border border-slate-200 bg-slate-50 hover:bg-emerald-50/60 hover:border-[#0B3B28] transition-colors space-y-1"
              >
                <div className="text-[10px] font-mono font-bold text-[#0B3B28]">
                  PUNTO {p.num}
                </div>
                <div className="text-xs font-bold text-slate-900">{p.titulo}</div>
                <div className="text-[11px] text-slate-600 leading-snug">{p.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 4 Main Indicator Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Asesorías Realizadas / Total</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {asesoriasCerradas} / {asesoriasTotal}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {asesoriasTotal - asesoriasCerradas} en curso o pendientes
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Actividades y Compromisos Pendientes</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {actividadesPendientes.length + compromisosPendientes.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            {actividadesPendientes.length} actividades · {compromisosPendientes.length} compromisos
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Hallazgos y Acciones de Mejora</div>
          <div className="text-2xl font-bold text-slate-900 font-mono tabular-nums mt-1.5">
            {hallazgosAbiertos.length} / {accionesMejoraActivas.length}
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Hallazgos abiertos · Planes CAPA activos
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <div className="text-xs font-medium text-slate-500">Cumplimiento Diagnósticos</div>
          <div className="text-2xl font-bold text-[#0B3B28] font-mono tabular-nums mt-1.5">
            {cumplimientoPromedio}%
          </div>
          <div className="text-xs text-slate-600 mt-1">
            Promedio sobre {state.diagnosticos.length} procesos evaluados
          </div>
        </div>
      </section>

      {/* Deadline Alerts & Pending Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              <span>Alertas de Actividades y Compromisos Próximos a Vencer</span>
            </div>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {alertas.length} alertas
            </span>
          </div>

          {alertas.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 mx-auto mb-1.5" />
              Sin actividades o compromisos próximos a vencer en los próximos 7 días.
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {alertas.map((al) => (
                <div key={al.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-slate-900">
                      <span className="font-mono text-[#0B3B28]">{al.codigo}</span> · {al.tipo}
                    </div>
                    <div className="text-xs text-slate-700 truncate">{al.titulo}</div>
                    <div className="text-[11px] text-slate-500">
                      Responsable: {al.responsable} · Límite:{' '}
                      <span className="font-mono">{al.fechaLimite}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <div
                      className={`text-xs font-semibold font-mono tabular-nums ${
                        al.diasRestantes < 0 ? 'text-red-700' : 'text-amber-800'
                      }`}
                    >
                      {al.diasRestantes < 0
                        ? `Vencida (${Math.abs(al.diasRestantes)}d)`
                        : al.diasRestantes === 0
                        ? 'Vence hoy'
                        : `En ${al.diasRestantes} día(s)`}
                    </div>
                    {permisos.verModulo[al.modulo] && (
                      <button
                        type="button"
                        onClick={() => onNavigate(al.modulo)}
                        className="text-[11px] font-semibold text-[#0B3B28] hover:underline"
                      >
                        Gestionar →
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <CalendarClock className="w-4 h-4 text-[#0B3B28]" />
              <span>Asesorías Activas y Estado del Flujo (11 Etapas)</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('asesorias')}
              className="text-xs font-semibold text-[#0B3B28] hover:underline"
            >
              Ver todas
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {state.asesorias.map((as) => {
              const completadas = as.etapas.filter((e) => esEstadoFinal(e.estado)).length;
              return (
                <div key={as.id} className="py-3 flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-0.5">
                    <div className="text-xs font-semibold text-slate-900">
                      <span className="font-mono text-[#0B3B28]">{as.codigo}</span> ·{' '}
                      {as.areaSolicitante}
                    </div>
                    <div className="text-xs text-slate-700 truncate">{as.titulo}</div>
                    <div className="text-[11px] text-slate-500">
                      Etapa actual: {as.etapas[as.etapaActualIndex]?.nombre || 'Inicio'} (
                      <span className="font-mono tabular-nums">{completadas}/11</span>)
                    </div>
                  </div>
                  <div className="shrink-0">
                    <QMStatusText estado={as.estado} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Open Findings, Improvement Plans & Recent Change History */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
              <ShieldCheck className="w-4 h-4 text-[#0B3B28]" />
              <span>Hallazgos y Acciones de Mejora en Curso</span>
            </div>
            {permisos.verModulo.mejora && (
              <button
                type="button"
                onClick={() => onNavigate('mejora')}
                className="text-xs font-semibold text-[#0B3B28] hover:underline"
              >
                Ir a Planes CAPA
              </button>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="py-2 px-2.5 font-semibold">Código</th>
                  <th className="py-2 px-2.5 font-semibold">Descripción / Acción</th>
                  <th className="py-2 px-2.5 font-semibold">Límite</th>
                  <th className="py-2 px-2.5 font-semibold">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {state.planesMejora.map((plan) => (
                  <tr key={plan.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-2.5 font-mono font-semibold text-[#0B3B28] whitespace-nowrap">
                      {plan.codigo}
                    </td>
                    <td className="py-2.5 px-2.5 text-slate-700">
                      <div className="font-medium text-slate-900">{plan.tipoAccion}</div>
                      <div className="line-clamp-1">{plan.descripcion}</div>
                    </td>
                    <td className="py-2.5 px-2.5 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                      {plan.fechaCumplimiento}
                    </td>
                    <td className="py-2.5 px-2.5">
                      <QMStatusText estado={plan.estado} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="font-bold text-sm text-slate-900">
              Trazabilidad Reciente (Historial de Cambios)
            </div>
            {permisos.verModulo.informes && (
              <button
                type="button"
                onClick={() => onNavigate('informes')}
                className="text-xs font-semibold text-[#0B3B28] hover:underline"
              >
                Ver historial completo
              </button>
            )}
          </div>

          <div className="divide-y divide-slate-200">
            {state.historial.slice(0, 5).map((item) => (
              <div key={item.id} className="py-2.5 text-xs space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{item.entidad}</span>
                  <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {item.fechaHora}
                  </span>
                </div>
                <div className="text-slate-700">{item.detalle}</div>
                <div className="text-[11px] text-slate-500">
                  {item.usuario} · {item.rol}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
