export interface User {
  id: string;
  email: string;
  full_name: string;
  role: "admin" | "manager" | "staff";
  organization: {
    name: string;
    subscription_plan: string;
  };
}

export interface Company {
  id: string;
  name: string;
  industry: string;
  country: string;
  logo_url?: string;
}

export interface Contact {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  role: string;
  company: string;
}

export interface ActivityLog {
  id: string;
  action: "CREATE" | "UPDATE" | "DELETE";
  model_name: string;
  object_id: string;
  user_email: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  count: number;
  results: T[];
}
