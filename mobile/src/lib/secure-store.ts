import { kvDelete, kvGet, kvSet } from "./kv-store";

const TOKEN_KEY = "orderking_employee_token";

/** JWT lives here — SecureStore on device, localStorage on web. */
export async function saveToken(token: string) {
  await kvSet(TOKEN_KEY, token);
}

export async function getToken() {
  return kvGet(TOKEN_KEY);
}

export async function clearToken() {
  await kvDelete(TOKEN_KEY);
}
