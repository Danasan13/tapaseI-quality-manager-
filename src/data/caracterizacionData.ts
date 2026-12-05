import { BackupCaracterizacion, JobPositionBackup, ProcessBackup } from '../types/qms';

export const BACKUP_JSON_URL =
  '/assets/aistudio/Avances_Caracterizacion_Tableros_para_sistemas_el_ctricos_S_A_S__2026-12-05_22-55_4456f996.json';

export interface CargoEvaluacion {
  cargo: JobPositionBackup;
  proceso: ProcessBackup | undefined;
  puntajeEstructura: number;
  motivo: string;
  esRecomendado: boolean;
}

export function clasificarNormas(normas: string[]): {
  normasTecnicas: string[];
  normasLegales: string[];
} {
  const normasTecnicas: string[] = [];
  const normasLegales: string[] = [];

  for (const raw of normas) {
    const lower = raw.toLowerCase();
    // Legal / statutory / ministerial resolutions & decrees in Colombia
    if (
      lower.includes('decreto') ||
      lower.includes('resolución') ||
      lower.includes('resolucion') ||
      lower.includes('ley ') ||
      lower.includes('código sustantivo') ||
      lower.includes('retie')
    ) {
      normasLegales.push(raw);
    } else {
      normasTecnicas.push(raw);
    }
  }

  return { normasTecnicas, normasLegales };
}

export function evaluarCargosMasEstructurados(backup: BackupCaracterizacion): CargoEvaluacion[] {
  const evaluaciones: CargoEvaluacion[] = backup.jobPositions.map((cargo) => {
    // Match process by leaderRole first, then by associatedProcessName
    const proceso =
      backup.processes.find(
        (p) => p.leaderRole.trim().toLowerCase() === cargo.title.trim().toLowerCase()
      ) ||
      backup.processes.find(
        (p) =>
          p.name.trim().toLowerCase() === cargo.associatedProcessName.trim().toLowerCase()
      );

    if (!proceso) {
      return {
        cargo,
        proceso: undefined,
        puntajeEstructura: 0,
        motivo: 'Sin proceso asociado directo',
        esRecomendado: false,
      };
    }

    // Detect duplicate activities (e.g., Auxiliar de compras has repeated paste blocks)
    const uniqueActNames = new Set(proceso.activities.map((a) => a.name.trim().toLowerCase()));
    const duplicados = proceso.activities.length - uniqueActNames.size;

    const tienePHVA =
      proceso.activities.some((a) => a.stage === 'Planear') &&
      proceso.activities.some((a) => a.stage === 'Hacer') &&
      proceso.activities.some((a) => a.stage === 'Verificar') &&
      proceso.activities.some((a) => a.stage === 'Actuar');

    const { normasTecnicas, normasLegales } = clasificarNormas(proceso.legalAndTechnicalNorms);

    let score = 0;
    if (proceso.category === 'Misional') score += 20;
    if (tienePHVA) score += 15;
    if (proceso.currentProcedureSummary) score += 10;
    if ((proceso.globalInputs?.length || 0) >= 5) score += 10;
    if (normasTecnicas.length > 0 && normasLegales.length > 0) score += 15;
    score += Math.min(proceso.requiredFormats.length, 12);
    score += Math.min(proceso.technologicalResources.length, 10);
    score += Math.min(proceso.informationResources.length, 10);
    score += Math.min(proceso.measurementPlan.length, 20) * 0.5;
    score += Math.min(cargo.competencies.length, 12) * 0.5;
    if (duplicados > 3) score -= 25;

    const motivo =
      duplicados > 3
        ? `Presenta ${duplicados} actividades duplicadas en el respaldo.`
        : `Proceso ${proceso.category} completo (${proceso.code}): ${proceso.activities.length} pasos PHVA sin duplicados, ${proceso.measurementPlan.length} controles de medición, ${proceso.requiredFormats.length} formatos, ${normasTecnicas.length} normas técnicas y ${normasLegales.length} normas legales.`;

    return {
      cargo,
      proceso,
      puntajeEstructura: Math.round(score),
      motivo,
      esRecomendado: false,
    };
  });

  evaluaciones.sort((a, b) => b.puntajeEstructura - a.puntajeEstructura);
  if (evaluaciones.length > 0) {
    evaluaciones[0].esRecomendado = true;
  }
  return evaluaciones;
}

// Fallback snapshot matching the exact JSON attachment so the UI renders instantaneously even offline
export const INITIAL_BACKUP_SNAPSHOT: BackupCaracterizacion = {
  organization: {
    name: 'Tableros para sistemas eléctricos S.A.S.',
    nit: '800229167-8',
    mission:
      'Tableros para sistemas eléctricos S.A.S. es una organización dedicada a Fabricación de otros tipos de equipo eléctrico n.c.p., orientada a satisfacer las necesidades de Cliente tipo B2B (empresarial), industrial y del sector de la construcción, diferenciándonos de la competencia por Portafolio integral multisectorial (electricidad) con más de 30 años de experiencia en fabricación metalmecánica a la medida, cumplimiento normativo estricto y suministro complementario de sistemas de canalización para el sector constructor e industrial.',
    vision:
      'Para el año 2030, Tableros para sistemas eléctricos S.A.S. habrá cumplido la meta de consolidarnos como la empresa líder en productividad y excelencia operativa de soluciones industriales en la región, la cual se llevará a buen término a través de la estandarización de procesos bajo la norma ISO 9001, innovación tecnológica continua y desarrollo del talento humano, generando en los clientes garantizar máxima confiabilidad, reducción de costos operativos y total satisfacción en cada entrega.',
    values: [
      'Compromiso con la excelencia',
      'Integridad y transparencia',
      'Orientación al cliente',
      'Innovación y mejora continua',
      'Seguridad y responsabilidad ambiental',
    ],
    policies: [
      'Política Integrada de Calidad: Comprometidos con satisfacer los requerimientos de las partes interesadas mediante el control sistemático de procesos y la mejora continua.',
      'Política de Seguridad y Salud en el Trabajo: Garantizar condiciones de trabajo seguras y saludables para prevenir lesiones y deterioro de la salud.',
      'Política de Uso Eficiente de Recursos: Optimizar el uso de recursos tecnológicos, físicos y energéticos en toda la cadena de valor.',
    ],
    representativeName: 'Hernán Ramiro Rua López',
    sector: 'Fabricación de otros tipos de equipo eléctrico n.c.p.',
  },
  processes: [],
  jobPositions: [],
};
