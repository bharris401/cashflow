import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const AUTH_COOKIE_NAME = "cashflow_auth";
const AUTH_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

function getPassword() {
  return process.env.CASHFLOW_PASSWORD ?? "";
}

function getSigningSecret() {
  return process.env.AUTH_SECRET || getPassword();
}

function signSession() {
  return createHmac("sha256", getSigningSecret()).update("cashflow-session").digest("base64url");
}

function secureCompare(left: string, right: string) {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);

  if (leftBuffer.length !== rightBuffer.length) {
    return false;
  }

  return timingSafeEqual(leftBuffer, rightBuffer);
}

export function isAuthConfigured() {
  return getPassword().length > 0;
}

export async function isAuthenticated() {
  if (!isAuthConfigured()) {
    return false;
  }

  const cookieStore = await cookies();
  const session = cookieStore.get(AUTH_COOKIE_NAME)?.value ?? "";
  return secureCompare(session, signSession());
}

export async function requireAuth() {
  if (!(await isAuthenticated())) {
    throw new Error("Unauthorized");
  }
}

export function isValidPassword(password: string) {
  const configuredPassword = getPassword();

  if (!configuredPassword) {
    return false;
  }

  return secureCompare(password, configuredPassword);
}

export async function setAuthCookie() {
  const cookieStore = await cookies();

  cookieStore.set({
    name: AUTH_COOKIE_NAME,
    value: signSession(),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.AUTH_COOKIE_SECURE !== "false" && process.env.NODE_ENV === "production",
    path: "/",
    maxAge: AUTH_COOKIE_MAX_AGE_SECONDS,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}
