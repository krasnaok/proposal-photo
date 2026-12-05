# How to: analytics data (Google Analytics + Search Console)

Set up 2026-12-04. Read-only. Runs on the Mac mini.

## What happens by itself
- Every Monday at 9:00 the Mac mini saves last week's numbers to `private/analytics/<date>.md` (and `.json`): visitors, sessions, key events (inquiries), channels, landing pages, Search Console clicks, impressions, positions and top queries. Compared with the previous week and the same week last year.
- Ask Claude "what changed in analytics?" or "how did the change on X affect traffic?" — it reads these files and can also query Google Analytics directly (MCP server `analytics-mcp`).

## Caution: "key events" on the old site are not inquiries
In GA4 the old site's key events are `first_visit`, `scroll` and `click` (outbound clicks, mostly to Instagram/TikTok/YouTube). There is no inquiry event, so GA4 cannot count inquiries before launch. Real inquiry numbers come from the owner's email/CRM. On the new site `generate_lead` (/thanks/) must become the only key event (TODO phase 6).

## How access works
- Google Cloud project `proposal-photo-analytics` (owner's Google account).
- A read-only robot account `ga-reader@proposal-photo-analytics.iam.gserviceaccount.com`:
  Viewer in Google Analytics (property `proposal.photo`, 430205065), Restricted user in Search Console (`sc-domain:proposal.photo`).
- The Mac mini signs in as the owner and acts as the robot (Google blocks direct Analytics access for the gcloud app).

## If the data stops coming
Usually the Google sign-in expired. In Claude, say "re-login Google Analytics". Or do it yourself:
1. On the Mac mini, open Terminal and run:
   `gcloud auth application-default login --no-launch-browser --impersonate-service-account=ga-reader@proposal-photo-analytics.iam.gserviceaccount.com --scopes="https://www.googleapis.com/auth/analytics.readonly,https://www.googleapis.com/auth/cloud-platform,https://www.googleapis.com/auth/webmasters.readonly"`
2. Open the link it prints, sign in, click Allow.
3. Copy the code, paste it into Terminal, press Enter.

Check the last run: `private/analytics/run.log`.

## To turn it off
- Weekly job: `launchctl unload ~/Library/LaunchAgents/photo.proposal.analytics-weekly.plist`
- Access: remove the robot email in Google Analytics (Admin → Property access management) and Search Console (Settings → Users and permissions).
