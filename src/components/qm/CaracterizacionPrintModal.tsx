import React from 'react';
import { Printer, X } from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import { TAPASELQMState } from '../../types/qm';
import { esEstadoFinal } from '../../utils/qmEngine';

interface CaracterizacionPrintModalProps {
  state: TAPASELQMState;
  onClose: () => void;
}

export const CaracterizacionPrintModal: React.FC<CaracterizacionPrintModalProps> = ({
  state,
  onClose,
}) => {
  const c = state.caracterizacion;
  const totalAse = state.asesorias.length;
  const cerradasAse = state.asesorias.filter((a) => esEstadoFinal(a.estado)).length;
  const totalPendNormas =
    c.normasTecnicas.filter((n) => n.estadoVigencia === 'Pendiente de validación').length +
    c.normasLegales.filter((n) => n.estadoVigencia === 'Pendiente de validación').length;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 overflow-y-auto p-4 md:p-8 print:static print:bg-white print:p-0 print:overflow-visible">
      <div className="max-w-5xl mx-auto bg-white rounded-lg shadow-xl border border-slate-300 print:shadow-none print:border-0 print:max-w-none">
        {/* Modal Action Header (hidden when printing) */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print sticky top-0 bg-white rounded-t-lg z-10">
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Vista previa de exportación PDF — Ficha Final de Caracterización ({c.codigoProceso})
            </h2>
            <p className="text-xs text-slate-600">
              Utilice el diálogo de impresión del navegador y seleccione &ldquo;Guardar como PDF&rdquo;.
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
              className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              <X className="w-4 h-4" />
              <span>Cerrar</span>
            </button>
          </div>
        </div>

        {/* Printable ISO 9001 Characterization Sheet */}
        <div className="p-6 md:p-8 space-y-5 text-[11px] text-slate-900 leading-snug print:p-0">
          {/* Formal Header Block */}
          <table className="w-full border-collapse border border-slate-800">
            <tbody>
              <tr>
                <td className="border border-slate-800 p-3 w-1/4 bg-slate-50 align-middle">
                  <div className="font-bold text-xs text-[#0B3B28]">
                    {TAPASEL_CORPORATE_INFO.companyName}
                  </div>
                  <div className="font-mono text-[10px] text-slate-700 mt-0.5">
                    NIT {TAPASEL_CORPORATE_INFO.nit}
                  </div>
                  <div className="text-[10px] text-slate-600 mt-0.5">
                    {TAPASEL_CORPORATE_INFO.platformName}
                  </div>
                </td>
                <td className="border border-slate-800 p-3 w-2/4 text-center align-middle">
                  <div className="text-[10px] uppercase tracking-wider font-semibold text-slate-600">
                    Sistema de Gestión de la Calidad
                  </div>
                  <div className="text-sm font-bold text-slate-900 mt-0.5">
                    FICHA FINAL DE CARACTERIZACIÓN DEL PROCESO
                  </div>
                  <div className="text-xs font-semibold text-[#0B3B28] mt-0.5">
                    {c.nombreProceso}
                  </div>
                </td>
                <td className="border border-slate-800 p-2.5 w-1/4 font-mono text-[10px] space-y-1">
                  <div>
                    <span className="font-bold">Código:</span> {c.codigoProceso}
                  </div>
                  <div>
                    <span className="font-bold">Versión:</span> {c.version} ({state.estadoProceso})
                  </div>
                  <div>
                    <span className="font-bold">Tipo:</span> {c.tipoProceso}
                  </div>
                  <div>
                    <span className="font-bold">Actualizado:</span> {c.fechaActualizacion}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* Integrity Notice if pending norm validations exist */}
          {totalPendNormas > 0 && (
            <div className="border border-amber-400 bg-amber-50 px-3 py-2 text-[10px] text-amber-950">
              <span className="font-bold">Nota de validación normativa:</span> Esta ficha contiene{' '}
              <span className="font-mono font-bold">{totalPendNormas}</span> registro(s) normativo(s)
              con estado o campo marcado como{' '}
              <span className="font-bold">&ldquo;Pendiente de validación&rdquo;</span>. No se declara
              vigencia oficial sin verificación documental en fuente emisora.
            </div>
          )}

          {/* 1-5: Identificación, Tipo, Objetivo, Importancia, Alcance, Responsable */}
          <table className="w-full border-collapse border border-slate-800 print-break-inside-avoid">
            <tbody>
              <tr>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left w-1/4 font-bold">
                  1. Nombre y código del proceso
                </th>
                <td className="border border-slate-800 p-2 w-1/4">
                  <span className="font-mono font-bold">{c.codigoProceso}</span> — {c.nombreProceso}
                </td>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left w-1/6 font-bold">
                  2. Tipo de proceso
                </th>
                <td className="border border-slate-800 p-2 w-1/3">{c.tipoProceso}</td>
              </tr>
              <tr>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left font-bold">
                  3. Responsable / Líder
                </th>
                <td className="border border-slate-800 p-2" colSpan={3}>
                  <span className="font-semibold">{c.responsable}</span> · Cargo:{' '}
                  <span className="font-mono">{c.cargoResponsableCodigo}</span> ({c.cargoResponsableNombre})
                  <div className="text-[10px] text-slate-700 mt-0.5">
                    <span className="font-semibold">Participantes:</span> {c.participantes}
                  </div>
                </td>
              </tr>
              <tr>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left font-bold">
                  4. Objetivo del proceso
                </th>
                <td className="border border-slate-800 p-2" colSpan={3}>
                  {c.objetivo}
                </td>
              </tr>
              <tr>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left font-bold">
                  Importancia para TAPASEL S.A.S.
                </th>
                <td className="border border-slate-800 p-2" colSpan={3}>
                  {c.importanciaTAPASEL}
                </td>
              </tr>
              <tr>
                <th className="border border-slate-800 bg-slate-100 p-2 text-left font-bold">
                  5. Alcance (Inicio y Fin)
                </th>
                <td className="border border-slate-800 p-2" colSpan={3}>
                  <div>
                    <span className="font-bold">Inicia con:</span> {c.alcanceInicio}
                  </div>
                  <div className="mt-1">
                    <span className="font-bold">Finaliza con:</span> {c.alcanceFin}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* 6-10: SIPOC Proveedores, Entradas, Salidas, Clientes */}
          <table className="w-full border-collapse border border-slate-800 print-break-inside-avoid">
            <thead>
              <tr className="bg-[#0B3B28] text-white">
                <th className="border border-slate-800 p-2 text-left w-1/4">6. Proveedores</th>
                <th className="border border-slate-800 p-2 text-left w-1/4">7. Entradas</th>
                <th className="border border-slate-800 p-2 text-left w-1/4">9. Salidas</th>
                <th className="border border-slate-800 p-2 text-left w-1/4">10. Clientes</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-800 p-2 align-top">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.proveedores.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </td>
                <td className="border border-slate-800 p-2 align-top">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.entradas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </td>
                <td className="border border-slate-800 p-2 align-top">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.salidas.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </td>
                <td className="border border-slate-800 p-2 align-top">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.clientes.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </td>
              </tr>
            </tbody>
          </table>

          {/* 8. Actividades (Inicio a Cierre) */}
          <div className="space-y-1">
            <div className="font-bold text-xs text-[#0B3B28]">
              8. Descripción Lógica de Actividades (Inicio a Cierre · Ciclo PHVA y Flujo de Asesoría)
            </div>
            <table className="w-full border-collapse border border-slate-800">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-800 p-1.5 text-center w-8">#</th>
                  <th className="border border-slate-800 p-1.5 text-left w-16">PHVA</th>
                  <th className="border border-slate-800 p-1.5 text-left w-1/4">
                    Actividad y Etapa de Asesoría
                  </th>
                  <th className="border border-slate-800 p-1.5 text-left">Descripción operativa</th>
                  <th className="border border-slate-800 p-1.5 text-left w-1/5">Responsable</th>
                  <th className="border border-slate-800 p-1.5 text-left w-1/6">Registro / Control</th>
                  <th className="border border-slate-800 p-1.5 text-center w-20">Estado</th>
                </tr>
              </thead>
              <tbody>
                {c.actividades.map((act) => (
                  <tr key={act.id} className="print-break-inside-avoid">
                    <td className="border border-slate-800 p-1.5 text-center font-mono font-bold">
                      {act.orden}
                    </td>
                    <td className="border border-slate-800 p-1.5 font-semibold">{act.cicloPHVA}</td>
                    <td className="border border-slate-800 p-1.5">
                      <div className="font-semibold">{act.nombre}</div>
                      <div className="text-[9px] text-slate-600 mt-0.5">
                        Etapa: {act.etapaFlujoAsesoria}
                      </div>
                    </td>
                    <td className="border border-slate-800 p-1.5">{act.descripcion}</td>
                    <td className="border border-slate-800 p-1.5">{act.responsable}</td>
                    <td className="border border-slate-800 p-1.5">{act.registroControl}</td>
                    <td className="border border-slate-800 p-1.5 text-center font-semibold">
                      {act.estado || 'Pendiente'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 11. Recursos y 12. Documentos y Registros */}
          <table className="w-full border-collapse border border-slate-800 print-break-inside-avoid">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 p-2 text-left w-1/2">
                  11. Recursos del Proceso
                </th>
                <th className="border border-slate-800 p-2 text-left w-1/2">
                  12. Documentos y Registros (Incluye Control Documental SGC)
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-800 p-2 align-top space-y-2">
                  <div>
                    <span className="font-bold">Humanos:</span> {c.recursos.humanos.join(' · ')}
                  </div>
                  <div>
                    <span className="font-bold">Tecnológicos:</span>{' '}
                    {c.recursos.tecnologicos.join(' · ')}
                  </div>
                  <div>
                    <span className="font-bold">Infraestructura y equipos:</span>{' '}
                    {c.recursos.infraestructuraEquipos.join(' · ')}
                  </div>
                  <div>
                    <span className="font-bold">Información:</span> {c.recursos.informacion.join(' · ')}
                  </div>
                  <div>
                    <span className="font-bold">Ambiente de trabajo:</span>{' '}
                    {c.recursos.ambienteTrabajo.join(' · ')}
                  </div>
                </td>
                <td className="border border-slate-800 p-2 align-top space-y-2">
                  <ul className="list-disc pl-4 space-y-1">
                    {c.documentosRegistros.map((doc, idx) => (
                      <li key={idx}>{doc}</li>
                    ))}
                  </ul>
                  <div className="pt-1 border-t border-slate-300 text-[10px]">
                    <span className="font-bold">Documentos vigentes en módulo Documentación:</span>{' '}
                    {state.documentos
                      .filter((d) => d.estado === 'Vigente')
                      .map((d) => `${d.codigo} (v${d.version})`)
                      .join(', ')}
                  </div>
                </td>
              </tr>
            </tbody>
          </table>

          {/* 13. Indicadores y 14. Riesgos */}
          <div className="grid grid-cols-1 gap-4">
            <div className="print-break-inside-avoid">
              <div className="font-bold text-xs text-[#0B3B28] mb-1">
                13. Indicadores del Proceso (Metas y Seguimiento Activo)
              </div>
              <table className="w-full border-collapse border border-slate-800">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 p-1.5 text-left">Indicador</th>
                    <th className="border border-slate-800 p-1.5 text-left">Fórmula</th>
                    <th className="border border-slate-800 p-1.5 text-center">Meta</th>
                    <th className="border border-slate-800 p-1.5 text-center">Frecuencia</th>
                    <th className="border border-slate-800 p-1.5 text-left">Responsable</th>
                  </tr>
                </thead>
                <tbody>
                  {c.indicadores.map((ind) => (
                    <tr key={ind.id}>
                      <td className="border border-slate-800 p-1.5 font-semibold">{ind.nombre}</td>
                      <td className="border border-slate-800 p-1.5 font-mono text-[10px]">
                        {ind.formula}
                      </td>
                      <td className="border border-slate-800 p-1.5 text-center font-mono font-bold">
                        {ind.meta}
                      </td>
                      <td className="border border-slate-800 p-1.5 text-center">{ind.frecuencia}</td>
                      <td className="border border-slate-800 p-1.5">{ind.responsable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-[10px] text-slate-700 mt-1">
                Estado operativo actual en plataforma: {cerradasAse}/{totalAse} asesorías cerradas ·{' '}
                {state.hallazgos.length} hallazgos registrados · {state.planesMejora.length} acciones
                CAPA.
              </div>
            </div>

            <div className="print-break-inside-avoid">
              <div className="font-bold text-xs text-[#0B3B28] mb-1">
                14. Riesgos del Proceso y Controles Asociados
              </div>
              <table className="w-full border-collapse border border-slate-800">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-800 p-1.5 text-left w-20">Código</th>
                    <th className="border border-slate-800 p-1.5 text-left">Riesgo y Causa</th>
                    <th className="border border-slate-800 p-1.5 text-center w-16">Nivel</th>
                    <th className="border border-slate-800 p-1.5 text-left">Control Existente</th>
                    <th className="border border-slate-800 p-1.5 text-left w-1/5">Responsable</th>
                  </tr>
                </thead>
                <tbody>
                  {c.riesgos.map((r) => (
                    <tr key={r.id}>
                      <td className="border border-slate-800 p-1.5 font-mono font-bold">
                        {r.codigo}
                      </td>
                      <td className="border border-slate-800 p-1.5">
                        <div className="font-semibold">{r.descripcion}</div>
                        <div className="text-[10px] text-slate-600">Causa: {r.causaPotencial}</div>
                      </td>
                      <td className="border border-slate-800 p-1.5 text-center font-semibold">
                        {r.nivel}
                      </td>
                      <td className="border border-slate-800 p-1.5">{r.controlExistente}</td>
                      <td className="border border-slate-800 p-1.5">{r.responsable}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 15. Normas Técnicas y Legales Aplicables */}
          <div className="space-y-2 print-break-inside-avoid">
            <div className="font-bold text-xs text-[#0B3B28]">
              15. Normas Técnicas y Legales Aplicables (con Estado de Validación)
            </div>
            <table className="w-full border-collapse border border-slate-800">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-800 p-1.5 text-left w-28">Código</th>
                  <th className="border border-slate-800 p-1.5 text-left">Norma Técnica</th>
                  <th className="border border-slate-800 p-1.5 text-left w-32">Entidad</th>
                  <th className="border border-slate-800 p-1.5 text-left w-28">Año / Edición</th>
                  <th className="border border-slate-800 p-1.5 text-left">Alcance y Fuente</th>
                  <th className="border border-slate-800 p-1.5 text-left w-28">Validación</th>
                </tr>
              </thead>
              <tbody>
                {c.normasTecnicas.map((nt) => (
                  <tr key={nt.id}>
                    <td className="border border-slate-800 p-1.5 font-mono font-bold">
                      {nt.codigo}
                    </td>
                    <td className="border border-slate-800 p-1.5 font-semibold">{nt.nombre}</td>
                    <td className="border border-slate-800 p-1.5">{nt.entidadEmisora}</td>
                    <td className="border border-slate-800 p-1.5">{nt.anioEdicion}</td>
                    <td className="border border-slate-800 p-1.5">
                      <div>{nt.alcance}</div>
                      {nt.criteriosCumplimiento && (
                        <div className="text-[9px] text-slate-700 mt-0.5">
                          <span className="font-bold">Criterios:</span> {nt.criteriosCumplimiento}
                        </div>
                      )}
                      <div className="text-[9px] text-slate-600 mt-0.5">
                        Fuente: {nt.fuenteConsulta}
                      </div>
                    </td>
                    <td className="border border-slate-800 p-1.5 font-semibold">
                      {nt.estadoVigencia}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <table className="w-full border-collapse border border-slate-800">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-800 p-1.5 text-left w-1/4">Norma Legal</th>
                  <th className="border border-slate-800 p-1.5 text-left w-32">Entidad Emisora</th>
                  <th className="border border-slate-800 p-1.5 text-left w-24">Año</th>
                  <th className="border border-slate-800 p-1.5 text-left">
                    Requisitos, Evidencias y Fuente Verificable
                  </th>
                  <th className="border border-slate-800 p-1.5 text-left w-28">Validación</th>
                </tr>
              </thead>
              <tbody>
                {c.normasLegales.map((nl) => (
                  <tr key={nl.id}>
                    <td className="border border-slate-800 p-1.5 font-semibold">{nl.norma}</td>
                    <td className="border border-slate-800 p-1.5">{nl.entidadEmisora}</td>
                    <td className="border border-slate-800 p-1.5">{nl.anio}</td>
                    <td className="border border-slate-800 p-1.5">
                      <div>{nl.requisitosRelacionados}</div>
                      {nl.evidenciaCumplimiento && (
                        <div className="text-[9px] text-slate-700 mt-0.5">
                          <span className="font-bold">Evidencia:</span> {nl.evidenciaCumplimiento}
                        </div>
                      )}
                      <div className="text-[9px] text-slate-600 mt-0.5">
                        Fuente: {nl.fuenteVerificable}
                      </div>
                    </td>
                    <td className="border border-slate-800 p-1.5 font-semibold">
                      {nl.estadoVigencia}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Linked Quality Advisories Summary */}
          <div className="print-break-inside-avoid">
            <div className="font-bold text-xs text-[#0B3B28] mb-1">
              Asesorías de Calidad Vinculadas al Proceso (Gestión Activa)
            </div>
            <table className="w-full border-collapse border border-slate-800">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-800 p-1.5 text-left w-28">Código</th>
                  <th className="border border-slate-800 p-1.5 text-left">Título / Área</th>
                  <th className="border border-slate-800 p-1.5 text-left">Proceso Relacionado</th>
                  <th className="border border-slate-800 p-1.5 text-center w-20">Avance</th>
                  <th className="border border-slate-800 p-1.5 text-left w-24">Estado</th>
                </tr>
              </thead>
              <tbody>
                {state.asesorias.map((a) => {
                  const done = a.etapas.filter((e) => esEstadoFinal(e.estado)).length;
                  return (
                    <tr key={a.id}>
                      <td className="border border-slate-800 p-1.5 font-mono font-bold">
                        {a.codigo}
                      </td>
                      <td className="border border-slate-800 p-1.5">
                        <div className="font-semibold">{a.titulo}</div>
                        <div className="text-[9px] text-slate-600">{a.areaSolicitante}</div>
                      </td>
                      <td className="border border-slate-800 p-1.5">{a.procesoRelacionado}</td>
                      <td className="border border-slate-800 p-1.5 text-center font-mono">
                        {done}/11
                      </td>
                      <td className="border border-slate-800 p-1.5 font-semibold">{a.estado}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Formal Approvals Block */}
          <table className="w-full border-collapse border border-slate-800 print-break-inside-avoid">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-800 p-2 text-left w-1/3">Elaborado por</th>
                <th className="border border-slate-800 p-2 text-left w-1/3">Revisado por</th>
                <th className="border border-slate-800 p-2 text-left w-1/3">Aprobado por</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                {[c.elaboradoPor, c.revisadoPor, c.aprobadoPor].map((ap, i) => (
                  <td key={i} className="border border-slate-800 p-2.5 align-top space-y-1">
                    <div className="font-semibold">{ap.nombre}</div>
                    <div className="text-[10px] text-slate-700">{ap.rol}</div>
                    <div className="text-[10px] font-mono text-slate-600">Fecha: {ap.fecha}</div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
