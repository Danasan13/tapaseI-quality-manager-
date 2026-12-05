import React, { useState } from 'react';
import { AlertTriangle, Eye, EyeOff, KeyRound, Lock, UserCheck, X } from 'lucide-react';
import { TAPASEL_CORPORATE_INFO } from '../../data/qmSeedData';
import { UsuarioQM } from '../../types/qm';

interface LoginModalProps {
  usuarios: UsuarioQM[];
  onClose: () => void;
  onLoginSuccess: (usuario: UsuarioQM) => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  usuarios,
  onClose,
  onLoginSuccess,
}) => {
  const [nombreInput, setNombreInput] = useState('');
  const [claveInput, setClaveInput] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activos = usuarios.filter((u) => u.activo);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = nombreInput.trim().toLowerCase();
    const clave = claveInput.trim();
    if (!query || !clave) {
      setError('Debe ingresar su nombre o usuario y la clave de acceso.');
      return;
    }

    const match = activos.find((u) => {
      const cleanName = u.nombre.replace(' (DEMOSTRACIÓN)', '').toLowerCase();
      const loginId = (u.usuarioLogin || '').toLowerCase();
      const email = u.email.toLowerCase();
      const nameMatches =
        u.nombre.toLowerCase() === query ||
        cleanName === query ||
        loginId === query ||
        email === query;
      const expectedClave = u.claveAcceso || 'tapasel2026';
      return nameMatches && clave === expectedClave;
    });

    if (!match) {
      setError(
        'Nombre/usuario o clave incorrectos. Verifique las credenciales de acceso o seleccione un perfil autorizado.'
      );
      return;
    }

    onLoginSuccess(match);
  };

  const applyQuickFill = (u: UsuarioQM) => {
    setNombreInput(u.usuarioLogin || u.nombre.replace(' (DEMOSTRACIÓN)', ''));
    setClaveInput(u.claveAcceso || 'tapasel2026');
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-lg shadow-xl max-w-lg w-full overflow-hidden">
        <div className="bg-[#0B3B28] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <KeyRound className="w-5 h-5 text-emerald-200" />
            <div>
              <h2 id="login-modal-title" className="text-sm font-bold">
                Ingresar por Nombre y Clave
              </h2>
              <p className="text-[11px] text-emerald-100/90">
                {TAPASEL_CORPORATE_INFO.shortName} · Habilitar edición, guardado y administración
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-emerald-100 hover:text-white rounded"
            aria-label="Cerrar ventana de acceso"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md px-3 py-2 text-xs text-red-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-3">
            <div>
              <label
                htmlFor="login-nombre"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Nombre completo o usuario *
              </label>
              <input
                id="login-nombre"
                type="text"
                autoFocus
                value={nombreInput}
                onChange={(e) => setNombreInput(e.target.value)}
                placeholder="Ej. asesor.calidad o Admin Sistema"
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
              />
            </div>

            <div>
              <label
                htmlFor="login-clave"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Clave de acceso *
              </label>
              <div className="relative">
                <input
                  id="login-clave"
                  type={showPass ? 'text' : 'password'}
                  value={claveInput}
                  onChange={(e) => setClaveInput(e.target.value)}
                  placeholder="Ingrese su clave"
                  className="w-full px-3 py-2 pr-9 text-xs font-mono border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#0B3B28]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-800"
                  aria-label="Mostrar u ocultar clave"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-md p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
              <Lock className="w-3.5 h-3.5 text-[#0B3B28]" />
              <span>Accesos de demostración configurados (clic para autocompletar)</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {activos.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => applyQuickFill(u)}
                  className="text-left px-2.5 py-1.5 rounded border border-slate-200 bg-white hover:border-[#0B3B28] hover:bg-emerald-50/40 transition-colors"
                >
                  <div className="text-[11px] font-bold text-slate-900 truncate">{u.rol}</div>
                  <div className="text-[10px] font-mono text-slate-600 truncate">
                    {u.usuarioLogin || u.email} · clave: {u.claveAcceso || 'tapasel2026'}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
            >
              Seguir en consulta previa
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#0B3B28] hover:bg-[#0f4f36] rounded-md"
            >
              <UserCheck className="w-4 h-4" />
              <span>Ingresar al sistema</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
