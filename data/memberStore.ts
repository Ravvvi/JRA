export interface JraMemberRecord {
  memberId: string;
  invoiceNumber: string;
  fullName: string;
  email: string;
  password: string;
  whatsapp: string;
  shirtSize: string;
  packageTitle: string;
  amount: string;
  status: "PENDING" | "ACTIVE";
  notified?: boolean;
  registeredAt: string;
}

const STORAGE_KEY = "jra_registered_members_v1";

export function getMembers(): JraMemberRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveNewMember(record: JraMemberRecord): void {
  const existing = getMembers();
  localStorage.setItem(STORAGE_KEY, JSON.stringify([record, ...existing]));
}

export function activateMemberStatus(memberId: string): void {
  const updated = getMembers().map((m) =>
    m.memberId === memberId ? { ...m, status: "ACTIVE" as const } : m
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function markMemberNotified(memberId: string): void {
  const updated = getMembers().map((m) =>
    m.memberId === memberId ? { ...m, notified: true } : m
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}

export function verifyMemberLogin(
  accountInput: string,
  passwordInput: string
): { ok: boolean; reason?: string; member?: JraMemberRecord } {
  const members = getMembers();
  const found = members.find(
    (m) =>
      m.email.toLowerCase() === accountInput.trim().toLowerCase() ||
      m.memberId.toLowerCase() === accountInput.trim().toLowerCase()
  );

  if (!found) {
    return {
      ok: false,
      reason: "Akun tidak ditemukan. Silakan daftar terlebih dahulu.",
    };
  }
  if (found.password !== passwordInput) {
    return { ok: false, reason: "Password / PIN akun JRA salah." };
  }
  if (found.status !== "ACTIVE") {
    return {
      ok: false,
      reason:
        "Akun Anda masih berstatus PENDING (menunggu konfirmasi pembayaran Rp 100.000 oleh Admin).",
    };
  }

  return { ok: true, member: found };
}