export type DemoRow = {
  id: string;
  [key: string]: string;
};

export type DemoState = {
  equipment: DemoRow[];
  maintenance: DemoRow[];
  reports: DemoRow[];
  acts: DemoRow[];
  warehouse: DemoRow[];
  quotes: DemoRow[];
};

// Registros sintéticos para la demostración. No importar datos reales aquí:
// este prototipo se publica como sitio estático y guarda cambios en el navegador.
export const seedData: DemoState = {
  equipment: [
    { id: 'EQ-DEMO-001', client: 'Clínica Monte Azul · DEMO', equipment: 'Monitor multiparámetro', brand: 'MediNova', model: 'MN-8', serial: 'DEMO-MN-001', city: 'La Paz', warranty: 'Vigente', nextService: '2026-12-18', status: 'Operativo' },
    { id: 'EQ-DEMO-002', client: 'Laboratorio Andino · DEMO', equipment: 'Analizador hematológico', brand: 'LabNova', model: 'LN-320', serial: 'DEMO-LN-014', city: 'Cochabamba', warranty: 'Vigente', nextService: '2026-12-21', status: 'Operativo' },
    { id: 'EQ-DEMO-003', client: 'Hospital del Valle · DEMO', equipment: 'Bomba de infusión', brand: 'BioCare', model: 'BC-700', serial: 'DEMO-BC-088', city: 'Santa Cruz', warranty: 'Vencida', nextService: '2026-12-12', status: 'Requiere revisión' },
    { id: 'EQ-DEMO-004', client: 'Centro Clínico Aurora · DEMO', equipment: 'Autoclave de mesa', brand: 'Sterilab', model: 'ST-24', serial: 'DEMO-ST-033', city: 'La Paz', warranty: 'Vigente', nextService: '2026-12-28', status: 'Operativo' },
    { id: 'EQ-DEMO-005', client: 'Instituto Saludable · DEMO', equipment: 'Electrocardiógrafo', brand: 'CardioLab', model: 'CL-12', serial: 'DEMO-CL-051', city: 'Oruro', warranty: 'Por vencer', nextService: '2027-01-05', status: 'Operativo' },
    { id: 'EQ-DEMO-006', client: 'Clínica Monte Azul · DEMO', equipment: 'Centrífuga de laboratorio', brand: 'LabNova', model: 'CN-16', serial: 'DEMO-CN-020', city: 'La Paz', warranty: 'Vencida', nextService: '2027-01-09', status: 'En mantenimiento' }
  ],
  maintenance: [
    { id: 'MP-DEMO-041', type: 'Preventivo', client: 'Clínica Monte Azul · DEMO', equipment: 'Monitor multiparámetro', serial: 'DEMO-MN-001', city: 'La Paz', technician: 'Técnico Demo A', plannedDate: '2026-12-14', completedDate: '', reportStatus: 'Pendiente', status: 'Programado' },
    { id: 'MP-DEMO-042', type: 'Preventivo', client: 'Laboratorio Andino · DEMO', equipment: 'Analizador hematológico', serial: 'DEMO-LN-014', city: 'Cochabamba', technician: 'Técnico Demo B', plannedDate: '2026-12-16', completedDate: '', reportStatus: 'Pendiente', status: 'Programado' },
    { id: 'MC-DEMO-018', type: 'Correctivo', client: 'Hospital del Valle · DEMO', equipment: 'Bomba de infusión', serial: 'DEMO-BC-088', city: 'Santa Cruz', technician: 'Técnico Demo A', plannedDate: '2026-12-12', completedDate: '', reportStatus: 'Pendiente', status: 'Requiere atención' },
    { id: 'MP-DEMO-039', type: 'Preventivo', client: 'Centro Clínico Aurora · DEMO', equipment: 'Autoclave de mesa', serial: 'DEMO-ST-033', city: 'La Paz', technician: 'Técnico Demo C', plannedDate: '2026-12-09', completedDate: '2026-12-09', reportStatus: 'Entregado', status: 'Realizado' },
    { id: 'MP-DEMO-044', type: 'Preventivo', client: 'Instituto Saludable · DEMO', equipment: 'Electrocardiógrafo', serial: 'DEMO-CL-051', city: 'Oruro', technician: 'Técnico Demo B', plannedDate: '2026-12-22', completedDate: '', reportStatus: 'Pendiente', status: 'Programado' }
  ],
  reports: [
    { id: 'INF-DEMO-148', date: '2026-12-09', client: 'Centro Clínico Aurora · DEMO', equipment: 'Autoclave de mesa', brand: 'Sterilab', model: 'ST-24', serial: 'DEMO-ST-033', action: 'Mantenimiento preventivo', engineer: 'Técnico Demo C', summary: 'Verificación general y limpieza técnica', details: 'Se realizó inspección visual, limpieza de cámara y verificación de parámetros de operación.', dueDays: '2', delivered: 'Sí', inSystem: 'Sí', status: 'Entregado', archived: 'Sí' },
    { id: 'INF-DEMO-147', date: '2026-12-08', client: 'Laboratorio Andino · DEMO', equipment: 'Analizador hematológico', brand: 'LabNova', model: 'LN-320', serial: 'DEMO-LN-014', action: 'Diagnóstico / revisión', engineer: 'Técnico Demo B', summary: 'Evaluación de alarmas del sistema', details: 'Revisión inicial de mensajes de error; se recomienda validar consumibles antes de la siguiente corrida.', dueDays: '3', delivered: 'No', inSystem: 'Sí', status: 'En revisión', archived: 'No' },
    { id: 'INF-DEMO-146', date: '2026-12-05', client: 'Clínica Monte Azul · DEMO', equipment: 'Monitor multiparámetro', brand: 'MediNova', model: 'MN-8', serial: 'DEMO-MN-001', action: 'Mantenimiento correctivo', engineer: 'Técnico Demo A', summary: 'Cambio de sensor de demostración', details: 'Reemplazo de accesorio de prueba y revisión funcional de los canales disponibles.', dueDays: '1', delivered: 'Sí', inSystem: 'Sí', status: 'Archivado', archived: 'Sí' },
    { id: 'INF-DEMO-145', date: '2026-12-03', client: 'Hospital del Valle · DEMO', equipment: 'Bomba de infusión', brand: 'BioCare', model: 'BC-700', serial: 'DEMO-BC-088', action: 'Diagnóstico / revisión', engineer: 'Técnico Demo A', summary: 'Inspección inicial solicitada por el cliente', details: 'Equipo pendiente de evaluación en campo. Este registro contiene datos simulados.', dueDays: '2', delivered: 'No', inSystem: 'Sí', status: 'Borrador', archived: 'No' }
  ],
  acts: [
    { id: 'ACT-DEMO-018', date: '2026-12-06', client: 'Clínica Monte Azul · DEMO', equipment: 'Monitor multiparámetro', brand: 'MediNova', model: 'MN-8', serial: 'DEMO-MN-001', kind: 'Acta de entrega', modality: 'Compra demostrativa', city: 'La Paz', responsible: 'Usuario Demo', warranty: '12 meses', status: 'Registrada' },
    { id: 'ACT-DEMO-017', date: '2026-12-02', client: 'Laboratorio Andino · DEMO', equipment: 'Analizador hematológico', brand: 'LabNova', model: 'LN-320', serial: 'DEMO-LN-014', kind: 'Capacitación técnica', modality: 'Servicio', city: 'Cochabamba', responsible: 'Usuario Demo', warranty: '—', status: 'Archivada' },
    { id: 'ACT-DEMO-016', date: '2026-11-27', client: 'Centro Clínico Aurora · DEMO', equipment: 'Autoclave de mesa', brand: 'Sterilab', model: 'ST-24', serial: 'DEMO-ST-033', kind: 'Certificado de garantía', modality: 'Compra demostrativa', city: 'La Paz', responsible: 'Usuario Demo', warranty: '24 meses', status: 'Registrada' }
  ],
  warehouse: [
    { id: 'REV-DEMO-029', date: '2026-12-11', city: 'La Paz', responsible: 'Usuario Demo', equipment: 'Analizador hematológico', quantity: '1', serial: 'DEMO-LN-014', brand: 'LabNova', warehouseResponsible: 'Almacén Demo', receivedDate: '2026-12-10', newEquipment: 'Sí', status: 'Revisado' },
    { id: 'REV-DEMO-028', date: '2026-12-10', city: 'Santa Cruz', responsible: 'Usuario Demo', equipment: 'Bomba de infusión', quantity: '2', serial: 'DEMO-BC-088', brand: 'BioCare', warehouseResponsible: 'Almacén Demo', receivedDate: '2026-12-10', newEquipment: 'No', status: 'Pendiente' },
    { id: 'REV-DEMO-027', date: '2026-12-05', city: 'La Paz', responsible: 'Usuario Demo', equipment: 'Autoclave de mesa', quantity: '1', serial: 'DEMO-ST-033', brand: 'Sterilab', warehouseResponsible: 'Almacén Demo', receivedDate: '2026-12-04', newEquipment: 'Sí', status: 'Revisado' }
  ],
  quotes: [
    { id: 'COT-DEMO-031', date: '2026-12-11', client: 'Hospital del Valle · DEMO', service: 'Mantenimiento correctivo', equipment: 'Bomba de infusión', brand: 'BioCare', model: 'BC-700', serial: 'DEMO-BC-088', city: 'Santa Cruz', itemCount: '2', amount: '—', validity: '15', responsible: 'Usuario Demo', status: 'Pendiente de aprobación' },
    { id: 'COT-DEMO-030', date: '2026-12-08', client: 'Clínica Monte Azul · DEMO', service: 'Repuestos', equipment: 'Monitor multiparámetro', brand: 'MediNova', model: 'MN-8', serial: 'DEMO-MN-001', city: 'La Paz', itemCount: '1', amount: 'Bs 1.250', validity: '15', responsible: 'Usuario Demo', status: 'En espera' },
    { id: 'COT-DEMO-029', date: '2026-12-04', client: 'Laboratorio Andino · DEMO', service: 'Mantenimiento preventivo', equipment: 'Analizador hematológico', brand: 'LabNova', model: 'LN-320', serial: 'DEMO-LN-014', city: 'Cochabamba', itemCount: '3', amount: 'Bs 3.480', validity: '30', responsible: 'Usuario Demo', status: 'Aceptada' }
  ]
};
