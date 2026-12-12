import { Activity } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { requireAdminPage } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminAuditLogsPage() {
  await requireAdminPage("/admin/audit-logs");

  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 200,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-[#111827] sm:text-2xl">
          <Activity className="h-5 w-5 text-[#D97706]" />
          Security &amp; Operations Audit Trail
        </h1>
        <p className="text-xs text-[#6B7280]">
          Immutable record of administrative sign-ins, product edits, order
          updates, refunds, customer actions, and store setting changes
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#E5E7EB] bg-[#F9FAFB] text-[11px] uppercase text-[#4B5563]">
                <tr>
                  <th className="px-4 py-3">Timestamp (IST)</th>
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Target Entity</th>
                  <th className="px-4 py-3">IP</th>
                  <th className="px-4 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E7EB]">
                {logs.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-10 text-center text-[#6B7280]"
                    >
                      No audit events logged yet.
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#FAF6E8]/40">
                      <td className="px-4 py-3 whitespace-nowrap text-[#4B5563]">
                        {new Date(log.createdAt).toLocaleString("en-IN")}
                      </td>
                      <td className="px-4 py-3 font-medium text-[#111827]">
                        {log.actorEmail ?? "System"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {log.action}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#374151]">
                        {log.entityType}
                        {log.entityId ? ` · ${log.entityId}` : ""}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-[#6B7280]">
                        {log.ipAddress ?? "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[10px] text-[#4B5563] max-w-md truncate">
                        {log.detailsJson ?? "—"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
