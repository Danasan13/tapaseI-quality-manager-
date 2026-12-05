import { CaracterizacionProceso } from '../types/qms';

export const TAPASEL_ORG = {
  name: 'Tableros para sistemas eléctricos S.A.S.',
  shortName: 'TAPASEL S.A.S.',
  nit: '800229167-8',
  representativeName: 'Hernán Ramiro Rua López',
  sector: 'Fabricación de otros tipos de equipo eléctrico n.c.p.',
  mission:
    'Tableros para sistemas eléctricos S.A.S. es una organización dedicada a la fabricación de tableros y equipos eléctricos, orientada a satisfacer las necesidades de clientes B2B, industriales y del sector de la construcción, con más de 30 años de experiencia en fabricación metalmecánica a la medida y cumplimiento normativo estricto.',
  vision:
    'Para el año 2030, consolidarnos como la empresa líder en productividad y excelencia operativa de soluciones industriales en la región mediante la estandarización de procesos bajo ISO 9001, innovación tecnológica continua y desarrollo del talento humano.',
  policies: [
    'Política Integrada de Calidad: Satisfacer los requerimientos de las partes interesadas mediante el control sistemático de procesos y la mejora continua.',
    'Política de Seguridad y Salud en el Trabajo: Garantizar condiciones de trabajo seguras y saludables para prevenir lesiones y deterioro de la salud.',
    'Política de Uso Eficiente de Recursos: Optimizar el uso de recursos tecnológicos, físicos y energéticos en toda la cadena de valor.',
  ],
};

