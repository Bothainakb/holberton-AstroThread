import { getAccounts } from "../../data/demoAuth";
import { isAccountSuspended, setAccountStatus } from "../../data/demoAdmin";
import type { AccountStatus } from "../../data/demoAdmin";
import type { AccountType } from "../../data/demoAuth";
import { apiBaseUrl, searchSource } from "../search/searchService";

const USES_BACKEND = searchSource === "api";

export const ACCOUNTS_ARE_LIVE = USES_BACKEND;


export interface AdminAccount {
  id: string;
  fullName: string;
  email: string;
  accountType: AccountType;
  status: AccountStatus;
}

const SERVER_DOWN_MESSAGE = "We couldn’t reach AstroThread. Check your connection and try again.";
const LOAD_FAILED_MESSAGE = "We couldn’t load the accounts. Please try again.";
const CHANGE_FAILED_MESSAGE = "We couldn’t change this account. Please try again.";

function toAdminAccount(data: unknown): AdminAccount | null {

  if (!data || typeof data !== "object") {
    return null;
  }

  const { id, fullName, email, accountType, status } = data as Record<string, unknown>;

  if (typeof id !== "number" || typeof fullName !== "string" || typeof email !== "string") {
    return null;
  }

  return {
    id: String(id),
    fullName,
    email,
    accountType: accountType === "admin" ? "admin" : "user",
    status: status === "suspended" ? "suspended" : "active",
  };
}

async function readError(response: Response, fallback: string): Promise<string> {

  const data: unknown = await response.json().catch(() => null);

  if (data && typeof data === "object" && typeof (data as { error?: unknown }).error === "string") {
    return (data as { error: string }).error;
  }

  return fallback;
}

export async function loadAccounts(): Promise<AdminAccount[]> {
  if (!USES_BACKEND) {

    return getAccounts().map((account) => ({
      id: account.email,
      fullName: account.fullName,
      email: account.email,
      accountType: account.accountType,
      status: isAccountSuspended(account.email) ? "suspended" : "active",
    }));
  }

  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}/admin/users`, {
      headers: { Accept: "application/json" },
    });
  } catch {
    throw new Error(SERVER_DOWN_MESSAGE);
  }

  if (!response.ok) {
    throw new Error(await readError(response, LOAD_FAILED_MESSAGE));
  }

  const data: unknown = await response.json().catch(() => null);

  if (!Array.isArray(data)) {
    throw new Error(LOAD_FAILED_MESSAGE);
  }

  return data.flatMap((item) => {
    const account = toAdminAccount(item);
    return account ? [account] : [];
  });
}

export async function changeAccountStatus(
  account: AdminAccount,
  status: AccountStatus,
): Promise<AdminAccount> {
  if (!USES_BACKEND) {
    setAccountStatus(account.email, status);
    return { ...account, status };
  }

  let response: Response;

  try {
    response = await fetch(`${apiBaseUrl}/admin/users/${encodeURIComponent(account.id)}/status`, {
      method: "PATCH",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  } catch {
    throw new Error(SERVER_DOWN_MESSAGE);
  }

  if (!response.ok) {
    throw new Error(await readError(response, CHANGE_FAILED_MESSAGE));
  }

  const updated = toAdminAccount(await response.json().catch(() => null));

  if (!updated) {
    throw new Error(CHANGE_FAILED_MESSAGE);
  }

  return updated;
}