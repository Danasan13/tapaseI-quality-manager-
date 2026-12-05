import React from 'react';
import { ChevronRight, Menu } from 'lucide-react';
import { Entorno, UsuarioSistema } from '../types/qms';

interface TopBarProps {
  breadcrumbs: string[];
  entorno: Entorno;
  usuario: UsuarioSistema;
  primaryAction?: {
    label: string;
    onClick: () => void;
    disabled?: boolean;
  };
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  breadcrumbs,
  entorno,
  usuario,
  primaryAction,
  onOpenMobileMenu,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-8 h-16 flex items-center justify-between gap-4 no-print">
      {/* Zone 1: Mobile Menu + Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md min-h-[40px] min-w-[40px] flex items-center justify-center"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Ruta contextual" className="flex items-center gap-1.5 text-sm min-w-0">
          {breadcrumbs.map((crumb, idx) => {
            const isLast = idx === breadcrumbs.length - 1;
            return (
              <React.Fragment key={`${crumb}-${idx}`}>
                {idx > 0 && <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />}
                <span
                  className={`truncate ${
                    isLast ? 'font-semibold text-slate-900' : 'text-slate-500'
                  }`}
                >
                  {crumb}
                </span>
              </React.Fragment>
            );
          })}
        </nav>
      </div>

      {/* Zone 2: Clean environment/role metadata text + Zone 3: Single Primary CTA */}
      <div className="flex items-center gap-6 shrink-0">
        <div className="hidden md:flex items-center gap-2 text-xs text-slate-600 whitespace-nowrap">
          <span
            className={`font-medium ${
              entorno === 'MANIFESTACIÓN' ? 'text-amber-700' : 'text-emerald-700'
            }`}
          >
            {entorno === 'MANIFESTACIÓN' ? 'Entorno Demostración' : 'Entorno Producción'}
          </span>
          <span aria-hidden="true">·</span>
          <span>{usuario.rol}</span>
        </div>

        {primaryAction && (
          <button
            type="button"
            onClick={primaryAction.onClick}
            disabled={primaryAction.disabled}
            className="px-4 py-2 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:bg-slate-300 disabled:text-slate-500 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            {primaryAction.label}
          </button>
        )}
      </div>
    </header>
  );
};
