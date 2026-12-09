# PRIME UC — Fixed storefront + admin

## Deploy
1. Replace the files in your GitHub repository with the contents of this project (keep the same folder structure).
2. In Vercel → Project → Settings → Environment Variables, set:
   - `ADMIN_PASSWORD` = a NEW strong password (do not reuse the password shared in chat)
   - `GITHUB_TOKEN` = fine-grained GitHub token limited to this repository, with **Contents: Read and write**
   - `GITHUB_REPO` = `owner/repository` (example: `vareup/uc`)
   - `GITHUB_BRANCH` = `main`
3. Redeploy the latest commit in Vercel.
4. Open `/admin.html`, enter the password, unlock, choose currency/prices, then Publish to GitHub.
5. Open the storefront and refresh after publishing.

## Notes
- `/api/config` reads `data/pricing.json` from GitHub. The storefront now shows a useful error if that read fails.
- Admin password is checked on Unlock and Publish.
- No visitor geolocation is used. One currency selected in Admin is shown to everyone.
- The package list includes 25K through 1M UC. Prices for tiers use the uploaded base tier ratios.
- Orders are WhatsApp order requests only; no payment gateway or automatic UC delivery.
- Do not commit secrets or put the GitHub token in browser code.
