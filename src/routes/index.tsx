import { createFileRoute } from "@tanstack/react-router";
import { YadavarApp } from "@/components/yadavar/app";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  return <YadavarApp />;
}
