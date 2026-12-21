"use server";
import { cookies } from "next/headers";
const setCookieParser = require("set-cookie-parser");

export async function setCookies(cookiesArray: string[]) {
  cookiesArray.forEach((cookie) => {
    let cookieParsed = setCookieParser.parse(cookie)[0];
    console.log("setting cookie: ", cookieParsed);
    cookies().set(cookieParsed.name, cookieParsed.value, {
      path: cookieParsed.path,
      domain: cookieParsed.domain,
      maxAge: cookieParsed.maxAge,
      sameSite: cookieParsed.sameSite as
        | "lax"
        | "strict"
        | "none"
        | boolean
        | undefined,
      expires: cookieParsed.expires,
      secure: cookieParsed.secure,
      httpOnly: cookieParsed.httpOnly,
    });
  });
}

export async function unsetCookies(cookiesArray: string[]) {
  cookiesArray.forEach((cookie) => {
    console.log("deleting cookie: ", cookie);
    cookies().delete(cookie);
  });
}

// export function getCookieValue(name: string): string {
//   const regex = new RegExp(`(^| )${name}=([^;]+)`);
//   const match = document.cookie.match(regex);
//   if (match) {
//     return match[2];
//   }
//   return "";
// }
