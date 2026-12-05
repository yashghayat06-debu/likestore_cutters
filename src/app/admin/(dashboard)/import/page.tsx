import { requireAdminPage } from "@/lib/auth";
import { CsvImporterClient } from "@/components/admin/csv-importer-client";

export const dynamic = "force-dynamic";

export default async function AdminImportPage() {
  await requireAdminPage("/admin/import");

  return <CsvImporterClient />;
}
