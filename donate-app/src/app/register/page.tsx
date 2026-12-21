import RegisterForm from "@/components/forms/RegisterForm";

export default async function RegisterPage() {
  return (
    <main className="flex flex-col p-10 gap-4 grow items-center">
      <RegisterForm />
    </main>
  );
}
