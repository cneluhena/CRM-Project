import { useState, useEffect, useCallback, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ArrowLeft, Pencil, Plus, Trash2, Globe, Briefcase, Upload, X, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import { createContact, deleteContact, updateContact, getContacts, updateCompany, getCompany, uploadCompanyLogo } from "@/api/services";
import PaginationControl from "@/components/common/Pagination";

interface Company {
  id: string;
  name: string;
  industry: string;
  country: string;
  logo_url?: string;
}

interface Contact {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role?: string;
  company: string;
}

const CONTACTS_PAGE_SIZE = 5;

const canEditContacts = (role?: string) => role === "admin" || role === "manager";

export default function CompanyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [company, setCompany] = useState<Company | null>(null);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactsCount, setContactsCount] = useState(0);
  const [contactsPage, setContactsPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", industry: "", country: "" });

  // Logo upload state
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoUploading, setLogoUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Logo viewer modal state
  const [logoViewerOpen, setLogoViewerOpen] = useState(false);

  // Add contact dialog
  const [contactDialogOpen, setContactDialogOpen] = useState(false);
  const [contactForm, setContactForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "",
  });

  // ── Edit contact state ──────────────────────────────────────────────────────
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [editContactForm, setEditContactForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    role: "",
  });

  // ==========================
  // Fetch Company
  // ==========================
  const fetchCompany = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getCompany(id);
      setCompany(res.data);
      setForm({
        name: res.data.name,
        industry: res.data.industry,
        country: res.data.country,
      });
      setLogoPreview(res.data.logo_url ?? null);
    } catch {
      toast.error("Failed to load company");
    }
  }, [id]);

  // ==========================
  // Fetch Contacts (paginated)
  // ==========================
  const fetchContacts = useCallback(async (page = 1) => {
    if (!id) return;
    try {
      const res = await getContacts({
        company: id,
        page,
        page_size: CONTACTS_PAGE_SIZE,
      });
      if (res.data.results !== undefined) {
        setContacts(res.data.results);
        setContactsCount(res.data.count);
      } else {
        setContacts(res.data);
        setContactsCount(res.data.length);
      }
    } catch {
      toast.error("Failed to load contacts");
    }
  }, [id]);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([fetchCompany(), fetchContacts(1)]);
      setLoading(false);
    };
    load();
  }, [fetchCompany, fetchContacts]);

  useEffect(() => {
    if (!loading) fetchContacts(contactsPage);
  }, [contactsPage]);

  // ==========================
  // Logo Handlers
  // ==========================
  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image must be smaller than 2MB");
      return;
    }
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleLogoUpload = async () => {
    if (!logoFile || !id) return;
    setLogoUploading(true);
    try {
      await uploadCompanyLogo(id, logoFile);
      toast.success("Logo updated");
      setLogoFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      toast.error("Failed to upload logo");
    } finally {
      setLogoUploading(false);
    }
  };

  const handleLogoClear = () => {
    setLogoFile(null);
    setLogoPreview(company?.logo_url ?? null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ==========================
  // Update Company
  // ==========================
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      const res = await updateCompany(id, form);
      setCompany(res.data);
      setEditing(false);
      toast.success("Company updated");
    } catch {
      toast.error("Failed to update company");
    }
  };

  // ==========================
  // Create Contact
  // ==========================
  const handleCreateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    try {
      await createContact({ ...contactForm, company: id });
      setContactsPage(1);
      await fetchContacts(1);
      setContactDialogOpen(false);
      setContactForm({ full_name: "", email: "", phone: "", role: "" });
      toast.success("Contact added");
    } catch {
      toast.error("Failed to add contact");
    }
  };

  // ==========================
  // Edit Contact Handlers
  // ==========================
  const openEditContact = (contact: Contact) => {
    setEditingContact(contact);
    setEditContactForm({
      full_name: contact.full_name,
      email: contact.email,
      phone: contact.phone ?? "",
      role: contact.role ?? "",
    });
  };

  const handleUpdateContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingContact) return;
    try {
      await updateContact(editingContact.id, editContactForm);
      await fetchContacts(contactsPage);
      setEditingContact(null);
      toast.success("Contact updated");
    } catch {
      toast.error("Failed to update contact");
    }
  };

  // ==========================
  // Delete Contact
  // ==========================
  const handleDeleteContact = async (contactId: string) => {
    try {
      await deleteContact(contactId);
      const newCount = contactsCount - 1;
      const maxPage = Math.max(1, Math.ceil(newCount / CONTACTS_PAGE_SIZE));
      const targetPage = Math.min(contactsPage, maxPage);
      setContactsCount(newCount);
      if (targetPage !== contactsPage) {
        setContactsPage(targetPage);
      } else {
        await fetchContacts(targetPage);
      }
      toast.success("Contact deleted");
    } catch {
      toast.error("Failed to delete contact");
    }
  };

  if (loading) {
    return <div className="py-10 text-center">Loading...</div>;
  }

  if (!company) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        Company not found.
      </div>
    );
  }

  const initials = company.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const currentLogoSrc = logoPreview ?? company.logo_url;

  return (
    <div className="space-y-6">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => navigate("/companies")}
        className="gap-1"
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </Button>

      {/* ================= Logo Viewer Modal ================= */}
      <Dialog open={logoViewerOpen} onOpenChange={setLogoViewerOpen}>
        <DialogContent className="max-w-lg p-4">
          <DialogHeader>
            <DialogTitle>{company.name} — Logo</DialogTitle>
          </DialogHeader>
          <div className="flex items-center justify-center rounded-md overflow-hidden bg-muted min-h-[200px]">
            {currentLogoSrc ? (
              <img
                src={currentLogoSrc}
                alt={company.name}
                className="max-h-[420px] max-w-full object-contain"
              />
            ) : (
              <div className="flex items-center justify-center h-40 w-40 rounded-full bg-muted text-3xl font-bold text-muted-foreground">
                {initials}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* ================= Edit Contact Dialog ================= */}
      <Dialog
        open={!!editingContact}
        onOpenChange={(open) => { if (!open) setEditingContact(null); }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Contact</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpdateContact} className="space-y-4">
            <div className="space-y-2">
              <Label>Full Name *</Label>
              <Input
                required
                value={editContactForm.full_name}
                onChange={(e) => setEditContactForm({ ...editContactForm, full_name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Email *</Label>
              <Input
                type="email"
                required
                value={editContactForm.email}
                onChange={(e) => setEditContactForm({ ...editContactForm, email: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Phone</Label>
              <Input
                value={editContactForm.phone}
                onChange={(e) => setEditContactForm({ ...editContactForm, phone: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Role</Label>
              <Input
                value={editContactForm.role}
                onChange={(e) => setEditContactForm({ ...editContactForm, role: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditingContact(null)}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* ================= Company Card ================= */}
      <Card>
        <CardContent className="p-6">
          {editing ? (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label>Name</Label>
                  <Input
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
              </div>
              <div className="flex gap-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setLogoViewerOpen(true)}
                    className="relative group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full"
                    title="View logo"
                  >
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={currentLogoSrc ?? undefined} alt={company.name} />
                      <AvatarFallback className="text-lg font-semibold bg-muted">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <ZoomIn className="h-5 w-5 text-white" />
                    </span>
                  </button>

      
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                      title="Change logo"
                    >
                      <Upload className="h-3 w-3" />
                      Edit logo
                    </button>
                  

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoChange}
                  />
                </div>

                <div className="space-y-1.5">
                  <h1 className="text-2xl font-bold">{company.name}</h1>
                  <div className="flex items-center gap-4 text-muted-foreground text-sm">
                    <span className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4" />
                      {company.industry}
                    </span>
                    <span className="flex items-center gap-1">
                      <Globe className="h-4 w-4" />
                      {company.country}
                    </span>
                  </div>
                </div>
              </div>

              {user?.role !== "staff" && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(true)}
                  className="gap-1 shrink-0"
                >
                  <Pencil className="h-3 w-3" /> Edit
                </Button>
              )}
            </div>
          )}

          {logoFile && (
            <div className="mt-4 flex items-center gap-3 rounded-md border border-dashed p-3 bg-muted/40">
              <img
                src={logoPreview!}
                alt="Preview"
                className="h-10 w-10 rounded object-cover border"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{logoFile.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(logoFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
              <Button size="sm" onClick={handleLogoUpload} disabled={logoUploading}>
                {logoUploading ? "Uploading..." : "Upload"}
              </Button>
              <Button size="icon" variant="ghost" onClick={handleLogoClear} disabled={logoUploading}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Separator />

      {/* ================= Contacts ================= */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">
          Contacts
          {contactsCount > 0 && (
            <span className="ml-2 text-sm font-normal text-muted-foreground">
              ({contactsCount})
            </span>
          )}
        </h2>

        {user?.role !== "staff" && (
          <Dialog open={contactDialogOpen} onOpenChange={setContactDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-1" /> Add Contact
              </Button>
            </DialogTrigger>

            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Contact</DialogTitle>
              </DialogHeader>

              <form onSubmit={handleCreateContact} className="space-y-4">
                <div className="space-y-2">
                  <Label>Full Name *</Label>
                  <Input
                    required
                    value={contactForm.full_name}
                    onChange={(e) => setContactForm({ ...contactForm, full_name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email *</Label>
                  <Input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Phone</Label>
                  <Input
                    value={contactForm.phone}
                    onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Role</Label>
                  <Input
                    value={contactForm.role}
                    onChange={(e) => setContactForm({ ...contactForm, role: e.target.value })}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setContactDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Save</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Role</TableHead>
              {/* Show actions column for admin and manager */}
              {canEditContacts(user?.role) && (
                <TableHead className="w-[100px]" />
              )}
            </TableRow>
          </TableHeader>

          <TableBody>
            {contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  No contacts yet
                </TableCell>
              </TableRow>
            ) : (
              contacts.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">{c.full_name}</TableCell>
                  <TableCell className="text-muted-foreground">{c.email}</TableCell>
                  <TableCell className="text-muted-foreground">{c.phone}</TableCell>
                  <TableCell>
                    <Badge variant="secondary">{c.role}</Badge>
                  </TableCell>
                  {canEditContacts(user?.role) && (
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {/* Edit — admin and manager */}
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEditContact(c)}
                          title="Edit contact"
                        >
                          <Pencil className="h-4 w-4 text-muted-foreground" />
                        </Button>
                        {/* Delete — admin only */}
                        {user?.role === "admin" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteContact(c.id)}
                            title="Delete contact"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      <PaginationControl
        count={contactsCount}
        pageSize={CONTACTS_PAGE_SIZE}
        current={contactsPage}
        onChange={setContactsPage}
      />
    </div>
  );
}