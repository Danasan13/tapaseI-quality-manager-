import React, { useMemo, useState } from 'react';
import { Download, FileSpreadsheet, History, Printer, Search } from 'lucide-react';
import { ModuloQM, TAPASELQMState } from '../../types/qm';
import {
  esEstadoFinal,
  exportarExcelCSV,
  exportarExcelLibro,
  getPermisosEfectivosQM,
  QM_TODAY,
} from '../../utils/qmEngine';

interface InformesIndicadoresViewProps {
  state: TAPASELQMState;
  onOpenPrintReport: () => void;
}

export const InformesIndicadoresView: React.FC<InformesIndicadoresViewProps> = ({
  state,
  onOpenPrintReport,
}) => {
  const permisos = getPermisosEfectivosQM(state);

  const [busquedaHist, setBusquedaHist] = useState('');
  const [filtroModuloHist, setFiltroModuloHist] = useState<'Todos' | ModuloQM>('Todos');

  const kpis = useMemo(() => {
    const totalAse = state.asesorias.length;
    const cerradasAse = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
    const pctAse = totalAse > 0 ? Math.round((cerradasAse / totalAse) * 100) : 0;

    const totalAct = state.actividades.length;
    const cerradasAct = state.actividades.filter((a) => esEstadoFinal(a.estado)).length;
    const pctAct = totalAct > 0 ? Math.round((cerradasAct / totalAct) * 100) : 0;

    const totalComp = state.compromisos.length;
    const promAvanceComp =
      totalComp > 0
        ? Math.round(
            state.compromisos.reduce((acc, c) => acc + c.avancePorcentaje, 0) / totalComp
          )
        : 0;

    const totalHal = state.hallazgos.length;
    const cerradosHal = state.hallazgos.filter((h) => esEstadoFinal(h.estado)).length;

    const totalCapa = state.planesMejora.length;
    const cerradosCapa = state.planesMejora.filter((p) => esEstadoFinal(p.estado)).length;
    const pctCapa = totalCapa > 0 ? Math.round((cerradosCapa / totalCapa) * 100) : 0;

    const normasValidadas = state.normas.filter((n) => n.estadoValidacion === 'Validada').length;

    return {
      totalAse,
      cerradasAse,
      pctAse,
      totalAct,
      cerradasAct,
      pctAct,
      totalComp,
      promAvanceComp,
      totalHal,
      cerradosHal,
      totalCapa,
      cerradosCapa,
      pctCapa,
      normasValidadas,
      totalNormas: state.normas.length,
    };
  }, [state]);

  const historialFiltrado = useMemo(() => {
    const q = busquedaHist.trim().toLowerCase();
    return state.historial.filter((h) => {
      if (filtroModuloHist !== 'Todos' && h.modulo !== filtroModuloHist) return false;
      if (!q) return true;
      return (
        h.entidad.toLowerCase().includes(q) ||
        h.accion.toLowerCase().includes(q) ||
        h.detalle.toLowerCase().includes(q) ||
        h.usuario.toLowerCase().includes(q)
      );
    });
  }, [state.historial, busquedaHist, filtroModuloHist]);

  const descargarExcelAsesorias = () => {
    const headers = [
      'Código',
      'Título',
      'Área Solicitante',
      'Proceso Relacionado',
      'Responsable',
      'Fecha Solicitud',
      'Fecha Objetivo',
      'Prioridad',
      'Estado',
      'Etapas Completadas',
    ];
    const rows = state.asesorias.map((a) => [
      a.codigo,
      a.titulo,
      a.areaSolicitante,
      a.procesoRelacionado,
      a.responsable,
      a.fechaSolicitud,
      a.fechaObjetivo,
      a.prioridad,
      a.estado,
      `${a.etapas.filter((e) => esEstadoFinal(e.estado)).length}/11`,
    ]);
    exportarExcelLibro(
      `TAPASEL_Reporte_Asesorias_${QM_TODAY}.xls`,
      'Consolidado de Asesorías de Calidad',
      headers,
      rows
    );
  };

  const descargarExcelHallazgosYMejora = () => {
    const headers = [
      'Código CAPA',
      'Tipo Acción',
      'Asesoría',
      'Hallazgo Origen',
      'Descripción',
      'Responsable',
      'Fecha Inicio',
      'Fecha Cumplimiento',
      'Verificación de Eficacia',
      'Estado',
    ];
    const rows = state.planesMejora.map((p) => {
      const ase = state.asesorias.find((a) => a.id === p.asesoriaId);
      const hal = state.hallazgos.find((h) => h.id === p.hallazgoId);
      return [
        p.codigo,
        p.tipoAccion,
        ase?.codigo || 'N/A',
        hal?.codigo || 'N/A',
        p.descripcion,
        p.responsable,
        p.fechaInicio,
        p.fechaCumplimiento,
        p.verificacionEficacia,
        p.estado,
      ];
    });
    exportarExcelLibro(
      `TAPASEL_Planes_Mejoramiento_${QM_TODAY}.xls`,
      'Hallazgos y Planes de Mejoramiento (CAPA)',
      headers,
      rows
    );
  };

  const descargarCSVCompromisos = () => {
    const headers = [
      'Código',
      'Asesoría',
      'Descripción',
      'Área Responsable',
      'Responsable',
      'Fecha Compromiso',
      'Avance (%)',
      'Evidencia Verificación',
      'Estado',
    ];
    const rows = state.compromisos.map((c) => {
      const ase = state.asesorias.find((a) => a.id === c.asesoriaId);
      return [
        c.codigo,
        ase?.codigo || 'N/A',
        c.descripcion,
        c.areaResponsable,
        c.responsable,
        c.fechaCompromiso,
        c.avancePorcentaje,
        c.evidenciaVerificacion,
        c.estado,
      ];
    });
    exportarExcelCSV(`TAPASEL_Compromisos_${QM_TODAY}.csv`, headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header + Export Actions */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Informes e Indicadores</h1>
            <p className="text-xs text-slate-600 mt-0.5">
              Indicadores actualizados automáticamente a partir de los registros del sistema, reportes descargables en PDF y Excel, y auditoría de cambios.
            </p>
          </div>

          {permisos.exportarInformes && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onOpenPrintReport}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
              >
                <Printer className="w-4 h-4" />
                <span>Generar Informe PDF</span>
              </button>
              <button
                type="button"
                onClick={descargarExcelAsesorias}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Excel Asesorías (.xls)</span>
              </button>
              <button
                type="button"
                onClick={descargarExcelHallazgosYMejora}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#0B3B28] bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 rounded-md"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Excel CAPA (.xls)</span>
              </button>
              <button
                type="button"
                onClick={descargarCSVCompromisos}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-300 hover:bg-slate-200 rounded-md"
              >
                <Download className="w-4 h-4" />
                <span>Compromisos (.csv)</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Live KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-[11px] font-medium text-slate-500">Cierre de Asesorías</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0B3B28] mt-1">
            {kpis.pctAse}%
          </div>
          <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
            {kpis.cerradasAse} / {kpis.totalAse} completadas o cerradas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-[11px] font-medium text-slate-500">Cumplimiento Actividades</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {kpis.pctAct}%
          </div>
          <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
            {kpis.cerradasAct} / {kpis.totalAct} actividades ejecutadas
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-[11px] font-medium text-slate-500">Avance Compromisos</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {kpis.promAvanceComp}%
          </div>
          <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
            Promedio en {kpis.totalComp} compromisos
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-[11px] font-medium text-slate-500">Cierre Acciones CAPA</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-1">
            {kpis.pctCapa}%
          </div>
          <div className="text-[11px] text-slate-600 mt-1 font-mono tabular-nums">
            {kpis.cerradosCapa} / {kpis.totalCapa} planes cerrados
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-[11px] font-medium text-slate-500">Normas Validadas</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-[#0B3B28] mt-1">
            {kpis.normasValidadas}/{kpis.totalNormas}
          </div>
          <div className="text-[11px] text-slate-600 mt-1">
            Requisitos técnicos y legales
          </div>
        </div>
      </section>

      {/* Summary by Advisory */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="text-sm font-bold text-slate-900">
            Resumen Ejecutivo por Asesoría (Trazabilidad Consolidada)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Código</th>
                <th className="py-2.5 px-4 font-semibold">Área Solicitante</th>
                <th className="py-2.5 px-4 font-semibold">Etapas</th>
                <th className="py-2.5 px-4 font-semibold">Actividades</th>
                <th className="py-2.5 px-4 font-semibold">Compromisos</th>
                <th className="py-2.5 px-4 font-semibold">Hallazgos</th>
                <th className="py-2.5 px-4 font-semibold">CAPA</th>
                <th className="py-2.5 px-4 font-semibold">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-mono tabular-nums">
              {state.asesorias.map((a) => {
                const etDone = a.etapas.filter((e) => esEstadoFinal(e.estado)).length;
                const acts = state.actividades.filter((x) => x.asesoriaId === a.id);
                const actsDone = acts.filter((x) => esEstadoFinal(x.estado)).length;
                const comps = state.compromisos.filter((x) => x.asesoriaId === a.id);
                const compsDone = comps.filter((x) => esEstadoFinal(x.estado)).length;
                const hals = state.hallazgos.filter((x) => x.asesoriaId === a.id);
                const capas = state.planesMejora.filter((x) => x.asesoriaId === a.id);

                return (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-4 font-bold text-[#0B3B28]">{a.codigo}</td>
                    <td className="py-2.5 px-4 font-sans text-slate-800">{a.areaSolicitante}</td>
                    <td className="py-2.5 px-4">{etDone}/11</td>
                    <td className="py-2.5 px-4">
                      {actsDone}/{acts.length}
                    </td>
                    <td className="py-2.5 px-4">
                      {compsDone}/{comps.length}
                    </td>
                    <td className="py-2.5 px-4">{hals.length}</td>
                    <td className="py-2.5 px-4">{capas.length}</td>
                    <td className="py-2.5 px-4 font-sans font-semibold text-slate-900">
                      {a.estado}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Audit Trail / Change History */}
      <section className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
            <History className="w-4 h-4 text-[#0B3B28]" />
            <span>Historial de Cambios y Trazabilidad ({historialFiltrado.length})</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={busquedaHist}
                onChange={(e) => setBusquedaHist(e.target.value)}
                placeholder="Buscar en historial..."
                className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-md"
              />
            </div>
            <select
              value={filtroModuloHist}
              onChange={(e) => setFiltroModuloHist(e.target.value as 'Todos' | ModuloQM)}
              className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
            >
              <option value="Todos">Todos los módulos</option>
              <option value="caracterizacion">Caracterización</option>
              <option value="asesorias">Asesorías</option>
              <option value="diagnosticos">Diagnósticos</option>
              <option value="planificacion">Planificación</option>
              <option value="ejecucion">Ejecución</option>
              <option value="seguimiento">Seguimiento</option>
              <option value="hallazgos">Hallazgos</option>
              <option value="mejora">Planes de mejora</option>
              <option value="documentacion">Documentación</option>
              <option value="normas">Normas</option>
              <option value="usuarios">Usuarios</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
              <tr>
                <th className="py-2.5 px-3 font-semibold">Fecha y Hora</th>
                <th className="py-2.5 px-3 font-semibold">Módulo</th>
                <th className="py-2.5 px-3 font-semibold">Entidad / Acción</th>
                <th className="py-2.5 px-3 font-semibold">Detalle del cambio</th>
                <th className="py-2.5 px-3 font-semibold">Usuario y Rol</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {historialFiltrado.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {h.fechaHora}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-700 capitalize">
                    {h.modulo}
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-[#0B3B28]">{h.entidad}</div>
                    <div className="font-mono text-[11px] text-slate-500">{h.accion}</div>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 max-w-md">{h.detalle}</td>
                  <td className="py-2.5 px-3">
                    <div className="font-medium text-slate-900">{h.usuario}</div>
                    <div className="text-[11px] text-slate-500">{h.rol}</div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
