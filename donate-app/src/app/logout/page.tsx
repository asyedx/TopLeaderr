import LogoutForm from "@/components/forms/LogoutForm";

export default async function LogoutPage() {
  return (
    <main className="flex flex-col grow items-center justify-center gap-3">
      <LogoutForm />
    </main>
  );
}
