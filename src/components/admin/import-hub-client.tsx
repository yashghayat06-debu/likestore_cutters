"use client";

import { FileSpreadsheet, FileUp } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CsvImporterClient } from "@/components/admin/csv-importer-client";
import {
  MediaImporterClient,
  type ImporterBrandOption,
  type ImporterCategoryOption,
} from "@/components/admin/media-importer-client";

interface ImportHubClientProps {
  brands: ImporterBrandOption[];
  categories: ImporterCategoryOption[];
}

export function ImportHubClient({ brands, categories }: ImportHubClientProps) {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-[#111827] sm:text-2xl">
          Product Upload &amp; Catalog Importer
        </h1>
        <p className="text-xs text-[#6B7280]">
          Upload products using PDF datasheets, JPG/PNG/WebP/SVG images, or bulk CSV inventory files
        </p>
      </div>

      <Tabs defaultValue="media" className="w-full">
        <TabsList className="h-auto flex-wrap justify-start bg-[#E5E7EB]/60 p-1">
          <TabsTrigger value="media" className="gap-1.5 text-xs">
            <FileUp className="h-3.5 w-3.5" />
            Upload PDF / JPG / Image
          </TabsTrigger>
          <TabsTrigger value="csv" className="gap-1.5 text-xs">
            <FileSpreadsheet className="h-3.5 w-3.5" />
            Bulk CSV Importer
          </TabsTrigger>
        </TabsList>

        <TabsContent value="media" className="mt-4">
          <MediaImporterClient brands={brands} categories={categories} />
        </TabsContent>

        <TabsContent value="csv" className="mt-4">
          <CsvImporterClient />
        </TabsContent>
      </Tabs>
    </div>
  );
}
