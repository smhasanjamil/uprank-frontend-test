"use client";

import { useSearchParams } from "next/navigation";
import GoogleSheetsIntegration from "../components/GoogleSheetsIntegration";
import HubSpotIntegration from "../components/HubSpotIntegration";

export default function IntegrationsPage() {
  const searchParams = useSearchParams();
  const orgId = searchParams.get("orgId");

  if (!orgId) {
    return (
      <div className="text-red-600">
        No organization ID provided. Please log in again.
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center">
      <GoogleSheetsIntegration orgId={orgId} />
      <HubSpotIntegration orgId={orgId} />
    </main>
  );
}
