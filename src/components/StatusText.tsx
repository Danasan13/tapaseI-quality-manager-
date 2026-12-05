import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Lock,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { EstadoEquipo, EstadoNC, EstadoNorma, EstadoPlano, EstadoTablero } from '../types/qms';

export function EstadoTableroTag({
  estado,
  conExcepcion,
}: {
  estado: EstadoTablero;
  conExcepcion?: boolean;
}) {
  if (estado === 'No conforme / en contención') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  if (estado === 'Liberado' || estado === 'Entregado') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${
          conExcepcion ? 'text-amber-700' : 'text-emerald-700'
        }`}
      >
        <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
        <span>{conExcepcion ? `${estado} (Excepción)` : estado}</span>
      </span>
    );
  }
  if (
    estado === 'Pendiente de liberación' ||
    estado === 'Pendiente de pruebas finales' ||
    estado === 'Pendiente de reinspección'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <Clock className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 shrink-0" />
      <span>{estado}</span>
    </span>
  );
}

export function EstadoEquipoTag({ estado }: { estado: EstadoEquipo }) {
  if (estado === 'Vencido' || estado === 'Fuera de servicio / Bloqueado') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <Lock className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  if (estado === 'Próximo a vencer') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
      <span>{estado}</span>
    </span>
  );
}

export function EstadoNCTag({ estado }: { estado: EstadoNC }) {
  if (estado === 'Cerrada') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  if (estado === 'Abierta' || estado === 'En contención') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{estado}</span>
    </span>
  );
}

export function EstadoNormaTag({ estado }: { estado: EstadoNorma }) {
  if (estado === 'Aprobada / Vigente') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  if (estado === 'Obsoleta') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{estado}</span>
    </span>
  );
}

export function EstadoPlanoTag({ estado }: { estado: EstadoPlano }) {
  if (estado === 'En vigor') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  if (estado === 'Obsoleto') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
        <XCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{estado}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{estado}</span>
    </span>
  );
}
