# Google Form Workflow

Use this setup when clubs should submit announcement requests and you want to approve them before they appear in the app.

## Form Questions

Create a Google Form with these questions:

1. Club or department name
2. Announcement title
3. Announcement text
4. Event date
5. Event time or display label
6. Category
7. Priority

For category, use:

- General
- Performing arts
- Visual arts
- Athletics
- Academic
- Campus life
- Services

For priority, use blank for normal posts or `urgent` for campus-wide notices like cancellations, closures, or major room changes.

## Sheet Columns

Connect the form to a Google Sheet, then add or map columns so the published sheet has:

`type, status, board, date, label, title, body, category, tag, priority, submitted_by, updated`

Set `status` to `approved` when the post is ready to appear. Draft, pending, and blank status rows stay hidden unless you intentionally mark them approved.

Use `board` as `today`, `week`, `past`, or `auto`. If you use `auto`, the app uses the date to decide where the announcement belongs.

Set `type` to `announcement` for normal rows. You can also create one `meta` row and use the `updated` column to control the board's "last updated" message.
