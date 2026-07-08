export interface User {
  id: number;
  fullName: string;
  email: string;
  collegeName?: string;
  branch?: string;
  graduationYear?: number;
  role: "STUDENT" | "ADMIN";
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  expiresInMs: number;
  user: User;
}

export interface ApiEnvelope<T> {
  success: boolean;
  data: T;
  message: string | null;
}
