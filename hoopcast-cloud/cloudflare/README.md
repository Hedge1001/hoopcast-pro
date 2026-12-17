# HoopCast on Cloudflare Workers
Worker: hoopcast-live. Production workers.dev account subdomain: hoopcast-hedge.
Live endpoint: https://hoopcast-live.hoopcast-hedge.workers.dev/

The deployed Worker uses the native Stream binding STREAM and rate-limiting binding AUTH_LIMIT (15 requests per 60 seconds, namespace 2001). It lists only recordings for the configured HoopCast Live input and issues one-hour playback tokens only when requireSignedURLs is true. Compatibility date 2026-12-16. The worker.mjs file embeds the two small HTML assets and may be redeployed as a module using the Workers Script Upload API. No Cloudflare API token is needed in the application. No private game stats or API credentials are committed.

Required owner setup:
Dashboard > Workers & Pages > hoopcast-live > Settings > Variables and Secrets: add HOOPCAST_ADMIN_SECRET as a Secret, with a unique random value of at least 32 characters (use a password manager). Enter this same owner key only in the website's Private cloud recording library. The library refuses requests until the secret is configured. Do not put the stream key or API token here.

Use XbotGo with the RTMPS server and stream key available in Cloudflare's HoopCast Live input. Automatic recording and signed URL protection were configured. A short test stream must be performed before relying on the workflow. Phone-storage avoidance depends on XbotGo behavior.

This is a standalone branch deployment, not automatic GitHub CI/CD; the main branch is unchanged. Season stats are browser-local, and should be imported privately from the separate season JSON, using Backup > Merge season JSON. No cloud stats database has been created.
