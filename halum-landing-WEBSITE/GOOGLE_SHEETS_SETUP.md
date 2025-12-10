# Google Sheets Integration Setup Guide

This guide will help you connect the Halum landing page sign-up form to your Google Sheets document.

## Prerequisites

- Your Google Sheets document: https://docs.google.com/spreadsheets/d/1WpJmzqL6eNQmMeulzoNdd04SpkyVPQgkOaQTXVNUuq8/edit?gid=0#gid=0
- Google account with access to the sheet

## Step 1: Prepare Your Google Sheet

1. Open your Google Sheet
2. Make sure the first row has these headers:
   - Column A: `Timestamp`
   - Column B: `Email`
   - Column C: `Status` (optional)

## Step 2: Create Google Apps Script

1. In your Google Sheet, click **Extensions** → **Apps Script**
2. Delete any existing code in the editor
3. Paste the following script:

```javascript
function doPost(e) {
  try {
    // Get the active spreadsheet
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // Parse the incoming data
    const data = JSON.parse(e.postData.contents);
    
    // Extract email and timestamp
    const email = data.email;
    const timestamp = data.timestamp || new Date().toISOString();
    
    // Append a new row with the data
    sheet.appendRow([timestamp, email, 'New']);
    
    // Return success response
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    // Return error response
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  return ContentService
    .createTextOutput('Halum Sign-up API is running')
    .setMimeType(ContentService.MimeType.TEXT);
}
```

4. Click **Save** (💾 icon) and name your project (e.g., "Halum Sign-up Handler")

## Step 3: Deploy as Web App

1. Click **Deploy** → **New deployment**
2. Click the gear icon ⚙️ next to "Select type"
3. Choose **Web app**
4. Configure the deployment:
   - **Description**: "Halum landing page sign-up"
   - **Execute as**: Me (your email)
   - **Who has access**: Anyone
5. Click **Deploy**
6. **Important**: You'll need to authorize the script:
   - Click **Authorize access**
   - Choose your Google account
   - Click **Advanced** → **Go to [Project Name] (unsafe)**
   - Click **Allow**
7. **Copy the Web App URL** - it will look like:
   ```
   https://script.google.com/macros/s/AKfycby.../exec
   ```

## Step 4: Update Landing Page Configuration

1. Open `src/components/SignUpCTA.tsx`
2. Find this line near the top:
   ```typescript
   const GOOGLE_SHEETS_URL = 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE';
   ```
3. Replace `'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE'` with your Web App URL (in quotes)
4. Save the file

## Step 5: Test the Integration

1. Start your development server:
   ```bash
   npm run dev
   ```
2. Open the landing page in your browser
3. Scroll to the sign-up section
4. Enter a test email and submit
5. Check your Google Sheet - you should see a new row with:
   - Timestamp
   - Email address
   - Status: "New"

## Troubleshooting

### Form submits but no data appears in sheet

- Make sure you deployed the script as "Anyone" can access
- Check that the Web App URL is correct in `SignUpCTA.tsx`
- Verify the sheet has the correct headers in row 1

### "Authorization required" error

- Re-deploy the script and go through authorization again
- Make sure "Execute as: Me" is selected

### CORS errors in browser console

- This is expected with `mode: 'no-cors'` - the form will still work
- The script runs successfully even if you can't read the response

## Optional: Email Notifications

To get notified when someone signs up, add this to your Apps Script:

```javascript
function doPost(e) {
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    const data = JSON.parse(e.postData.contents);
    const email = data.email;
    const timestamp = data.timestamp || new Date().toISOString();
    
    sheet.appendRow([timestamp, email, 'New']);
    
    // Send email notification
    MailApp.sendEmail({
      to: 'your-email@example.com',
      subject: 'New Halum Sign-up!',
      body: `New sign-up: ${email} at ${timestamp}`
    });
    
    return ContentService
      .createTextOutput(JSON.stringify({ success: true }))
      .setMimeType(ContentService.MimeType.JSON);
      
  } catch (error) {
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
```

Replace `'your-email@example.com'` with your actual email address.

## Next Steps

Once the integration is working:
1. Monitor your Google Sheet for new sign-ups
2. Consider setting up automated email campaigns
3. Export the list when you're ready to launch Halum
