# How to get inquiries in Telegram

Every form inquiry will also arrive as a Telegram message. Takes about 5 minutes.
Works right away — no need to wait for the domain move.

## 1. Create the bot
1. In Telegram, open **@BotFather** (blue check mark).
2. Send `/newbot`.
3. Name: e.g. `Proposal.Photo inquiries`.
4. Username: must end with `bot`, e.g. `proposalphoto_inquiries_bot`.
5. BotFather replies with a **token** (looks like `123456789:AAH...`). Keep it private — don't send it in chats or emails. You'll paste it into Cloudflare in step 3.

## 2. Choose where messages go
**Just you:** open your new bot and press **Start** (or send any message).

**A group (you + team):** create a group, add the bot to it, send any message in the group.

**Find the chat id** (a number, not secret):
1. In your browser, open `https://api.telegram.org/bot<TOKEN>/getUpdates` — replace `<TOKEN>` with your token.
2. Find `"chat":{"id":` — the number after it is the chat id. For a group it starts with a minus, e.g. `-1001234567890` (keep the minus).
3. Empty result (`"result":[]`)? Send one more message to the bot / group and refresh.

## 3. Add to Cloudflare
Cloudflare → **Workers & Pages** → **proposal-photo** → **Settings** → **Variables and Secrets** → **Add**:

| Type | Name | Value |
|---|---|---|
| **Secret** | `TELEGRAM_BOT_TOKEN` | the token from step 1 |
| Text | `TELEGRAM_CHAT_ID` | the chat id from step 2 (several: comma-separated) |

Press **Deploy**. Then send a test inquiry from the draft site — the message should arrive within seconds.

## If messages stop
- Check the Worker logs: Cloudflare → Workers → proposal-photo → **Observability**, search "Telegram".
- Bot removed from the group or blocked → add it back / press Start again.
- Token leaked → in @BotFather: `/revoke`, then put the new token into Cloudflare.
- Inquiries are still saved in the database and emailed even if Telegram fails.
