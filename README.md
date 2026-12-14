# 📚 PaperSage – AI Research Paper Summariser

**PaperSage** is an AI-powered research paper summarisation application that helps users understand academic papers more easily. It uses Google's Gemini API to generate clear and structured summaries from research paper text or uploaded PDF documents.

The application is designed to save time, simplify lengthy academic content, and help users identify important ideas, findings, and conclusions.

## 🌐 Live Demo

**Try PaperSage here:** https://papersage-deployment.vercel.app/

## ✨ Features

- **AI-Powered Summarisation:** Generates research paper summaries using Google's Gemini API.
- **PDF Upload:** Upload research papers in PDF format directly from your computer.
- **Automatic Text Extraction:** Extracts readable text from uploaded PDF documents.
- **Multiple Summary Styles:** Choose from three summarisation options:
  - Detailed Summary
  - Short Summary
  - Key Findings
- **Copy Summary:** Copy generated summaries for easy use.
- **Summary History:** Automatically saves previous summaries in browser storage.
- **View and Delete History:** Revisit or remove previously generated summaries.
- **User-Friendly Interface:** Clean and organised interface with simple navigation.

## 🛠️ Technologies Used

- **Next.js** – React framework for the application.
- **React** – User interface development.
- **TypeScript** – Type-safe application development.
- **Tailwind CSS** – Styling and responsive design.
- **Google Gemini API** – AI-powered research paper summarisation.
- **PDF.js (`pdfjs-dist`)** – PDF text extraction.
- **React Markdown** – Rendering formatted AI-generated summaries.
- **Browser Local Storage** – Saving summary history locally.

## 🚀 Getting Started

Follow these steps to run PaperSage on your local computer.

### Prerequisites

- Node.js and npm installed.
- A Google Gemini API key.

### 1. Clone the Repository

```bash
git clone https://github.com/pavithrakm2004-git/PaperSage.git
```

### 2. Navigate to the Project Folder

```bash
cd PaperSage
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure the Gemini API Key

Create a `.env.local` file in the root directory of the project and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
```

Replace `your_api_key_here` with your actual Gemini API key.

**Important:** Never commit or share your API key. The `.env.local` file is excluded from Git using `.gitignore`.

### 5. Run the Development Server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## 📖 How to Use

1. Open the PaperSage application.
2. Paste your research paper text or upload a PDF document.
3. Select the preferred summary style:
   - Detailed Summary
   - Short Summary
   - Key Findings
4. Click **Generate Summary**.
5. View the AI-generated summary.
6. Copy the summary or access it later through the History section.

## 📂 Project Structure

```text
PaperSage/
├── app/
│   ├── api/
│   │   └── summarize/
│   │       └── route.ts
│   ├── page.tsx
│   ├── layout.tsx
│   └── globals.css
├── public/
│   └── pdf.worker.min.mjs
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── next.config.ts
```

## 📜 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Starts the development server. |
| `npm run build` | Creates a production build. |
| `npm run start` | Runs the production server. |
| `npm run lint` | Runs ESLint checks. |

## ⚠️ Limitations

- PDF extraction works with PDFs containing selectable, readable text. Scanned image-only PDFs may not produce extractable text.
- The application supports PDF text extraction up to the configured 50,000-character limit.
- Summary history is stored in the browser's local storage and is not synchronised across devices.
- Generated summaries should be checked against the original research paper for accuracy.

## 🔮 Future Improvements

- Support for additional document formats.
- Improved handling of scanned PDFs using OCR.
- More advanced summarisation options.
- Export summaries as PDF or Word documents.
- Cloud-based history and user authentication.

## 👩‍💻 Author

Developed as an AI-powered research paper summarisation project.

**GitHub Repository:** https://github.com/pavithrakm2004-git/PaperSage

---

**PaperSage – Making Research Papers Easier to Understand.**