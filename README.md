# PRIME UC Admin Store

Deploy this project to Vercel (not GitHub Pages). Add Environment Variables:
- ADMIN_PASSWORD = choose a NEW strong password; do not reuse the password sent in chat
- GITHUB_TOKEN = fine-grained GitHub token with Contents read/write permission for this repository only
- GITHUB_REPO = owner/repository
- GITHUB_BRANCH = main

The token stays server-side in `/api/config.js`; never place it in browser code. Admin page: `/admin.html` or `/admin`.

Admin-selected active currency is the only currency displayed to all visitors; no geolocation. Regional 25K price updates scale all member currencies proportionally, preserving existing relative ratios. Individual currency price overrides are available. Package prices scale by the original PUBG tier ratios and include 1M UC. WhatsApp order omits username/customer name and ends: "Please confirm availability and payment details." Manual price offer is optional.

Orders are WhatsApp requests only; no payment processing or automatic UC delivery.
