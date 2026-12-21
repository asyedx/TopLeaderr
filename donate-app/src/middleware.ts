import { auth } from "@/auth";
import {
  AUTH_ROUTES,
  DEFAULT_LOGIN_REDIRECT,
  DEFAULT_LOGOUT_REDIRECT,
  PROTECTED_ROUTES,
  apiAuthPrefix,
} from "@/routes";
import { NextResponse } from "next/server";

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const isApiAuthRoute = nextUrl.pathname.startsWith(apiAuthPrefix);
  const isProtectedRoute = PROTECTED_ROUTES.includes(nextUrl.pathname);
  const isAuthRoute = AUTH_ROUTES.includes(nextUrl.pathname);

  if (isApiAuthRoute) {
    return;
  }

  if (isProtectedRoute && !isLoggedIn) {
    console.log("middleware redirecting to login");
    return NextResponse.redirect(
      new URL(DEFAULT_LOGOUT_REDIRECT, nextUrl.origin)
    );
  }

  if (isAuthRoute && isLoggedIn) {
    return NextResponse.redirect(
      new URL(DEFAULT_LOGIN_REDIRECT, nextUrl.origin)
    );
  }
});

export const config = {
  matcher: ["/((?!api/auth|.+\\.[\\w]+$|_next).*)", "/"],
};
