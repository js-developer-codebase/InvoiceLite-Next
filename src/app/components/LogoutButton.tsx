"use client";

import { useRouter } from "next/navigation";

export default function LogoutButton() {
  const router = useRouter();

  const onLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    } finally {
      router.push("/login");
      router.refresh();
    }
  };

  return (
    <button
      onClick={onLogout}
      className="flex items-center gap-2 text-sm font-medium text-destructive hover:text-destructive/80 transition-colors bg-destructive/10 px-3 py-2 rounded-md"
    >
      Logout
    </button>
  );
}

