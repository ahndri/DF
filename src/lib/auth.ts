import NextAuth, { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        username: { label: "Username", type: "text", placeholder: "admin" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials, req) {
        if (!credentials?.username || !credentials?.password) {
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { username: credentials.username }
        });

        if (!user) {
          // If no users exist yet, maybe we create a default admin
          const userCount = await prisma.user.count();
          if (userCount === 0 && credentials.username === "admin") {
            const hashedPassword = await bcrypt.hash("admin", 10);
            const newUser = await prisma.user.create({
              data: {
                username: "admin",
                password: hashedPassword,
                role: "ADMIN"
              }
            });
            // We just created default admin, let's allow login
            if (credentials.password === "admin") {
              return { id: String(newUser.id), name: newUser.username, role: newUser.role, officeName: newUser.officeName };
            }
          }
          return null;
        }

        const isPasswordValid = await bcrypt.compare(credentials.password, user.password);

        if (!isPasswordValid) {
          return null;
        }

        return {
          id: String(user.id),
          name: user.username,
          role: user.role,
          officeName: user.officeName
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.officeName = user.officeName;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.officeName = token.officeName as string | null;
      }
      return session;
    }
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt"
  },
  secret: process.env.NEXTAUTH_SECRET,
};
