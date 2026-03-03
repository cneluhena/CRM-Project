import { Company, Contact, ActivityLog, User } from "@/types/crm";

export const mockUser: User = {
  id: "u1",
  email: "john@acme.com",
  full_name: "John Carter",
  role: "admin",
  organization: { name: "Acme Corp", subscription_plan: "pro" },
};

export const mockCompanies: Company[] = [
  { id: "c1", name: "TechNova Inc.", industry: "Technology", country: "United States" },
  { id: "c2", name: "GreenLeaf Solutions", industry: "Sustainability", country: "Germany" },
  { id: "c3", name: "Apex Financial", industry: "Finance", country: "United Kingdom" },
  { id: "c4", name: "CloudBridge", industry: "SaaS", country: "Canada" },
  { id: "c5", name: "Meridian Health", industry: "Healthcare", country: "Australia" },
  { id: "c6", name: "Quantum Labs", industry: "Research", country: "Japan" },
  { id: "c7", name: "Solaris Energy", industry: "Energy", country: "Spain" },
  { id: "c8", name: "NorthStar Logistics", industry: "Logistics", country: "Netherlands" },
];

export const mockContacts: Contact[] = [
  { id: "ct1", full_name: "Alice Johnson", email: "alice@technova.com", phone: "5551234567", role: "CTO", company: "c1" },
  { id: "ct2", full_name: "Bob Smith", email: "bob@technova.com", phone: "5559876543", role: "VP Sales", company: "c1" },
  { id: "ct3", full_name: "Clara Green", email: "clara@greenleaf.de", phone: "4912345678", role: "CEO", company: "c2" },
  { id: "ct4", full_name: "David Lee", email: "david@apex.co.uk", phone: "4420123456", role: "CFO", company: "c3" },
  { id: "ct5", full_name: "Eva Martinez", email: "eva@cloudbridge.ca", phone: "6041234567", role: "Product Lead", company: "c4" },
];

export const mockActivityLogs: ActivityLog[] = [
  { id: "a1", action: "CREATE", model_name: "Company", object_id: "c1", user_email: "john@acme.com", timestamp: "2026-03-02T09:15:00Z" },
  { id: "a2", action: "UPDATE", model_name: "Contact", object_id: "ct1", user_email: "john@acme.com", timestamp: "2026-03-02T08:30:00Z" },
  { id: "a3", action: "CREATE", model_name: "Contact", object_id: "ct3", user_email: "sarah@acme.com", timestamp: "2026-03-01T16:45:00Z" },
  { id: "a4", action: "DELETE", model_name: "Company", object_id: "c9", user_email: "john@acme.com", timestamp: "2026-03-01T14:20:00Z" },
  { id: "a5", action: "UPDATE", model_name: "Company", object_id: "c2", user_email: "sarah@acme.com", timestamp: "2026-03-01T11:00:00Z" },
  { id: "a6", action: "CREATE", model_name: "Company", object_id: "c5", user_email: "john@acme.com", timestamp: "2026-02-28T10:00:00Z" },
  { id: "a7", action: "CREATE", model_name: "Contact", object_id: "ct5", user_email: "sarah@acme.com", timestamp: "2026-02-28T09:00:00Z" },
  { id: "a8", action: "UPDATE", model_name: "Contact", object_id: "ct2", user_email: "john@acme.com", timestamp: "2026-02-27T15:30:00Z" },
];
