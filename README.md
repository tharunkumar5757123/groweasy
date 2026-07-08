# GrowEasy AI CSV Importer

MERN stack assignment project for importing messy lead CSV files into GrowEasy CRM format.

## Tech Stack

**Frontend**
- React.js with Vite
- Tailwind CSS
- Axios
- PapaParse for CSV preview
- React Dropzone for drag and drop upload
- React Router

**Backend**
- Node.js
- Express.js
- Multer for file upload
- csv-parser for CSV parsing
- Groq API for AI extraction
- dotenv
- CORS

**Optional Database**
- MongoDB
- Mongoose

## Project Structure

```txt
groweasy-ai-importer/
client/
  src/
    components/
      Upload.jsx
      PreviewTable.jsx
      ResultTable.jsx
      Loader.jsx
      Navbar.jsx
    pages/
      Home.jsx
    services/
      api.js
    App.jsx
    main.jsx

server/
  controllers/
    uploadController.js
  routes/
    uploadRoutes.js
  services/
    groqService.js
    csvService.js
    validationService.js
    fallbackService.js
    importHistoryService.js
  middleware/
    upload.js
  server.js
  package.json
  .env.example
```

## Setup

```bash
npm install
```

Create env files:

```bash
copy server\.env.example server\.env
copy client\.env.local.example client\.env.local
```

Add your Groq API key in `server/.env`:

```env
GROQ_API_KEY=your_key_here
```

If `GROQ_API_KEY` is empty, the backend uses a local fallback extractor so the app still works for demo/testing.

## Run

```bash
npm run dev
```

Frontend: `http://localhost:3000`

Backend: `http://localhost:4000`

## API

### Upload CSV

`POST /api/upload`

Form data:

```txt
file: sample.csv
```

Response:

```json
{
  "success": true,
  "totalImported": 25,
  "totalSkipped": 2,
  "records": [
    {
      "name": "John Doe",
      "email": "john@gmail.com",
      "mobile_without_country_code": "9876543210",
      "city": "Mumbai",
      "crm_status": "GOOD_LEAD_FOLLOW_UP"
    }
  ],
  "skipped": [
    {
      "reason": "No email and mobile"
    }
  ]
}
```

## Application Flow

```txt
React App
  Upload CSV
  Preview Table
  Confirm Import
  Axios POST
Express API
  Parse CSV
  Batch Records
  Groq AI
  Extract CRM Fields
  Return JSON
React Result Table
```

## Validate

```bash
npm run build
npm test
```

Use `sample-data/messy-leads.csv` for a quick local test.
