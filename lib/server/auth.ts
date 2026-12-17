import "server-only";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { googleAllowed } from "./policy";
import { configured, lookup } from "./security";
import { audit } from "./store";
import { db, rows } from "./db";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google({ checks: ["state", "pkce", "nonce"] })],
  session: { strategy: "jwt", maxAge: 4 * 60 * 60 },
  pages: { signIn: "/admin", error: "/admin" },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === "google") {
        token.signedAt = Date.now();
        token.freshAt =
          typeof profile?.auth_time === "number" ? profile.auth_time * 1000 : 0;
      }
      return token;
    },
    async signIn({ account, profile }) {
      if (!configured() || !googleAllowed(account?.provider, profile))
        return false;
      const actor = await lookup(profile?.email);
      if (!actor) return false;
      await audit(db(), actor, "login", "admin");
      return true;
    },
    async session({ session, token }) {
      return {
        ...session,
        signedAt: token.signedAt,
        freshAt: token.freshAt,
        user: {
          ...session.user,
          name: null,
          image: null,
          email: token.email || "",
        },
      };
    },
  },
  logger: {
    error() {
      console.error("Authentication request failed.");
    },
    warn() {},
    debug() {},
  },
});
export async function currentAdmin() {
  if (!configured()) return null;
  const session = await auth();
  const actor = await lookup(session?.user?.email);
  if (!actor) return null;
  const stamp = session as { signedAt?: number; freshAt?: number };
  if (process.env.CMS_ENABLED === "1") {
    if (!stamp.signedAt) return null;
    const [revoked] = await rows(
      db(),
      "SELECT 1 FROM cms_sessions WHERE admin_id=? AND issued_after>=?",
      [actor.id, stamp.signedAt],
    );
    if (revoked) return null;
  }
  const age = Date.now() - Number(stamp.freshAt);
  return { ...actor, fresh: age >= 0 && age < 300000 };
}
