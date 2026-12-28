# How to use the content DB (shoots, places, moods)

An internal tool for the manager, separate from the site. Address:
**https://proposal-photo-content.krasnaok.workers.dev**

## Daily work
1. Open the address, sign in with your username and password.
2. Tab **Shoots**: the filter **To sort** shows shoots without a place or mood. "Latest shoot" at the top is the newest shoot date in the base: galleries after it are still to add.
3. Click a row → the form on the left opens → fill in place and mood → **Save changes**.
   **Setting**: leave **Spot** when another couple could go to the same place (a park, a bridge, a viewpoint). Choose **Restaurant**, **At home**, **Boat** or **Venue** (a store, a hotel, a museum inside) when they could not. Filter "Setting" shows each group.
4. A new shoot: fill the form at the top (when nothing is selected) → **Add**. Paste the Pic-Time link as is: it gets cleaned and the name is filled in. Enter the date yourself.
5. **Pick examples for a client:** in the **Mood** row above the list tick what they asked for, for example **By the water** and **Skyline view**. The list keeps only the shoots that have every ticked mood; the number on a mood shows how many are left if you tick it too. **Clear moods** resets it. Open the galleries before you send them (a mood does not show how the photos look) and check that consent is "Yes, can publish".
6. **Download CSV** saves the current tab as a spreadsheet (opens in Excel / Google Sheets).

If two people edit the same shoot at once, the second one sees a warning with who changed it. Nothing is overwritten silently.

## Add a person or change a password
Ask Claude: "add a user to the content DB" (or run it yourself in Terminal on the Mac mini, in the project folder):

```bash
npm run content:user -- --remote <username> "<Name>"
```

Type the password twice (it is not shown). Changing a password signs that person out everywhere.

## If sign-in says "Too many wrong passwords"
Wait 15 minutes and try again.
