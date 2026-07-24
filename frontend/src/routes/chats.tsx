import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useThreads } from "@/hooks/useThreads";
import { createThread } from "@/lib/storage";

export const Route = createFileRoute("/chats")({
  component: ChatsIndex,
});

function ChatsIndex() {
  const threads = useThreads();
  const navigate = useNavigate();
  useEffect(() => {
    const target = threads[0] ?? createThread("New conversation");
    navigate({ to: "/chat/$threadId", params: { threadId: target.id }, replace: true });
  }, [threads, navigate]);
  return null;
}
