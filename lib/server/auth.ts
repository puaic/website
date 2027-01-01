import "server-only";
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { googleAllowed, allow } from "./policy";
import {
  configured,
  lookup,
  googleAuthenticationStamp,
  nextAdminActivity,
  recentAuth,
} from "./security";
import { audit } from "./store";
import { db, rows, verifiedTarget } from "./db";
import { universityHosted } from "../members";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google({ checks: ["state", "pkce", "nonce"] })],
  session: { strategy: "jwt", maxAge: 4 * 60 * 60 },
  pages: { signIn: "/admin", error: "/admin" },
  callbacks: {
    async jwt({ token, account, profile }) {
      if (account?.provider === "google") {
        token.studentOnly = !allow(profile?.email);
        token.university =
          profile?.email_verified === true &&
          universityHosted(profile.email || "", profile.hd);
        token.signedAt = Date.now();
        token.activeAt = token.signedAt;
        token.freshAt = googleAuthenticationStamp(profile?.auth_time);
      } else if (token.studentOnly !== true) {
        // The signed original issue time stays unchanged for revocation.
        const activity = nextAdminActivity(token.activeAt ?? token.signedAt);
        if (activity === null) return null;
        token.activeAt = activity;
      }
      return token;
    },
    async signIn({ account, profile }) {
      if (!configured()) return false;
      if (!allow(profile?.email) && process.env.CMS_ENABLED === "1") {
        await verifiedTarget();
        return (
          account?.provider === "google" &&
          profile?.email_verified === true &&
          universityHosted(profile.email || "", profile.hd)
        );
      }
      if (!googleAllowed(account?.provider, profile)) return false;
      const actor = await lookup(profile?.email);
      if (!actor) return false;
      await audit(db(), actor, "login", "admin");
      return true;
    },
    async session({ session, token }) {
      return {
        ...session,
        studentOnly: token.studentOnly,
        university: token.university,
        signedAt: token.signedAt,
        activeAt: token.activeAt,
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
  if ((session as { studentOnly?: boolean } | null)?.studentOnly) return null;
  const actor = await lookup(session?.user?.email);
  if (!actor) return null;
  const stamp = session as { signedAt?: number; activeAt?: number; freshAt?: number };
  if (!stamp.signedAt || !recentAuth(stamp.activeAt ?? stamp.signedAt)) return null;
  if (process.env.CMS_ENABLED === "1") {
    const [revoked] = await rows(
      db(),
      "SELECT 1 FROM cms_sessions WHERE admin_id=? AND issued_after>=?",
      [actor.id, stamp.signedAt],
    );
    if (revoked) return null;
  }
  return { ...actor, fresh: recentAuth(stamp.freshAt) };
}