export const TAPASEL_PROCESSES: CaracterizacionProceso[] = [
  {
    id: 'proc-1795543762541',
    code: 'CIUO-08 A.C.',
    name: 'Control de Calidad',
    category: 'Misional',
    leaderRole: 'Inspector de Calidad',
    objective:
      'Verificar que los tableros y materias primas cumplan con los estándares de calidad establecidos, identificando desviaciones y evitando que productos no conformes lleguen al cliente.',
    legalAndTechnicalNorms: [
      'ISO 9001:2015 Numeral 8 (Operación, Control de Producción, Trazabilidad y Salidas No Conformes)',
      'ISO 19011 (Directrices para la auditoría de sistemas de gestión)',
      'ISO 45001:2018 Seguridad y Salud en el Trabajo',
      'NTC 2050 / RETIE Resolución 40117 de 2024',
    ],
    requiredFormats: [
      'Formato de inspección de materias primas',
      'Lista de chequeo de productos terminados',
      'Registro de productos defectuosos / No conformes',
      'Registro de pruebas eléctricas (Aislamiento, Rigidez, Continuidad)',
      'Formato de control de medidas y torqueo',
      'Registro de acciones correctivas (CAPA)',
    ],
    indicators: [
      {
        id: 'ind-cal-1',
        name: 'Cumplimiento de Objetivos de Inspección',
        formula: '(Inspecciones conformes a la primera / Total tableros inspeccionados) × 100',
        target: '≥ 95%',
        frequency: 'Mensual',
      },
    ],
  },
  {
    id: 'proc-1795993217288',
    code: 'PR-CALA-001',
    name: 'Gestión y Mejoramiento de la Calidad',
    category: 'Misional',
    leaderRole: 'Asesor / Responsable de Calidad',
    objective:
      'Asegurar el cumplimiento normativo (RETIE, NTC 2050, IEC 61439, ISO 9001), control metrológico de equipos de medición y cierre eficaz de acciones correctivas y preventivas.',
    legalAndTechnicalNorms: [
      'ISO 9001:2015 Sistemas de Gestión de la Calidad',
      'NTC 2050 – Código Eléctrico Colombiano',
      'Decreto 1072 de 2015 / Resolución 0312 de 2019',
    ],
    requiredFormats: [
      'Formato de inspección de calidad',
      'Registro de productos no conformes',
      'Formato de acciones correctivas y preventivas (CAPA)',
      'Lista de chequeo de cumplimiento de requisitos técnicos',
      'Control de calibración de instrumentos de medición',
    ],
    indicators: [
      {
        id: 'ind-cala-1',
        name: 'Eficacia en Cierre de Acciones Correctivas (CAPA)',
        formula: '(CAPA cerradas en plazo / Total CAPA abiertas) × 100',
        target: '100%',
        frequency: 'Mensual',
      },
    ],
  },
  {
    id: 'proc-1796338430011',
    code: 'PR-TAPA-001',
    name: 'Fabricación, Armado y Ensamble de Tableros Eléctricos',
    category: 'Misional',
    leaderRole: 'Armador de tableros eléctricos / Electricista',
    objective:
      'Realizar el armado mecánico, instalación de barras, cableado, torqueo y etiquetado de tableros eléctricos siguiendo planos vigentes y especificaciones técnicas bajo IEC 61439.',
    legalAndTechnicalNorms: [
      'IEC 61439-1 / IEC 61439-2 / IEC 61439-3 (Conjuntos de aparamenta de baja tensión)',
      'IEC 60529 (Grados de protección IP) e IEC 62262 (Impacto mecánico IK)',
      'RETIE – Resolución 40117 de 2024',
      'Resolución 5018 de 2019 (Seguridad en trabajos eléctricos)',
    ],
    requiredFormats: [
      'Formato de orden de fabricación de tableros eléctricos',
      'Formato de verificación de medidas y dimensiones del gabinete',
      'Lista de chequeo del proceso de ensamble del tablero',
      'Formato de permiso de trabajo eléctrico',
    ],
    indicators: [
      {
        id: 'ind-prod-1',
        name: 'Cumplimiento de Plan de Fabricación',
        formula: '(Tableros ensamblados sin reproceso / Total tableros programados) × 100',
        target: '≥ 90%',
        frequency: 'Mensual',
      },
    ],
  },
  {
    id: 'proc-1796337635766',
    code: 'PR-TAPS-001',
    name: 'Producción Metalmecánica y Soldadura',
    category: 'Misional',
    leaderRole: 'Soldador / Operario de producción',
    objective:
      'Ejecutar corte, doblado, soldadura y preparación de envolventes metálicas cumpliendo tolerancias dimensionales, niveles de calidad de soldadura y estándares de seguridad.',
    legalAndTechnicalNorms: [
      'ISO 3834-2:2021 (Requisitos de calidad para soldadura por fusión)',
      'ISO 9606-1:2012 / ISO 15614-1:2017 / ISO 5817:2023',
      'Resolución 2400 de 1979 (Seguridad industrial)',
    ],
    requiredFormats: [
      'Formato de inspección de piezas metálicas y soldadura',
      'Formato de permiso de trabajo en caliente',
      'Formato de mantenimiento de máquinas de corte y doblado',
    ],
    indicators: [
      {
        id: 'ind-sol-1',
        name: 'Conformidad Dimensional de Envolventes',
        formula: '(Envolventes aprobadas / Total envolventes fabricadas) × 100',
        target: '≥ 95%',
        frequency: 'Mensual',
      },
    ],
  },
  {
    id: 'proc-1795535223626',
    code: 'PR-CARC-001',
    name: 'Gestión de Compras, Almacén y Recepción Técnica',
    category: 'Apoyo',
    leaderRole: 'Jefe de compras / Analista de Almacén',
    objective:
      'Garantizar el abastecimiento oportuno de interruptores, barras de cobre, relés y envolventes con inspección técnica de recepción y trazabilidad de lote/certificado.',
    legalAndTechnicalNorms: [
      'ISO 9001:2015 Numeral 7 & 8.4 (Control de proveedores externos)',
      'RETIE – Certificación de conformidad de producto',
      'Ley Estatutaria 1581 de 2012 (Protección de Datos)',
    ],
    requiredFormats: [
      'Formato de orden de compra',
      'Formato de inspección técnica de recepción de materiales',
      'Formato de evaluación de proveedores',
      'Registro de devoluciones a proveedores',
    ],
    indicators: [
      {
        id: 'ind-com-1',
        name: 'Conformidad de Recepción de Materiales Críticos',
        formula: '(Lotes recibidos conformes / Total lotes inspeccionados) × 100',
        target: '≥ 95%',
        frequency: 'Mensual',
      },
    ],
  },
];
