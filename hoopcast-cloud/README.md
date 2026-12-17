# HoopCast Cloud Server — deployment candidate
Deploy contents of this directory as a Vercel Other-framework project, no build command. The public index contains no seeded game stats or credentials. Import the separate season JSON locally using Backup > Merge season JSON. Existing game statistics remain local to each browser.

Set server environment variables in the Vercel project dashboard (Production):
- CLOUDFLARE_API_TOKEN: replacement token, scoped to the appropriate Stream account, permission sufficient to list and create signed playback tokens. Sensitive, server only.
- CLOUDFLARE_ACCOUNT_ID: Stream account ID, 32 hex characters.
- HOOPCAST_ADMIN_SECRET: unique random secret, at least 32 characters. Generate locally with a password manager; never use the Cloudflare token for this. Sensitive, server only. Use this in the private recordings page, not the Cloudflare token.

The API refuses unauthorized requests, doesn't expose Cloudflare credentials, and requires recordings to have signed-URL access enabled. Playback tokens expire in one hour. Protect the separate owner secret and use a rate-limiting rule for /api/recordings before production use. The page is a simple single-owner flow, not a full user account system.

Create a Cloudflare Stream live input in the Cloudflare dashboard with automatic recording enabled and signed URL protection enabled. Enter its RTMPS address and secret stream key in XbotGo, not HoopCast. Test a short stream for cloud recording and verify phone storage behavior. Do not film or publish students without relevant permissions. 
No paid service has been activated or tested; no live connection has been verified. The app reads recordings and requests private playback links once configured. It does not manage live inputs or synchronize stats.
