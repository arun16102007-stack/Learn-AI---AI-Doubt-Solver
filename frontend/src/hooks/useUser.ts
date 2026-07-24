import { useEffect, useState } from "react";
import { getUser, type UserProfile } from "@/lib/storage";

export function useUser(): UserProfile | null {
  const [user, setUser] = useState<UserProfile | null>(() => getUser());
  useEffect(() => {
    const sync = () => setUser(getUser());
    sync();
    window.addEventListener("learnai:user", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("learnai:user", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return user;
}
