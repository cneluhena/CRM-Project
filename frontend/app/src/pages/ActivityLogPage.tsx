import { useState, useEffect } from "react";
import { useApi } from "@/hooks/useApi";
import { getActivityLogs } from "@/api/services";

import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const actionVariant: Record<string, "default" | "secondary" | "destructive"> = {
  CREATE: "default",
  UPDATE: "secondary",
  DELETE: "destructive",
};

export default function ActivityLogPage() {
  const [actionFilter, setActionFilter] = useState("all");
  const [modelFilter, setModelFilter] = useState("all");

  const { execute, data, loading } = useApi(getActivityLogs);

  useEffect(() => {
    execute({
      action: actionFilter !== "all" ? actionFilter : undefined,
      model_name: modelFilter !== "all" ? modelFilter : undefined,
      page_size: 10,
    });
  }, [actionFilter, modelFilter, execute]);

  const logs = data?.results ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Activity Log</h1>

      {/* Filters */}
      <div className="flex gap-3">
        <Select value={actionFilter} onValueChange={setActionFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All Actions" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Actions</SelectItem>
            <SelectItem value="CREATE">CREATE</SelectItem>
            <SelectItem value="UPDATE">UPDATE</SelectItem>
            <SelectItem value="DELETE">DELETE</SelectItem>
          </SelectContent>
        </Select>

        <Select value={modelFilter} onValueChange={setModelFilter}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="All Models" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Models</SelectItem>
            <SelectItem value="Company">Company</SelectItem>
            <SelectItem value="Contact">Contact</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Timestamp</TableHead>
              <TableHead>User</TableHead>
              <TableHead>Action</TableHead>
              <TableHead>Model</TableHead>
              <TableHead>Object ID</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6">
                  Loading...
                </TableCell>
              </TableRow>
            )}

            {!loading && logs.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-6">
                  No activity found.
                </TableCell>
              </TableRow>
            )}

            {logs.map((log: any) => (
              <TableRow key={log.id}>
                <TableCell className="text-sm text-muted-foreground">
                  {new Date(log.timestamp).toLocaleString()}
                </TableCell>
                <TableCell>{log.user_email}</TableCell>
                <TableCell>
                  <Badge variant={actionVariant[log.action] ?? "secondary"}>
                    {log.action}
                  </Badge>
                </TableCell>
                <TableCell>{log.model_name}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">
                  {log.object_id}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}