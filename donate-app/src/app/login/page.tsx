import { signIn } from "@/auth";
import LoginForm from "@/components/forms/LoginForm";
import { Button, buttonVariants } from "@/components/ui/button";
import Link from "next/link";

export default async function LoginPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { [key: string]: string | string[] | undefined };
}) {
  return (
    <main className="flex flex-col p-10 gap-4 grow items-center">
      <p className="text-textcolorerror">{searchParams["error"]}</p>
      <LoginForm />
      <p>
        Don't have an account?{" "}
        <Link className={buttonVariants({ variant: "link" })} href="/register">
          {" "}
          Register{" "}
        </Link>
      </p>
      <p>
        Can't remember password?{" "}
        <Link
          className={buttonVariants({ variant: "link" })}
          href="/forgot-password"
        >
          {" "}
          Forgot Password{" "}
        </Link>
      </p>
    </main>
  );
}
