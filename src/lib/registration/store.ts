import { REGISTRATION } from "@/config/registration";
import type { DelegateInput, RegistrationInput, RosterInput } from "./schema";

export interface Delegate extends DelegateInput {
  id: string;
  committee: string;
  position: string;
}

export interface Reservation {
  regId: string;
  createdAt: string;
  school: string;
  schoolLocation: string;
  advisorName: string;
  advisorEmail: string;
  advisorPhone: string;
  seats: number;
  delegates: Delegate[];
  version: string;
}

export type NewReservation = RegistrationInput & { advisorEmail: string };

export type ReserveResult =
  | { status: "created"; regId: string }
  | { status: "existing" };

export type RosterUpdate = RosterInput & { advisorEmail: string };

export type UpdateResult = { status: "updated" | "stale" | "not_found" };

interface RegistrationStore {
  reserve(input: NewReservation): Promise<ReserveResult>;
  listReservations(email: string): Promise<Reservation[]>;
  updateDelegates(input: RosterUpdate): Promise<UpdateResult>;
}

async function callScript<T>(action: string, payload: Record<string, unknown>) {
  const response = await fetch(process.env.APPS_SCRIPT_URL!, {
    method: "POST",
    headers: { "Content-Type": "text/plain" },
    body: JSON.stringify({
      ...payload,
      action,
      secret: process.env.APPS_SCRIPT_SECRET,
    }),
    cache: "no-store",
  });

  const text = await response.text();
  let data: { success?: boolean; error?: string } & T;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Apps Script returned non-JSON (HTTP ${response.status}). Check that the deployment's access is set to "Anyone".`
    );
  }
  if (!data.success) {
    throw new Error(data.error || `Apps Script action "${action}" failed`);
  }
  return data;
}

const appsScriptStore: RegistrationStore = {
  async reserve(input) {
    return callScript<ReserveResult>("reserve", {
      reservation: input,
      idPrefix: REGISTRATION.idPrefix,
    });
  },

  async listReservations(email) {
    const data = await callScript<{ reservations: Reservation[] }>(
      "listReservations",
      { email }
    );
    return data.reservations;
  },

  async updateDelegates(input) {
    const data = await callScript<UpdateResult>("updateDelegates", { update: input });
    return { status: data.status };
  },
};

const mockRows = ((
  globalThis as typeof globalThis & { __ngmunMockRegistrations?: Reservation[] }
).__ngmunMockRegistrations ??= []);

const ID_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomCode() {
  return Array.from(
    crypto.getRandomValues(new Uint32Array(5)),
    (n) => ID_ALPHABET[n % ID_ALPHABET.length]
  ).join("");
}

function normalizeSchool(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

const mockStore: RegistrationStore = {
  async reserve(input) {
    const existing = mockRows.some(
      (row) =>
        row.advisorEmail === input.advisorEmail &&
        normalizeSchool(row.school) === normalizeSchool(input.school)
    );
    if (existing) return { status: "existing" };

    const schoolCode = randomCode();
    const regId = `${REGISTRATION.idPrefix}-${schoolCode}`;
    mockRows.push({
      ...input,
      regId,
      createdAt: new Date().toISOString(),
      seats: input.delegates.length,
      version: "1",
      delegates: input.delegates.map((delegate) => ({
        ...delegate,
        id: `${schoolCode}-${randomCode()}`,
        committee: "",
        position: "",
      })),
    });
    return { status: "created", regId };
  },

  async listReservations(email) {
    return structuredClone(mockRows.filter((row) => row.advisorEmail === email));
  },

  async updateDelegates({ regId, advisorEmail, version, delegates }) {
    const row = mockRows.find((r) => r.regId === regId && r.advisorEmail === advisorEmail);
    if (!row) return { status: "not_found" };
    if (version !== row.version) return { status: "stale" };

    const current = new Map(row.delegates.map((delegate) => [delegate.id, delegate]));
    const ids = delegates.map((delegate) => delegate.id).filter(Boolean);
    if (ids.some((id) => !current.has(id)) || new Set(ids).size !== ids.length) {
      return { status: "stale" };
    }

    const schoolCode = regId.split("-").pop();
    row.delegates = delegates.map((delegate) => {
      const existing = current.get(delegate.id);
      return {
        committee: "",
        position: "",
        ...existing,
        ...delegate,
        id: delegate.id || `${schoolCode}-${randomCode()}`,
      };
    });
    row.seats = row.delegates.length;
    row.version = String(Number(row.version) + 1);
    return { status: "updated" };
  },
};

export function getRegistrationStore(): RegistrationStore {
  if (process.env.APPS_SCRIPT_URL) return appsScriptStore;
  if (process.env.NODE_ENV === "production") {
    throw new Error("APPS_SCRIPT_URL is not set");
  }
  return mockStore;
}
