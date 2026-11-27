# Wedding tracker · Matrimonio Duncan & Ana Paula

A shared, bilingual (Español / English) spreadsheet for planning the wedding on August 14, 2027.
The page is hosted on GitHub Pages. The rows are stored in a Google Sheet that Ana owns, and the page reads and writes them through a small Google Apps Script. Anyone with the link **and the passcode** can view and edit. Nobody needs a GitHub or Google account.

## One-time setup (about 5 minutes)

1. **Create the Sheet.** In Google Sheets, create a blank spreadsheet called *Wedding tracker*.
   Go to **File > Import > Upload**, choose `starting-rows.csv`, and pick **Replace current sheet**.
   Rename the tab at the bottom to **Tracker** (exactly that).
2. **Add the script.** In the Sheet, open **Extensions > Apps Script**. Delete what's in `Code.gs`, paste in the contents of [`apps-script/Code.gs`](apps-script/Code.gs) and click **Save**.
3. **Set the passcode (optional).** In Apps Script, click the gear (**Project Settings**). Under **Script properties**, click **Add script property**. Set the name to `PASSCODE` and the value to the passcode you'll share with helpers. Save.
   Skip this step to have no passcode. Then anyone who has or finds the link can see, change and delete every row.
4. **Deploy.** Click **Deploy > New deployment**. Under the gear, choose **Web app**. Set *Execute as* to **Me** and *Who has access* to **Anyone**. Click **Deploy**, approve the permissions, and copy the **Web app URL**.
5. **Connect the page.** Paste that URL into [`config.js`](config.js), between the quotes.
6. **Share.** Send helpers the GitHub Pages link and the passcode.

If you change `Code.gs` later, use **Deploy > Manage deployments > Edit > New version** so the URL stays the same.

## How it works

- Edits save a moment after you stop typing. The page checks for other people's changes every 30 seconds.
- The Google Sheet is the source of truth. You can also edit it directly, or make a copy as a backup.
- The page code is public, like every GitHub Pages site. The data is not: the script only returns rows when the request carries the right passcode. To lock everyone out, change the `PASSCODE` property.
