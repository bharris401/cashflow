"use server";

import { redirect } from "next/navigation";

import { clearAuthCookie, isValidPassword, setAuthCookie } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

export async function login(_state: LoginState, formData: FormData): Promise<LoginState> {
  const password = String(formData.get("password") ?? "");

  if (!isValidPassword(password)) {
    return { error: "Incorrect password" };
  }

  await setAuthCookie();
  redirect("/");
}

export async function logout() {
  await clearAuthCookie();
  redirect("/");
}
