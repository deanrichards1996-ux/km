# KNOWLEDGE Node Backend and PDF Stamping Service

This package moves the slow Records queue and PDF stamping workload out of Google Apps Script and into a normal Node.js backend.

## Division of labor

- Records Portal / Stamping Desk:
  - verifies Records personnel credentials;
  - shows pending documents from the Node backend;
  - sends the PDF stamping request to this backend;
  - receives a clean JSON result.

- Node PDF Stamping Backend:
  - reads the unified `Documents` sheet;
  - finds a document by tracking number;
  - downloads the source PDF from Drive;
  - stamps the requested pages;
  - uploads the stamped PDF back to Drive;
  - updates the unified `Documents` sheet and `RoutingLogs`;
  - notifies Records Workspace.

- Records Workspace:
  - emails the stamped copy to the submitting account and Division copy;
  - sorts the stamped file in Drive;
  - updates statistics, dashboards, highlights, LRP routing, and logs.

## Stamping rules supported

- `TOP_FIRST_PAGE`
  - stamps the first page only.

- `TOP_EVERY_PAGE`
  - stamps the beginning/top of every page.
  - recommended for Unified LRP package.

- `ACR_FIRST_AND_ADDITIONAL_DETAILS`
  - stamps page 1 and any `additionalDetailPages` supplied by the ACR generator.

- `CUSTOM_PAGES`
  - stamps only the page numbers listed in `customPages`.

## Why this is faster

Apps Script is convenient but slow for heavy PDF work. This service uses a normal backend runtime and `pdf-lib`, so PDF reading, stamping, and saving happen outside Apps Script. Apps Script remains useful for Sheets, Drive records, email routing, and logs.

## Endpoints

- `GET /health`
  - checks whether the backend environment is configured.

- `POST /stamp`
  - stamps a specific Drive PDF by `sourceFileId`.

- `POST /records/queue`
  - returns the latest pending Records documents from the unified `Documents` sheet.

- `POST /records/stamp`
  - finds a document by tracking number, stamps it, updates the sheet, logs the action, and calls Records Workspace.

## Environment variables

Copy `.env.example` and configure:

- `STAMPING_SERVICE_KEY`
- `GOOGLE_SERVICE_ACCOUNT_JSON`
- `MAIN_SPREADSHEET_ID`
- `DOCUMENTS_SHEET`
- `ROUTING_LOGS_SHEET`
- `STAMPED_OUTPUT_FOLDER_ID`
- `RECORDS_WORKSPACE_CALLBACK_URL`
- `RECORDS_WORKSPACE_CALLBACK_SECRET`

## Local test

```powershell
Set-Location "C:\Users\USER\Downloads\YFD-Development\KNOWLEDGE-PDF-STAMPING-SERVICE"
npm install
npm start
```

## Important security note

Do not publish service account JSON in frontend code, Cloudflare Pages static files, or Apps Script HTML. Keep it only as a backend environment variable.
