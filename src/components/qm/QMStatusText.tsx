import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  PlayCircle,
} from 'lucide-react';
import { EstadoEtapa } from '../../types/qm';

interface QMStatusTextProps {
  estado: EstadoEtapa | string;
}

export const QMStatusText: React.FC<QMStatusTextProps> = ({ estado }) => {
  switch (estado) {
    case 'Cerrada':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-900 whitespace-nowrap">
          <Lock className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
          <span>Cerrada</span>
        </span>
      );
    case 'Completada':
    case 'Validada':
    case 'Vigente':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
          <span>{estado}</span>
        </span>
      );
    case 'En proceso':
    case 'En revisión':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 whitespace-nowrap">
          <PlayCircle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
          <span>{estado}</span>
        </span>
      );
    case 'Obsoleto':
    case 'Crítica':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
          <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
          <span>{estado}</span>
        </span>
      );
    default:
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          <span>{estado}</span>
        </span>
      );
  }
};
