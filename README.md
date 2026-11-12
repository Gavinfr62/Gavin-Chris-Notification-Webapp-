# Campus Today Board

A mobile-first weather and campus announcements prototype for Greensburg, PA.

Open `index.html` in a browser to preview it. For PWA behavior, serve the folder locally and open the local URL on a phone or browser.

## Daily Update Workflow

There are two ways to update announcements.

### Fast Prototype Update

1. Open `announcements.js`.
2. Edit the `daily`, `weekly`, and `archive` lists.
3. Update `updatedLabel`.
4. Save and publish/deploy the site again.

### Easier Admin Feed Update

Use a published CSV feed so the app can update announcements without changing code.

1. Copy the columns from `announcement-feed-template.csv` into a Google Sheet or similar spreadsheet.
2. Fill in rows using these columns: `type`, `status`, `board`, `date`, `label`, `title`, `body`, `category`, `tag`, `priority`, `submitted_by`, `updated`.
3. Publish/export the sheet as a CSV link.
4. Paste that CSV link into `config.js` as `announcementsFeedUrl`.
5. Deploy once. After that, editing the sheet updates the announcement board for users when they reload the app.

Only rows with `status` set to `approved`, `published`, or `live` appear in the app. This lets clubs submit announcements while you keep control over what gets published.

Use `priority` set to `urgent` for cancellations, closures, room changes, or other campus-wide notices that should appear first with an urgent badge.

Use `board` as `today`, `week`, `past`, or `auto`. If `board` is `auto`, the app uses the `date` column to place the announcement under Today, Week, or Past.

Optional: add one row with `type` set to `meta` and put a phrase like `Updated by Campus Life at 9:15 AM` in the `updated` column. The app will show that as the board update text.

For club submissions, see `google-form-workflow.md`.

Users only need to open the app. They will see live Greensburg weather and the current announcement lists.

## Announcement Format

Each announcement has a time or day, a title, and a short body. Daily announcements can also have a small tag like `Campus`, `Academic`, or `Today`.

Announcements can include a `category` so the app can label each item. Current categories are:

- `performing-arts`
- `visual-arts`
- `athletics`
- `academic`
- `campus-life`
- `student-services`
- `general`

Use `general` for campus-wide announcements such as class cancellations, closures, and major campus reminders.

## Demo Flow

1. Point out the live Greensburg weather panel.
2. Show rain, wind, sunset, and high/low.
3. Scroll through the next few hours.
4. Switch between Today, Week, and Past campus announcements.
5. Add an approved Sheet row and refresh the app to show the live update.

## Next Build Steps

- Add the real campus name and real announcement examples.
- Choose where the app will be hosted.
- Add app icons for installable PWA polish.
