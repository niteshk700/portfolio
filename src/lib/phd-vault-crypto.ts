export interface EncryptedVaultPayload {
  v: 1;
  alg: "AES-256-GCM";
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
}

export interface InstituteEntry {
  rank: number;
  institute: string;
  shortName: string;
  city: string;
  state: string;
  score: number;
  status: string;
  faculty: string;
  dateContacted: string;
  response: string;
  remarks: string;
  nextFollowUp: string;
  priority: "urgent" | "active" | "warm" | "contacted" | "pending";
}

export interface ProfessorEntry {
  id: number;
  nirfRank: number;
  nirfScore: number;
  institute: string;
  professor: string;
  dept: string;
  email: string;
  dateSent: string;
  replied: boolean;
  bounced?: boolean;
  actionNeeded?: boolean;
  priorityTag?: string;
  status: string;
  summary: string;
}

export interface FormalAdmissionEntry {
  institute: string;
  date: string;
  reference: string;
  status: string;
  details: string;
}

export interface ForeignOutreachEntry {
  id: number;
  country: string;
  university: string;
  professor: string;
  email: string;
  focus: string;
  status: string;
}

export interface PhdVaultData {
  lastSynced: string;
  candidate: {
    name: string;
    email: string;
    phone: string;
    profile: string;
    researchArea: string;
  };
  institutes: InstituteEntry[];
  professors: ProfessorEntry[];
  partTimeProfessors?: ProfessorEntry[];
  foreignOutreach?: ForeignOutreachEntry[];
  formalAdmissions: FormalAdmissionEntry[];
}

function fromBase64(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

async function deriveAesKey(
  password: string,
  salt: Uint8Array,
  iterations: number
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function decryptVault(
  payload: EncryptedVaultPayload,
  password: string
): Promise<PhdVaultData> {
  const salt = fromBase64(payload.salt);
  const iv = fromBase64(payload.iv);
  const ciphertext = fromBase64(payload.ciphertext);
  const key = await deriveAesKey(password, salt, payload.iterations);
  const decrypted = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    ciphertext as BufferSource
  );
  const json = new TextDecoder().decode(decrypted);
  return JSON.parse(json) as PhdVaultData;
}

export async function encryptVault(
  data: PhdVaultData,
  password: string,
  iterations = 250000
): Promise<EncryptedVaultPayload> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveAesKey(password, salt, iterations);
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv: iv as BufferSource },
    key,
    encoded
  );
  return {
    v: 1,
    alg: "AES-256-GCM",
    kdf: "PBKDF2-SHA256",
    iterations,
    salt: toBase64(salt),
    iv: toBase64(iv),
    ciphertext: toBase64(new Uint8Array(encrypted)),
  };
}
