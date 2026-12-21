"use client";
import { useRouter } from "next/navigation";
import { logout } from "@/app/actions/logout";
import { Button } from "../ui/button";

export default function LogoutForm() {
  const router = useRouter();
  const handleLogout = async () => {
    await logout();
  };

  return (
    <>
      <h1 className="text-2xl font-semibold text-textcolor">
        Are you sure you want to log out?
      </h1>
      <Button variant="border" onClick={handleLogout}>
        Logout
      </Button>
      <Button
        variant="border"
        onClick={() => {
          router.back();
        }}
      >
        Take me back
      </Button>
    </>
  );
}
