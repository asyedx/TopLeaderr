import ResetPasswordForm from "@/components/forms/ResetPasswordForm";

export default async function ResetPasswordPage() {
  return (
    <main className="flex flex-col p-10 gap-4 grow items-center">
      <ResetPasswordForm />
    </main>
  );
}
