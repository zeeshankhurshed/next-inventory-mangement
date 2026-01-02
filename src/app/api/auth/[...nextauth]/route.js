import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { getPrismaClient } from "../../../../lib/prisma";

const authConfig = {
  session: { strategy: "jwt" },

  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email", required: true },
        password: { label: "Password", type: "password", required: true },
      },

      async authorize(credentials) {
        const prisma = getPrismaClient();

        if (!credentials.email || !credentials.password) return null;

        // Correct Prisma method
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
        });

        if (!user) return null;

        const isMatch = await bcrypt.compare(
          credentials.password,
          user.password
        );

        if (!isMatch) return null;

        return user;
      },
    }),
  ],

  secret: process.env.NEXTAUTH_SECRET,

 // pages/api/auth/[...nextauth].js  (or app route)
callbacks: {
  async jwt({ token, user }) {
    // 1. first call just after login
    if (user) {
      token.id    = user.id;
      token.email = user.email;
      token.name  = user.name;   // or any other safe field
    }
    return token;
  },

  async session({ session, token }) {
    // 2. forward only the safe fields to the client
    session.user = {
      id    : token.id,
      email : token.email,
      name  : token.name,
    };
    return session;
  },
},
};

export const {
  handlers: { GET, POST },
  auth,
  signIn,
  signOut,
} = NextAuth(authConfig);
