import type { ReportStatus, RiskLevel, Role } from "@/types";
import { INITIAL_STATUS, isAdmin, isManager, ReportWorkflow } from "./report-workflow";
import type { StatusCheckInput } from "./report-workflow";

export {
  ADMIN_ONLY_STATUS,
  INITIAL_STATUS,
  isAdmin,
  isManager,
  isManager as canChangeStatus,
  STATUS_REQUIRING_NOTE,
  STATUS_TRANSITIONS,
} from "./report-workflow";
export type { StatusCheckInput } from "./report-workflow";

/**
 * Reglas de negocio de InfraMonitor Colombia.
 *
 * Este archivo concentra quién puede hacer qué y bajo qué condiciones,
 * de manera que la interfaz y la API apliquen exactamente las mismas reglas.
 */

export const ROLES: Role[] = ["ciudadano", "gestor", "admin"];

export const RISK_LEVELS: RiskLevel[] = ["Bajo", "Medio", "Alto", "Crítico"];

/** Criterio que sustenta cada nivel de riesgo. Se muestra al usuario en el formulario. */
export const RISK_CRITERIA: Record<RiskLevel, { condition: string; examples: string }> = {
  Crítico: {
    condition:
      "El daño puede causar una lesión grave en cualquier momento o deja intransitable un paso obligatorio.",
    examples:
      "Tapa de alcantarilla faltante en un andén transitado, poste caído con cable expuesto, hundimiento abierto en una vía.",
  },
  Alto: {
    condition:
      "El daño puede causar accidentes o lesiones si no se atiende pronto, aunque el paso siga siendo posible.",
    examples: "Hueco profundo en vía principal, grieta amplia en un andén, señal de tránsito caída.",
  },
  Medio: {
    condition: "El daño afecta el uso normal del espacio, sin peligro directo para las personas.",
    examples: "Luminaria apagada en una zona que conserva otra iluminación, obstrucción parcial de un sumidero.",
  },
  Bajo: {
    condition:
      "El deterioro apenas comienza o es estético y puede esperar un mantenimiento programado.",
    examples: "Grieta superficial, pintura desgastada, deterioro leve de mobiliario.",
  },
};

/** Un reporte solo lo edita su autor mientras no haya entrado a revisión. */
export function canEditContent(role: Role | undefined, isOwner: boolean, status: ReportStatus) {
  if (isManager(role)) return true;
  return isOwner && status === INITIAL_STATUS;
}

export function canValidateRisk(role?: Role) {
  return isManager(role);
}

export function canDelete(role?: Role) {
  return isAdmin(role);
}

export function canSeeDashboard(role?: Role) {
  return isManager(role);
}

export function canManageUsers(role?: Role) {
  return isAdmin(role);
}

/** Estados a los que puede pasar un reporte, según su estado actual y el rol de quien lo mueve. */
export function allowedNextStatus(current: ReportStatus, role?: Role): ReportStatus[] {
  return new ReportWorkflow(current).allowedNextStatus(role);
}

/** Valida un cambio de estado. Devuelve null si es válido o el motivo del rechazo. */
export function validateStatusChange({ current, riskValidated, ...transition }: StatusCheckInput): string | null {
  return new ReportWorkflow(current, riskValidated).validateStatusChange(transition);
}
