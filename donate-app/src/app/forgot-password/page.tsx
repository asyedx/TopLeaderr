import ForgotPasswordForm from "@/components/forms/ForgotPasswordForm";

export default async function ForgotPasswordPage() {
  return (
    <main className="flex flex-col p-10 gap-4 grow items-center">
      <ForgotPasswordForm />
    </main>
  );
}
