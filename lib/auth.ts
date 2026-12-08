import { cookies } from "next/headers";

import {
  SESSION_COOKIE,
  sessionCookieOptions,
  signSession,
  type Role,
} from "@/lib/session";

export async function startSession(user: { id: string; role: Role }) {
  const cookieStore = await cookies();
  const token = await signSession({ sub: user.id, role: user.role });

  cookieStore.set(SESSION_COOKIE, token, sessionCookieOptions());
}

export async function endSession() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
  });
}
