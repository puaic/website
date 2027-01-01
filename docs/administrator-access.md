# Administrator access and Google reauthentication

The club's existing Google OAuth application uses the Internal audience. Use a Google account in the same university Workspace organization. A personal Gmail account is not eligible simply because its address is entered in the admin portal.

- **Owner** manages everything including access, publishing, membership, event review and exports.
- **Editor** manages permitted event and website content; cannot review participants or administer users.
- **Reviewer** reviews event participants; cannot export, publish, or administer users.

A new administrator needs both the operator allowlist (deployment setting) and an enabled database account with the selected role. This is intentional defense in depth. An owner can change roles or disable an approved account; the primary owner and their own access are protected. Changes revoke the affected person's older sessions.

## Recent sign-in for sensitive actions

Use Google Auth Platform → Settings → Session age claims in the existing PUAIC project. The site requests OIDC auth_time on admin sign-in and Reauthenticate. It accepts only Google's verified timestamp from the past hour; missing, future or older evidence is denied. The authenticated admin session expires after one hour of inactivity. Genuine page interaction renews a still-valid signed session; no background timer renews idle sessions. Reauthentication evidence itself remains bounded by the original Google authentication time. Reauthenticate returns to the same admin page. Do not disable MFA, the allowlist, or freshness checks to make a test pass.

Google cannot force a new Google Account password challenge from an OAuth client. If the provider still returns an old authentication time, sign into the authorized Google account in a separate private browser window, then open the admin portal in that window. This is separate from granting the role. Use the same Google account and complete its MFA personally.

For a role test, use an authorized university account, start with Reviewer, confirm what is allowed and blocked, and remove temporary access afterwards. No actual participant data needs to be exported. Keep the owner session available during testing.

Official Google guidance: https://developers.google.com/identity/siwg/security-bundle
