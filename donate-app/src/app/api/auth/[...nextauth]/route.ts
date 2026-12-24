import { auth, GET as AuthGET, POST } from "@/auth";
import { DEFAULT_LOGIN_REDIRECT } from "@/routes";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  if (req.nextUrl.pathname.includes("/callback/")) {
    const hasPkceCookie = req.cookies
      .getAll()
      .some((c) => c.name.includes("pkce.code_verifier"));

    if (!hasPkceCookie) {
      const session = await auth();
      if (session) {
        return NextResponse.redirect(
          new URL(DEFAULT_LOGIN_REDIRECT, req.nextUrl.origin)
        );
      }
    }
  }

  return AuthGET(req);
}

export { POST };
export const runtime = "nodejs"; // optional
