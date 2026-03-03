import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useApi } from "@/hooks/useApi";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import Pagination from "@/components/common/Pagination";

import { Plus, Search, Eye, Trash2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { createCompany, deleteCompany, getCompanies } from "@/api/services";

type Company = {
  id: string;
  name: string;
  industry?: string;
  country?: string;
};

type PaginatedResponse<T> = {
  count: number;
  results: T[];
};

export default function CompaniesPage() {
  const { user } = useAuth();

  const { execute, data, loading, error } =
    useApi<PaginatedResponse<Company>, [Record<string, any>]>(getCompanies);

  const { execute: doCreate } = useApi<Company, [Partial<Company>]>(createCompany);
  const { execute: doDelete } = useApi<void, [string]>(deleteCompany);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ name: "", industry: "", country: "" });

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmDeleteName, setConfirmDeleteName] = useState<string>("");
  const [deleting, setDeleting] = useState(false);

  const PAGE_SIZE = 5;
  // 🔹 Load Companies
  const load = (p = page, s = search) => {
    execute({ page: p, search: s });
  };

  useEffect(() => {
    setPage(1);
    load(1, search);
  }, [search]);

  useEffect(() => {
    load(page, search);
  }, [page]);

  // 🔹 Create Company
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await doCreate(form);
      toast.success("Company created");
      setDialogOpen(false);
      setForm({ name: "", industry: "", country: "" });
      load(1, search);
    } catch {
      toast.error("Failed to create company");
    }
  };

  // 🔹 Delete Company
  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    setDeleting(true);
    try {
      await doDelete(confirmDeleteId);
      toast.success("Company deleted");
      setConfirmDeleteId(null);
      load(page, search);
    } catch {
      toast.error("Failed to delete company");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* ================= Delete Confirmation Modal ================= */}
      <Dialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => { if (!open) setConfirmDeleteId(null); }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Delete Company</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">{confirmDeleteName}</span>?
            This action cannot be undone.
          </p>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setConfirmDeleteId(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Companies</h1>

        {user?.role !== "staff" && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Company
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Company</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleCreate} className="space-y-4">
                <div className="space-y-2">
                  <Label>Name *</Label>
                  <Input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Industry</Label>
                  <Input
                    value={form.industry}
                    onChange={(e) => setForm({ ...form, industry: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Country</Label>
                  <Input
                    value={form.country}
                    onChange={(e) => setForm({ ...form, country: e.target.value })}
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search companies…"
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Table */}
      <Card>
        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Industry</TableHead>
                <TableHead>Country</TableHead>
                <TableHead className="w-[120px]">Actions</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {data?.results?.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    <Building2 className="h-8 w-8 mx-auto mb-2 opacity-40" />
                    No companies found
                  </TableCell>
                </TableRow>
              ) : (
                data?.results?.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell className="font-medium">
                      <Link
                        to={`/companies/${c.id}`}
                        className="hover:text-primary transition-colors"
                      >
                        {c.name}
                      </Link>
                    </TableCell>

                    <TableCell className="text-muted-foreground">{c.industry}</TableCell>
                    <TableCell className="text-muted-foreground">{c.country}</TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" asChild>
                          <Link to={`/companies/${c.id}`}>
                            <Eye className="h-4 w-4" />
                          </Link>
                        </Button>

                        {user?.role === "admin" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setConfirmDeleteId(c.id);
                              setConfirmDeleteName(c.name);
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        )}
      </Card>

      {/* Pagination */}
      <Pagination count={data?.count || 0} current={page} onChange={setPage} pageSize={PAGE_SIZE} />

      {error && (
        <p className="text-destructive text-sm">{JSON.stringify(error)}</p>
      )}
    </div>
  );
}