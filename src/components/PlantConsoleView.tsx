import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Lock,
  MinusCircle,
  Upload,
  XCircle,
} from 'lucide-react';
import {
  EvidenciaAdjunta,
  QMSState,
  ResultadoEvaluacion,
  UsuarioSistema,
} from '../types/qms';
import { getEstadoEquipo, getPermisosRol } from '../utils/rulesEngine';

interface PlantConsoleViewProps {
  state: QMSState;
  usuario: UsuarioSistema;
  initialTableroId?: string;
  initialPuntoId?: string;
  reinspeccionDeId?: string;
  onRegistrarEvaluacion: (payload: {
    tableroId: string;
    puntoControlId: string;
    planoId: string;
    requisitoNormaId: string;
    resultado: ResultadoEvaluacion;
    valorMedido?: number;
    instrumentoId?: string;
    evidencias: EvidenciaAdjunta[];
    observaciones: string;
    reinspeccionDeId?: string;
    abrirNCAutomatica: boolean;
  }) => void;
  onGoToTablero: (tableroId: string) => void;
}

export const PlantConsoleView: React.FC<PlantConsoleViewProps> = ({
  state,
  usuario,
  initialTableroId,
  initialPuntoId,
  reinspeccionDeId,
  onRegistrarEvaluacion,
  onGoToTablero,
}) => {
  const permisos = getPermisosRol(usuario.rol);
  const puedeRegistrar = permisos.inspeccionProceso.crear || permisos.pruebasFinales.crear;

  const tablerosActivos = useMemo(
    () =>
      state.tableros.filter(
        (t) =>
          t.entorno === state.entornoActivo &&
          t.estado !== 'Liberado' &&
          t.estado !== 'Entregado'
      ),
    [state.tableros, state.entornoActivo]
  );

  const [tableroId, setTableroId] = useState<string>(
    initialTableroId || tablerosActivos[0]?.id || ''
  );

  const tablero = state.tableros.find((t) => t.id === tableroId) || tablerosActivos[0];
  const itp = state.planesInspeccion.find((p) => p.id === tablero?.planInspeccionId);
  const puntos = itp?.puntosControl || [];

  const [puntoId, setPuntoId] = useState<string>(initialPuntoId || puntos[0]?.id || '');
  const puntoSeleccionado = puntos.find((p) => p.id === puntoId) || puntos[0];

  const planosTablero = state.requisitosPlanos.filter((p) => p.tableroId === tablero?.id);
  const planoVigenteDefault =
    planosTablero.find((p) => p.estado === 'En vigor')?.id || planosTablero[0]?.id || '';

  const [planoId, setPlanoId] = useState<string>(planoVigenteDefault);
  const [instrumentoId, setInstrumentoId] = useState<string>('');
  const [resultado, setResultado] = useState<ResultadoEvaluacion>('De acuerdo a');
  const [valorMedido, setValorMedido] = useState<string>('');
  const [observaciones, setObservaciones] = useState<string>('');
  const [evidencias, setEvidencias] = useState<EvidenciaAdjunta[]>([]);
  const [abrirNCAutomatica, setAbrirNCAutomatica] = useState<boolean>(true);
  const [feedbackMsg, setFeedbackMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const instrumentosEntorno = useMemo(
    () => state.equiposMedicion.filter((eq) => eq.entorno === state.entornoActivo),
    [state.equiposMedicion, state.entornoActivo]
  );

  const instrumentoObj = instrumentosEntorno.find((i) => i.id === instrumentoId);
  const instrumentoEstado = instrumentoObj ? getEstadoEquipo(instrumentoObj) : null;

  const planoObj = planosTablero.find((p) => p.id === planoId);

  // Numeric Tolerance validation
  const valorNum = valorMedido.trim() !== '' ? Number(valorMedido) : undefined;
  const fueraDeTolerancia =
    puntoSeleccionado?.tipoMedicion === 'Numérico' &&
    valorNum !== undefined &&
    !Number.isNaN(valorNum) &&
    ((puntoSeleccionado.toleranciaMin !== undefined && valorNum < puntoSeleccionado.toleranciaMin) ||
      (puntoSeleccionado.toleranciaMax !== undefined && valorNum > puntoSeleccionado.toleranciaMax));

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setEvidencias((prev) => [
        ...prev,
        {
          id: `ev-${Date.now()}`,
          nombre: file.name,
          tipo: file.type.startsWith('image/') ? 'image' : 'document',
          dataUrl: String(reader.result || ''),
          fecha: '2026-12-04',
        },
      ]);
    };
    reader.readAsDataURL(file);
  };

  const handleAttachSamplePhoto = () => {
    // Generate clean SVG data URL representing a plant floor inspection photo
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="200" viewBox="0 0 320 200"><rect width="320" height="200" fill="#0f172a"/><rect x="16" y="16" width="288" height="168" rx="4" fill="#1e293b" stroke="#475569" stroke-width="2"/><rect x="36" y="36" width="60" height="90" fill="#334155" stroke="#94a3b8"/><rect x="116" y="36" width="88" height="20" fill="#b45309"/><rect x="116" y="66" width="88" height="20" fill="#1d4ed8"/><rect x="116" y="96" width="88" height="20" fill="#15803d"/><text x="36" y="162" fill="#e2e8f0" font-family="monospace" font-size="11">${tablero?.numeroSerie || 'TP-26'} · ${puntoSeleccionado?.codigo || 'INS'}</text></svg>`;
    const dataUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    setEvidencias((prev) => [
      ...prev,
      {
        id: `ev-demo-${Date.now()}`,
        nombre: `Evidencia_${tablero?.numeroSerie || 'Tablero'}_${puntoSeleccionado?.codigo || 'INS'}.svg`,
        tipo: 'image',
        dataUrl,
        fecha: '2026-12-04',
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedbackMsg(null);
    if (!tablero || !puntoSeleccionado) {
      setFeedbackMsg({ type: 'err', text: 'Seleccione un tablero y punto de control válido.' });
      return;
    }
    if (!planoId) {
      setFeedbackMsg({
        type: 'err',
        text: 'Debe asociar un plano aprobado/registrado del tablero.',
      });
      return;
    }
    if (puntoSeleccionado.requiereInstrumento) {
      if (!instrumentoId || !instrumentoObj) {
        setFeedbackMsg({
          type: 'err',
          text: 'Este punto requiere seleccionar un instrumento de medición calibrado (RN-05).',
        });
        return;
      }
      if (instrumentoEstado && !instrumentoEstado.seleccionable) {
        setFeedbackMsg({
          type: 'err',
          text: `RN-05: El instrumento ${instrumentoObj.codigo} se encuentra ${instrumentoEstado.estado} y no puede utilizarse para pruebas.`,
        });
        return;
      }
    }
    if (puntoSeleccionado.tipoMedicion === 'Numérico' && resultado === 'De acuerdo a') {
      if (valorNum === undefined || Number.isNaN(valorNum)) {
        setFeedbackMsg({ type: 'err', text: 'Ingrese el valor numérico medido.' });
        return;
      }
      if (fueraDeTolerancia) {
        setFeedbackMsg({
          type: 'err',
          text: 'El valor medido está fuera de tolerancia; seleccione "No conforme" o corrija la lectura.',
        });
        return;
      }
    }

    onRegistrarEvaluacion({
      tableroId: tablero.id,
      puntoControlId: puntoSeleccionado.id,
      planoId,
      requisitoNormaId: puntoSeleccionado.normaRefId || 'norm-retie',
      resultado,
      valorMedido: valorNum,
      instrumentoId: instrumentoId || undefined,
      evidencias,
      observaciones: observaciones.trim(),
      reinspeccionDeId,
      abrirNCAutomatica: resultado === 'No conforme' && abrirNCAutomatica,
    });

    setFeedbackMsg({
      type: 'ok',
      text: `Evaluación ${puntoSeleccionado.codigo} registrada como ${
        resultado === 'De acuerdo a' ? 'APROBADO (Inmutable RN-07)' : resultado
      }.`,
    });
    setValorMedido('');
    setObservaciones('');
    setEvidencias([]);
  };

  if (!tablero) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-10 text-center space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Sin tableros activos en planta ({state.entornoActivo})
        </h2>
        <p className="text-sm text-slate-500">
          Todos los tableros de este entorno se encuentran liberados o entregados.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Consola de Inspección en Planta
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Registro táctil en piso de planta con validación metrológica (RN-05) e inmutabilidad
            (RN-07).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onGoToTablero(tablero.id)}
          className="px-3.5 py-2 text-xs font-medium text-blue-700 border border-slate-300 bg-white hover:bg-slate-50 rounded-md whitespace-nowrap"
        >
          Ver Ficha 360° de {tablero.numeroOF}
        </button>
      </div>

      {!puedeRegistrar && (
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-900">
          El rol activo (<span className="font-semibold">{usuario.rol}</span>) tiene acceso de solo
          lectura en la Consola de Planta. Cambie a rol <span className="font-semibold">Inspector</span>{' '}
          en el menú lateral para registrar mediciones.
        </div>
      )}

      {reinspeccionDeId && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-900">
          Modo Reinspección (RN-07): Se creará un nuevo registro hijo vinculado al registro aprobado
          anterior, conservando el historial original intacto.
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-slate-200 rounded-lg p-5 sm:p-6 space-y-6"
      >
        {/* Step 1: Select Tablero & ITP Point */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              1. Tablero Eléctrico (OF / Serie / Lote)
            </label>
            <select
              value={tablero.id}
              onChange={(e) => {
                const newId = e.target.value;
                setTableroId(newId);
                const t = state.tableros.find((x) => x.id === newId);
                const plan = state.planesInspeccion.find((p) => p.id === t?.planInspeccionId);
                setPuntoId(plan?.puntosControl[0]?.id || '');
                const pls = state.requisitosPlanos.filter((p) => p.tableroId === newId);
                setPlanoId(pls.find((p) => p.estado === 'En vigor')?.id || pls[0]?.id || '');
              }}
              className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {tablerosActivos.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.numeroOF} · {t.nombreTablero} ({t.numeroSerie})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              2. Punto de Control ITP ({itp?.codigo})
            </label>
            <select
              value={puntoSeleccionado?.id || ''}
              onChange={(e) => {
                setPuntoId(e.target.value);
                setValorMedido('');
              }}
              className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {puntos.map((pt) => (
                <option key={pt.id} value={pt.id}>
                  [{pt.etapa}] {pt.codigo} — {pt.descripcion}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Selected Criterion Summary */}
        {puntoSeleccionado && (
          <div className="p-4 bg-slate-50 border border-slate-200 rounded-md text-sm space-y-1">
            <div className="text-xs font-semibold text-slate-500">
              Criterio de Aceptación ({puntoSeleccionado.etapa})
            </div>
            <div className="font-medium text-slate-900">{puntoSeleccionado.criterioAceptacion}</div>
            {puntoSeleccionado.tipoMedicion === 'Numérico' && (
              <div className="text-xs font-mono text-slate-600 pt-1">
                Rango permitido: {puntoSeleccionado.toleranciaMin} a {puntoSeleccionado.toleranciaMax}{' '}
                {puntoSeleccionado.unidad}
              </div>
            )}
          </div>
        )}

        {/* Drawing Revision & Instrument Selection (RN-05 & RN-06) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              3. Plano y Revisión Referenciada
            </label>
            <select
              value={planoId}
              onChange={(e) => setPlanoId(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              {planosTablero.length === 0 ? (
                <option value="">-- Sin planos cargados --</option>
              ) : (
                planosTablero.map((pl) => (
                  <option key={pl.id} value={pl.id}>
                    {pl.codigoPlano} · {pl.revision} ({pl.estado})
                  </option>
                ))
              )}
            </select>
            {planoObj?.estado === 'Obsoleto' && (
              <div className="mt-1.5 text-xs text-amber-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Atención: Está seleccionando una revisión Obsoleta (RN-06).</span>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              4. Instrumento de Medición (RN-05){' '}
              {puntoSeleccionado?.requiereInstrumento ? '*' : '(Opcional)'}
            </label>
            <select
              value={instrumentoId}
              onChange={(e) => setInstrumentoId(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
            >
              <option value="">-- Seleccionar equipo de medición --</option>
              {instrumentosEntorno.map((eq) => {
                const st = getEstadoEquipo(eq);
                return (
                  <option key={eq.id} value={eq.id} disabled={!st.seleccionable}>
                    {eq.codigo} · {eq.nombre} ({st.estado} — Vence {eq.fechaVencimiento})
                    {!st.seleccionable ? ' [BLOQUEADO]' : ''}
                  </option>
                );
              })}
            </select>
            {instrumentoEstado?.estado === 'Próximo a vencer' && (
              <div className="mt-1.5 text-xs text-amber-700 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>
                  Aviso preventivo: calibración vence en {instrumentoEstado.diasRestantes} días (&lt;
                  30 días).
                </span>
              </div>
            )}
            <div className="mt-1 text-[11px] text-slate-500 flex items-center gap-1">
              <Lock className="w-3 h-3" />
              <span>Equipos vencidos o bloqueados permanecen inhabilitados en el selector.</span>
            </div>
          </div>
        </div>

        {/* Numeric Measurement Input */}
        {puntoSeleccionado?.tipoMedicion === 'Numérico' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              5. Valor Medido ({puntoSeleccionado.unidad})
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                step="any"
                value={valorMedido}
                onChange={(e) => setValorMedido(e.target.value)}
                placeholder={`Ej. ${puntoSeleccionado.toleranciaMin ?? 0}`}
                className={`w-48 min-h-[44px] px-3 py-2 text-base font-mono border rounded-md ${
                  fueraDeTolerancia
                    ? 'border-red-500 bg-red-50 text-red-900'
                    : 'border-slate-300'
                }`}
              />
              <span className="text-sm font-mono text-slate-600">{puntoSeleccionado.unidad}</span>
              {valorNum !== undefined && !Number.isNaN(valorNum) && (
                <span
                  className={`text-xs font-medium ${
                    fueraDeTolerancia ? 'text-red-700' : 'text-emerald-700'
                  }`}
                >
                  {fueraDeTolerancia ? 'Fuera de tolerancia' : 'Dentro de tolerancia'}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Touch Buttons >= 44px */}
        <div>
          <div className="text-xs font-semibold text-slate-700 mb-2">
            Dictamen de Inspección (Botones Táctiles ≥ 44px)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => setResultado('De acuerdo a')}
              className={`min-h-[48px] px-4 py-3 rounded-md border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                resultado === 'De acuerdo a'
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>De acuerdo a</span>
            </button>

            <button
              type="button"
              onClick={() => setResultado('No conforme')}
              className={`min-h-[48px] px-4 py-3 rounded-md border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                resultado === 'No conforme'
                  ? 'bg-red-700 text-white border-red-700'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <XCircle className="w-5 h-5" />
              <span>No conforme</span>
            </button>

            <button
              type="button"
              onClick={() => setResultado('N / A')}
              className={`min-h-[48px] px-4 py-3 rounded-md border text-sm font-semibold flex items-center justify-center gap-2 transition-colors ${
                resultado === 'N / A'
                  ? 'bg-slate-800 text-white border-slate-800'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              <MinusCircle className="w-5 h-5" />
              <span>N / A</span>
            </button>
          </div>
        </div>

        {resultado === 'No conforme' && (
          <label className="flex items-center gap-2.5 p-3 bg-red-50 border border-red-200 rounded-md text-xs text-red-900">
            <input
              type="checkbox"
              checked={abrirNCAutomatica}
              onChange={(e) => setAbrirNCAutomatica(e.target.checked)}
              className="w-4 h-4 rounded border-red-300"
            />
            <span>
              Generar automáticamente No Conformidad (NC) y pasar tablero a estado{' '}
              <span className="font-semibold">No conforme / en contención</span>.
            </span>
          </label>
        )}

        {/* Evidence Upload & Observations */}
        <div className="space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            Evidencia Fotográfica / Documental en Planta
          </div>
          <div className="flex flex-wrap gap-3">
            <label className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-300 rounded-md cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Subir Foto / Archivo</span>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={handleAttachSamplePhoto}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-md"
            >
              <Camera className="w-4 h-4" />
              <span>Capturar Evidencia de Muestra</span>
            </button>
          </div>

          {evidencias.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              {evidencias.map((ev) => (
                <div
                  key={ev.id}
                  className="border border-slate-200 rounded-md p-2 text-xs bg-slate-50"
                >
                  {ev.tipo === 'image' && ev.dataUrl && (
                    <img
                      src={ev.dataUrl}
                      alt={ev.nombre}
                      referrerPolicy="no-referrer"
                      className="w-full h-24 object-cover rounded mb-1.5 bg-slate-900"
                    />
                  )}
                  <div className="truncate font-medium text-slate-800">{ev.nombre}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Observaciones de Inspección
          </label>
          <textarea
            rows={2}
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            placeholder="Registre detalles técnicos, ubicación de terminales o notas de prueba..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
          />
        </div>

        {feedbackMsg && (
          <div
            className={`p-3.5 rounded-md text-sm border ${
              feedbackMsg.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-red-50 border-red-200 text-red-900'
            }`}
          >
            {feedbackMsg.text}
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={!puedeRegistrar}
            className="min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-500 rounded-md transition-colors"
          >
            Guardar Registro Inmutable de Inspección
          </button>
        </div>
      </form>
    </div>
  );
};
