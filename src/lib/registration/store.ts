import { REGISTRATION } from "@/config/registration";
import {
  formatAddress,
  joinName,
  pronounsLabel,
  splitName,
  type DelegateInput,
  type RegistrationInput,
  type RosterInput,
} from "./schema";

export interface Delegate extends DelegateInput {
  id: string;
  committee: string;
  position: string;
}

export interface Reservation {
  regId: string;
  createdAt: string;
  school: string;
  schoolAddress: string;
  advisorName: string;
  advisorPronouns: string;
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

export type UpdateResult =
  | { status: "updated"; delegates?: Delegate[]; version?: string }
  | { status: "stale" | "not_found" };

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

type ScriptDelegate = Omit<Delegate, "firstName" | "lastName"> & {
  firstName?: string;
  lastName?: string;
  name?: string;
};

type ScriptReservation = Omit<Reservation, "schoolAddress" | "advisorPronouns" | "delegates"> & {
  schoolAddress?: string;
  schoolLocation?: string;
  advisorPronouns?: string;
  delegates: ScriptDelegate[];
};

const withFullName = <T extends DelegateInput>(delegate: T) => ({
  ...delegate,
  name: joinName(delegate.firstName, delegate.lastName),
});

function fromScriptDelegate({ name, ...delegate }: ScriptDelegate): Delegate {
  if (delegate.firstName !== undefined || delegate.lastName !== undefined) {
    return { ...delegate, firstName: delegate.firstName ?? "", lastName: delegate.lastName ?? "" };
  }
  const oldName = splitName(name ?? "");
  return { ...delegate, firstName: oldName.first, lastName: oldName.last };
}

function fromScript({ schoolLocation, ...reservation }: ScriptReservation): Reservation {
  return {
    ...reservation,
    schoolAddress: reservation.schoolAddress ?? schoolLocation ?? "",
    advisorPronouns: reservation.advisorPronouns ?? "",
    delegates: reservation.delegates.map(fromScriptDelegate),
  };
}

const appsScriptStore: RegistrationStore = {
  async reserve(input) {
    return callScript<ReserveResult>("reserve", {
      reservation: {
        ...input,
        advisorName: joinName(input.advisorFirstName, input.advisorLastName),
        schoolLocation: formatAddress(input),
        delegates: input.delegates.map(withFullName),
      },
      idPrefix: REGISTRATION.idPrefix,
    });
  },

  async listReservations(email) {
    const data = await callScript<{ reservations: ScriptReservation[] }>(
      "listReservations",
      { email }
    );
    return data.reservations.map(fromScript);
  },

  async updateDelegates(input) {
    const data = await callScript<{
      status: UpdateResult["status"];
      delegates?: ScriptDelegate[];
      version?: string;
    }>("updateDelegates", {
      update: { ...input, delegates: input.delegates.map(withFullName) },
    });
    if (data.status !== "updated") return { status: data.status };
    if (!data.delegates || typeof data.version !== "string") return { status: "updated" };
    return { status: "updated", delegates: data.delegates.map(fromScriptDelegate), version: data.version };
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

const delegateNumber = (n: number) => String(n).padStart(2, "0");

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
    const { advisorPronounsOther, ...rest } = input;
    mockRows.push({
      ...rest,
      advisorName: joinName(input.advisorFirstName, input.advisorLastName),
      advisorPronouns: pronounsLabel(input.advisorPronouns, advisorPronounsOther),
      schoolAddress: formatAddress(input),
      regId,
      createdAt: new Date().toISOString(),
      seats: input.delegates.length,
      version: "1",
      delegates: input.delegates.map((delegate, index) => ({
        ...delegate,
        id: `${schoolCode}-${delegateNumber(index)}`,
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
    const taken = new Set(ids);
    const newId = () => {
      let n = 0;
      while (taken.has(`${schoolCode}-${delegateNumber(n)}`)) n += 1;
      const id = `${schoolCode}-${delegateNumber(n)}`;
      taken.add(id);
      return id;
    };
    row.delegates = delegates.map((delegate) => {
      const existing = current.get(delegate.id);
      return {
        committee: "",
        position: "",
        ...existing,
        ...delegate,
        id: delegate.id || newId(),
      };
    });
    row.seats = row.delegates.length;
    row.version = String(Number(row.version) + 1);
    return { status: "updated", delegates: structuredClone(row.delegates), version: row.version };
  },
};

export function getRegistrationStore(): RegistrationStore {
  if (process.env.APPS_SCRIPT_URL) return appsScriptStore;
  if (process.env.NODE_ENV === "production") {
    throw new Error("APPS_SCRIPT_URL is not set");
  }
  return mockStore;
}
