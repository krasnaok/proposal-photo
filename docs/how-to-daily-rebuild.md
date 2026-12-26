# How to turn on the daily rebuild of the live site

The live site is built once and then stays the same until the next change. A daily rebuild lets things that
depend on the date change by themselves: seasonal articles on the home page and the "behind the camera" years.
The code is ready (`scheduled()` in `worker/index.js`, every day at 5:10 UTC). It needs one address from Cloudflare.
Do this once, after the new version is on `main`. About 3 minutes.

1. Open **dash.cloudflare.com → Workers & Pages → proposal-photo → Settings → Builds → Deploy Hooks**.
2. Click **Create** (or **Add**). Name: `daily-rebuild`. Branch: `main`. Save.
3. Copy the address Cloudflare shows. Don't send it to anyone: whoever has it can start builds.
4. On the same **Settings** page open **Variables and Secrets → Add**. Type: **Secret**. Name: `DEPLOY_HOOK_URL`. Value: the address you copied. Save.

Check the next morning: **Workers & Pages → proposal-photo → Deployments** shows a new build made at night.

If the address leaks: delete the hook in **Deploy Hooks** (the old address stops working at once), create a new one and replace the secret.

Source: [Cloudflare Deploy Hooks](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/).
