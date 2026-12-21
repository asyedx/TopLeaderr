import NextAuth from "next-auth";
import type { NextAuthConfig, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { setCookies } from "./utils/cookieUtils";
import { redirect } from "next/navigation";
import { update } from "./app/actions/update";
import { fetchApi } from "./utils/common";

declare module "next-auth" {
  interface User {
    access: string;
    refresh: string;
    user: UserDataProps;
    remember?: boolean;
  }

  interface Session {
    user: UserDataProps;
    refresh: string;
    access: string;
    hideVerify?: boolean;
  }
}

export interface UserDataProps {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  avatar: string;
  creator: boolean;
  bio: string;
  verified: boolean;
  youtube_channel: string;
  has_usable_password?: boolean;
}

const BACKEND_ACCESS_TOKEN_LIFETIME = 5 * 60; // 5 minutes
const BACKEND_REFRESH_TOKEN_LIFETIME = 1 * 24 * 60 * 60; // 1 day

const getCurrentEpochTime = () => {
  return Math.floor(new Date().getTime() / 1000);
};

// export default async function auth(req: NextApiRequest, res: NextApiResponse) {
//   // Do whatever you want here, before the request is passed down to `NextAuth`
//   return await NextAuth(req, res, {
//   })
// }

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth({
  debug: false,
  trustHost: true,
  session: {
    strategy: "jwt",
    maxAge: BACKEND_REFRESH_TOKEN_LIFETIME,
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
        remember: { label: "Remember", type: "checkbox" },
      },
      async authorize(credentials, req) {
        // console.log("authorization initiated");
        // console.log(credentials);
        // const validatedFields = LoginFormSchema.safeParse(credentials);
        // if (!validatedFields.success) {
        //   return null;
        // }
        const response = await fetchApi("/dj-rest-auth/login/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            username: credentials?.username,
            password: credentials?.password,
            remember: credentials?.remember,
          }),
        });
        const data = await response.json();
        // If no error and we have user data, return it
        if (response.status === 200 && data) {
          let csrfidx = response.headers
            .getSetCookie()
            .findIndex((element) => element.includes("csrftoken="));
          await setCookies([response.headers.getSetCookie()[csrfidx]]);
          data.remember = credentials?.remember;
          return data;
        }
        // Return null if user data could not be retrieved
        return null;
      },
    }),
    Google({
      authorization: {
        params: {
          prompt: "select_account",
          scope:
            "openid email profile https://www.googleapis.com/auth/youtube.readonly",
        },
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      const session = await auth(); // Get current session
      // handles google logins
      if (account?.provider == "google") {
        // Determine if this is a connect or login operation
        const isConnect = !!session;
        const endpoint = isConnect
          ? "/accounts/dj-rest-auth/google/connect/"
          : "/accounts/dj-rest-auth/google/";
        // Prepare headers
        let headers: any = {
          "Content-Type": "application/json",
        };
        // For connect, include authorization token
        if (isConnect && session?.access) {
          headers["Authorization"] = `Bearer ${session.access}`;
        }
        // call the backend api
        const response = await fetchApi(endpoint, {
          method: "POST",
          headers,
          credentials: "include",
          body: JSON.stringify({
            access_token: account.access_token,
          }),
        });
        if (!response.ok) {
          const data = await response.json();
          const errorMsg =
            data?.non_field_errors?.[0] ||
            data?.detail ||
            data?.error ||
            "Google authentication failed";
          // Check if user is already logged in (connect vs login)
          const redirectUrl = isConnect
            ? `/myprofile?error=${encodeURIComponent(errorMsg)}`
            : `/login?error=${encodeURIComponent(errorMsg)}`;
          return redirectUrl;
        }

        if (isConnect) {
          // For connect, simply return true to continue the flow
          return `/myprofile?success=${encodeURIComponent(
            "Account connected successfully"
          )}`;
        }

        const data: User = await response.json();
        user.access = data.access;
        user.refresh = data.refresh;
        user.user = data.user;
        user.remember = true;
        return profile?.email_verified === true;
      }
      return true;
    },
    // @ts-ignore
    async jwt({ token, user, account, session, trigger, profile }) {
      // session update
      if (trigger === "update" && session?.hideVerify) {
        token.hideVerify = session.hideVerify;
      }

      // login occurred
      if (trigger == "signIn" && user && account) {
        token["user"] = user.user;
        token["access_token"] = user.access;
        token["refresh_token"] = user.refresh;
        token["ref"] = getCurrentEpochTime() + BACKEND_ACCESS_TOKEN_LIFETIME;
        token["remember"] = user.remember;
      }

      // Refresh the backend token if necessary
      if (
        getCurrentEpochTime() > (token["ref"] as number) &&
        token["refresh_token"]
      ) {
        if (token["remember"] === "false" || token["remember"] === false) {
          return null;
        }
        const response = await fetchApi("/dj-rest-auth/token/refresh/", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({
            refresh: token["refresh_token"],
          }),
        });
        const data = await response.json();
        if (response.status === 200) {
          // used up the refresh token
          token["refresh_token"] = data.refresh;
          token["access_token"] = data.access;
          token["ref"] = getCurrentEpochTime() + BACKEND_ACCESS_TOKEN_LIFETIME;
        } else {
          // refresh failed
          return null;
        }
      }
      return token;
    },
    async session({ session, user, token }) {
      // @ts-ignore
      session.user = token["user"] as UserDataProps;
      session.access = token["access_token"] as string;
      session.refresh = token["refresh_token"] as string;
      session.hideVerify = token["hideVerify"]
        ? (token["hideVerify"] as boolean)
        : false;
      return session;
    },
  },
  pages: {
    signIn: "/login",
    signOut: "/logout",
  },
} satisfies NextAuthConfig);
