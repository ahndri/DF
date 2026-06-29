import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    role: string;
    officeName?: string | null;
  }

  interface Session {
    user: {
      id: string;
      role: string;
      officeName?: string | null;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }
}
