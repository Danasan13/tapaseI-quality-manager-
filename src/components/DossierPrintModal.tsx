import React from 'react';
import { Printer, X } from 'lucide-react';
import { TAPASEL_ORG } from '../data/tapaselProfile';
import { QMSState, TableroElectrico, UsuarioSistema } from '../types/qms';
import { evaluarValidacionNormativaOrden } from '../utils/rulesEngine';

interface DossierPrintModalProps {
  tablero: TableroElectrico;
  state: QMSState;
  usuario: UsuarioSistema;
  onClose: () => void;
}

export const DossierPrintModal: React.FC<DossierPrintModalProps> = ({
  tablero,
  state,
  usuario,
  onClose,
}) => {
  const esAuditor = usuario.rol === 'Auditor/Cliente';
  const orden = state.ordenes.find((o) => o.id === tablero.ordenId);
  const pais = state.paises.find((p) => p.id === orden?.paisId);
  const familia = state.familias.find((f) => f.id === tablero.familiaId);
  const normStatus = evaluarValidacionNormativaOrden(orden, state.normas);
  const planos = state.requisitosPlanos.filter(
    (p) => p.tableroId === tablero.id && p.estado === 'En vigor'
  );
  const materiales = state.recepcionesMaterial.filter((r) => r.tableroId === tablero.id);
  const ejecuciones = state.ejecuciones.filter((e) => e.tableroId === tablero.id);
  const ncs = state.noConformidades.filter((nc) => nc.tableroId === tablero.id);
  const dossier = state.dossiers.find((d) => d.tableroId === tablero.id);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 overflow-y-auto p-4 sm:p-8">
      <div className="max-w-4xl mx-auto bg-white text-slate-900 rounded-lg border border-slate-300 shadow-xl">
        {/* Non-printable Action Bar */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 no-print bg-slate-50 rounded-t-lg">
          <div className="text-sm font-semibold text-slate-800">
            Vista Previa de Impresión / PDF — Dossier de Calidad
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
              aria-label="Cerrar dossier"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="p-8 space-y-6 text-xs">
          {/* Mandatory MANIFESTACIÓN Demo Warning */}
          {tablero.entorno === 'MANIFESTACIÓN' && (
            <div className="p-3 bg-amber-50 border-2 border-amber-500 rounded text-amber-950 text-center font-semibold">
              AVISO DE TRAZABILIDAD: DOCUMENTO GENERADO EN ENTORNO DE DEMOSTRACIÓN (MANIFESTACIÓN) —
              DATOS DE PRUEBA SIN VALIDEZ COMERCIAL DE DESPACHO.
            </div>
          )}

          {/* Exception Warning (RN-04 / UAT-04) */}
          {tablero.conExcepcion && (
            <div className="p-4 bg-red-50 border-2 border-red-600 rounded text-red-950 space-y-1">
              <div className="font-bold text-sm">
                ADVERTENCIA: LIBERACIÓN AUTORIZADA POR EXCEPCIÓN (RN-04)
              </div>
              <div>
                <span className="font-semibold">Referencia Concesión:</span>{' '}
                {tablero.referenciaConcesion}
              </div>
              <div>
                <span className="font-semibold">Justificación Formal:</span>{' '}
                {tablero.justificacionExcepcion}
              </div>
            </div>
          )}

          {/* Corporate Header */}
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <div className="text-lg font-bold text-slate-900">{TAPASEL_ORG.name}</div>
              <div className="font-mono text-slate-600">
                NIT: {TAPASEL_ORG.nit} · {TAPASEL_ORG.sector}
              </div>
              <div className="text-slate-600 mt-1">
                Sistema de Gestión de Calidad ISO 9001:2015 · Dossier de Liberación de Producto
              </div>
            </div>
            <div className="text-right font-mono space-y-0.5">
              <div className="font-bold text-sm">{tablero.numeroOF}</div>
              <div>Serie: {tablero.numeroSerie}</div>
              <div>Lote: {tablero.lote}</div>
              <div>Estado: {tablero.estado}</div>
            </div>
          </div>

          {/* General Panel Info */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 border border-slate-200 rounded print-break-inside-avoid">
            <div>
              <div className="text-slate-500">Cliente</div>
              <div className="font-semibold text-slate-900 mt-0.5">{orden?.cliente}</div>
            </div>
            <div>
              <div className="text-slate-500">Equipo / Tablero</div>
              <div className="font-semibold text-slate-900 mt-0.5">{tablero.nombreTablero}</div>
            </div>
            <div>
              <div className="text-slate-500">Familia</div>
              <div className="font-semibold text-slate-900 mt-0.5">{familia?.nombre}</div>
            </div>
            <div>
              <div className="text-slate-500">País / Normativa</div>
              <div className="font-semibold text-slate-900 mt-0.5">
                {pais?.nombre || 'Sin país'} ({normStatus.etiqueta})
              </div>
            </div>
          </div>

          {/* 1. Applicable Norms */}
          <div className="print-break-inside-avoid space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              1. Normativa Técnica y Legal Validada
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-700">
              {normStatus.normasVigentes.map((n) => (
                <li key={n.id}>
                  <span className="font-mono font-semibold">{n.codigo}</span> — {n.titulo} (
                  {n.entidadEmisora}, {n.edicionAnio})
                </li>
              ))}
            </ul>
          </div>

          {/* 2. Active Drawings */}
          <div className="print-break-inside-avoid space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              2. Planos As-Built En Vigor
            </h3>
            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-2 text-left">Código</th>
                  <th className="p-2 text-left">Título</th>
                  <th className="p-2 text-left">Revisión</th>
                  <th className="p-2 text-left">Aprobación</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {planos.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2 font-mono">{p.codigoPlano}</td>
                    <td className="p-2">{p.titulo}</td>
                    <td className="p-2 font-mono">{p.revision}</td>
                    <td className="p-2">
                      {p.aprobadoPor} ({p.fechaAprobacion})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 3. Material Traceability */}
          <div className="print-break-inside-avoid space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              3. Trazabilidad de Materiales Críticos
            </h3>
            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-2 text-left">Componente</th>
                  <th className="p-2 text-left">Lote</th>
                  <th className="p-2 text-left">Certificado</th>
                  {!esAuditor && <th className="p-2 text-left">Proveedor</th>}
                  <th className="p-2 text-left">Dictamen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {materiales.map((m) => (
                  <tr key={m.id}>
                    <td className="p-2">
                      {m.componente} ({m.referenciaFabricante})
                    </td>
                    <td className="p-2 font-mono">{m.lote}</td>
                    <td className="p-2 font-mono">{m.certificadoRef}</td>
                    {!esAuditor && <td className="p-2">{m.proveedorInterno}</td>}
                    <td className="p-2">{m.resultado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. Inspections and Final Tests */}
          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              4. Registro de Inspecciones en Proceso y Pruebas Finales
            </h3>
            <table className="w-full border border-slate-300 border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-300">
                  <th className="p-2 text-left">Etapa / Punto</th>
                  <th className="p-2 text-left">Plano</th>
                  <th className="p-2 text-left">Instrumento (Calib.)</th>
                  <th className="p-2 text-right">Lectura</th>
                  <th className="p-2 text-left">Dictamen</th>
                  <th className="p-2 text-left">Inspector / Cierre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {ejecuciones.map((ej) => (
                  <tr key={ej.id}>
                    <td className="p-2">
                      <span className="font-mono font-semibold">{ej.puntoCodigo}</span> ({ej.etapa})
                    </td>
                    <td className="p-2 font-mono">
                      {ej.codigoPlano} {ej.revisionPlano}
                    </td>
                    <td className="p-2 font-mono">
                      {ej.instrumentoCodigo
                        ? `${ej.instrumentoCodigo} (${ej.instrumentoFechaCalibracion})`
                        : 'N/A'}
                    </td>
                    <td className="p-2 text-right font-mono">
                      {ej.valorMedido !== undefined ? `${ej.valorMedido} ${ej.unidad}` : 'Atributo'}
                    </td>
                    <td className="p-2 font-semibold">
                      {ej.resultado === 'De acuerdo a' ? 'APROBADO' : ej.resultado}
                    </td>
                    <td className="p-2">
                      {ej.inspectorNombre} · <span className="font-mono">{ej.horaCierre}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 5. Non-Conformities Summary */}
          <div className="print-break-inside-avoid space-y-2">
            <h3 className="text-sm font-bold text-slate-900 border-b border-slate-300 pb-1">
              5. Resumen de No Conformidades ({ncs.length})
            </h3>
            {ncs.length === 0 ? (
              <p className="text-slate-600">0 No Conformidades registradas durante la fabricación.</p>
            ) : (
              <ul className="list-disc pl-5 space-y-1">
                {ncs.map((n) => (
                  <li key={n.id}>
                    <span className="font-mono font-semibold">{n.codigoNC}</span> [{n.estado}]:{' '}
                    {n.descripcionHallazgo}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* 6. Signatures */}
          <div className="grid grid-cols-2 gap-6 pt-6 border-t border-slate-300 print-break-inside-avoid">
            <div className="border border-slate-300 rounded p-4">
              <div className="text-slate-500">Responsable de Calidad (Aprobación Liberación)</div>
              <div className="font-semibold text-slate-900 mt-3">
                {tablero.autorizadoPor || dossier?.liberadoPor || 'Pendiente de Firma'}
              </div>
              <div className="font-mono text-slate-500 mt-1">
                Fecha: {tablero.fechaLiberacion || 'Pendiente'}
              </div>
            </div>
            <div className="border border-slate-300 rounded p-4">
              <div className="text-slate-500">Representación Técnica — TAPASEL S.A.S.</div>
              <div className="font-semibold text-slate-900 mt-3">
                {TAPASEL_ORG.representativeName}
              </div>
              <div className="font-mono text-slate-500 mt-1">NIT {TAPASEL_ORG.nit}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
