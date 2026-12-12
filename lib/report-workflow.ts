import type { ReportStatus, RiskLevel, Role } from "@/types";

/** Único estado con el que puede nacer un reporte. */
export const INITIAL_STATUS: ReportStatus = "Registrado";

/** Transiciones permitidas. Un estado no listado como destino no se puede asignar. */
export const STATUS_TRANSITIONS: Record<ReportStatus, ReportStatus[]> = {
  Registrado: ["En revisión"],
  "En revisión": ["Priorizado", "En atención"],
  Priorizado: ["En atención"],
  "En atención": ["Solucionado"],
  Solucionado: ["Cerrado", "En atención"],
  Cerrado: [],
};

/** Estados que solo puede asignar un administrador. */
export const ADMIN_ONLY_STATUS: ReportStatus[] = ["Cerrado"];

/** Estados que exigen dejar una nota de soporte del cambio. */
export const STATUS_REQUIRING_NOTE: ReportStatus[] = ["En atención", "Solucionado"];

export function isManager(role?: Role) {
  return role === "gestor" || role === "admin";
}

export function isAdmin(role?: Role) {
  return role === "admin";
}

interface TransitionInput {
  next: ReportStatus;
  role?: Role;
  note?: string;
}

export interface StatusCheckInput extends TransitionInput {
  current: ReportStatus;
  riskValidated?: boolean;
}

/** Aplica las reglas de seguimiento al estado y riesgo de un reporte concreto. */
export class ReportWorkflow {
  readonly #current: ReportStatus;
  readonly #riskValidated: boolean;

  constructor(current: ReportStatus, riskValidated = false) {
    this.#current = current;
    this.#riskValidated = riskValidated;
  }

  allowedNextStatus(role?: Role): ReportStatus[] {
    if (!isManager(role)) return [];
    return (STATUS_TRANSITIONS[this.#current] || []).filter(
      (next) => !ADMIN_ONLY_STATUS.includes(next) || isAdmin(role)
    );
  }

  validateStatusChange({ next, role, note }: TransitionInput): string | null {
    if (!isManager(role)) {
      return "Solo un gestor o un administrador puede cambiar el estado de un reporte.";
    }

    if (this.#current === next) return null;

    if (ADMIN_ONLY_STATUS.includes(next) && !isAdmin(role)) {
      return `El estado "${next}" solo lo puede asignar un administrador.`;
    }

    const allowed = STATUS_TRANSITIONS[this.#current] || [];

    if (!allowed.includes(next)) {
      return allowed.length
        ? `Un reporte en "${this.#current}" solo puede pasar a: ${allowed.join(", ")}.`
        : `Un reporte en "${this.#current}" ya no admite cambios de estado.`;
    }

    if (next !== "En revisión" && !this.#riskValidated) {
      return "Antes de avanzar el caso, el gestor debe confirmar el nivel de riesgo.";
    }

    if (STATUS_REQUIRING_NOTE.includes(next) && !note?.trim()) {
      return `Para pasar el caso a "${next}" debes registrar una nota que soporte el cambio.`;
    }

    return null;
  }
}

interface StatusActor {
  id: string;
  name: string;
  role: Role;
}

interface StatusRecord {
  status: ReportStatus;
  note: string;
  changedBy: string;
  changedByName: string;
  changedByRole: Role;
  at: Date;
}

/** Conserva los datos del cambio tal como se registraron en ese momento. */
export class ReportStatusEntry {
  readonly #record: StatusRecord;

  constructor(status: ReportStatus, note: string, actor: StatusActor) {
    this.#record = {
      status,
      note,
      changedBy: actor.id,
      changedByName: actor.name,
      changedByRole: actor.role,
      at: new Date(),
    };
  }

  static forRegistration(riskLevel: RiskLevel, actor: StatusActor): ReportStatusEntry {
    return new ReportStatusEntry(
      INITIAL_STATUS,
      `Reporte registrado con nivel de riesgo propuesto "${riskLevel}".`,
      actor
    );
  }

  toRecord(): StatusRecord {
    return { ...this.#record, at: new Date(this.#record.at) };
  }
}
