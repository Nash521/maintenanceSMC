
export type EquipmentStatus = 'En service' | 'En panne' | 'En maintenance' | 'Hors service';
export type PostMaintenanceStatus = 'Réutilisable' | 'Hors service' | 'En attente de matériels';

export interface EquipmentEntry {
  id: string;
  date: string;
  equipmentType: string;
  serialNumber: string;
  observedIssue: string;
  department: string;
  technicianFinding: string;
  status: EquipmentStatus;
  // New fields for maintenance follow-up
  resolvedIssue?: string;
  resolutionDate?: string;
  postMaintenanceStatus?: PostMaintenanceStatus;
}
