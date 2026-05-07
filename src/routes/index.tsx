import { createFileRoute } from "@tanstack/react-router";
import { DashboardLayout } from "@/layouts/DashboardLayout";
import { Dashboard } from "@/pages/Dashboard";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SWS AI Document Dashboard" },
      { name: "description", content: "AI-powered document management dashboard for uploading, processing and analyzing PDF files." },
      { property: "og:title", content: "SWS AI Document Dashboard" },
      { property: "og:description", content: "AI-powered document management dashboard." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <DashboardLayout>
      <Dashboard />
    </DashboardLayout>
  );
}
