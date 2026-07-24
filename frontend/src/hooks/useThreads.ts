import { useEffect, useState } from "react";
import { getThreads, type ChatThread } from "@/lib/storage";

export function useThreads(): ChatThread[] {
  const [threads, setThreads] = useState<ChatThread[]>(() => getThreads());
  useEffect(() => {
    const sync = () => setThreads(getThreads());
    sync();
    window.addEventListener("learnai:threads", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("learnai:threads", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);
  return threads;
}
