
export type EquipmentStatus = 'En service' | 'En panne' | 'En maintenance' | 'Réformé';

export interface EquipmentEntry {
  id: string;
  date: string;
  equipmentType: string;
  serialNumber: string;
  observedIssue: string;
  department: string;
  technicianFinding: string;
  status: EquipmentStatus;
}
