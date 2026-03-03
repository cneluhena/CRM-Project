import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApi } from "@/hooks/useApi";
import { getCompanies, getContacts, getActivityLogs } from "@/api/services";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Building2, Users, Activity, ArrowRight } from "lucide-react";

function StatCard({
  label,
  value,
  icon: Icon,
  link,
}: {
  label: string;
  value: number | string;
  icon: React.ElementType;
  link: string;
}) {
  return (
    <Link to={link}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer group">
        <CardContent className="p-6 flex items-center gap-4">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 group-hover:bg-primary/20 transition-colors">
            <Icon className="h-6 w-6 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
        </CardContent>
      </Card>
    </Link>
  );
}

const actionVariant: Record<string, "default" | "secondary" | "destructive"> = {
  CREATE: "default",
  UPDATE: "secondary",
  DELETE: "destructive",
};

export default function DashboardPage() {
  const { user } = useAuth();

  // 🔥 API hooks
  const { execute: fetchCompanies, data: companiesData } = useApi(getCompanies);
  const { execute: fetchContacts, data: contactsData } = useApi(getContacts);
  const { execute: fetchLogs, data: logsData } = useApi(getActivityLogs);

  useEffect(() => {
    fetchCompanies({ page_size: 1 });
    fetchContacts({ page_size: 1 });
    fetchLogs({ page_size: 5 });
  }, [fetchCompanies, fetchContacts, fetchLogs]);

  const recentLogs = logsData?.results ?? [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold">
            {user?.organization?.name}
          </h1>
          <Badge variant="secondary" className="uppercase text-xs">
            {user?.organization?.subscription_plan}
          </Badge>
        </div>
        <p className="text-muted-foreground">
          Welcome back, {user?.full_name}
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Companies"
          value={companiesData?.count ?? "…"}
          icon={Building2}
          link="/companies"
        />
        <StatCard
          label="Contacts"
          value={contactsData?.count ?? "…"}
          icon={Users}
          link="/companies"
        />
        <StatCard
          label="Activities"
          value={logsData?.count ?? "…"}
          icon={Activity}
          link="/activity"
        />
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Recent Activity</h2>
          <Link
            to="/activity"
            className="text-sm text-primary hover:underline flex items-center gap-1"
          >
            View all <ArrowRight className="h-3 w-3" />
          </Link>
        </div>

        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Action</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Object ID</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Time</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentLogs.map((log: any) => (
                <TableRow key={log.id}>
                  <TableCell>
                    <Badge variant={actionVariant[log.action] ?? "secondary"}>
                      {log.action}
                    </Badge>
                  </TableCell>
                  <TableCell>{log.model_name}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    {log.object_id?.slice(0, 8)}
                  </TableCell>
                  <TableCell>{log.user_email}</TableCell>
                  <TableCell className="text-muted-foreground text-sm">
                    {new Date(log.timestamp).toLocaleString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}