
"use client";

import { useEffect, useState, useRef } from "react";
import ReactMarkdown from "react-markdown";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

type HistoryItem = {
  id: string;
  paperText: string;
  summary: string;
  summaryType: string;
  date: string;
};

export default function Home() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [activeSection, setActiveSection] = useState("summariser");
  const [paperText, setPaperText] = useState("");
  const [summaryType, setSummaryType] = useState("Detailed Summary");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfFileName, setPdfFileName] = useState("");

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem("papersage-history");

      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch {
      console.error("Unable to load saved history.");
    }
  }, []);

  function saveHistory(updatedHistory: HistoryItem[]) {
    setHistory(updatedHistory);

    try {
      localStorage.setItem(
        "papersage-history",
        JSON.stringify(updatedHistory)
      );
    } catch {
      setError("Unable to save history in this browser.");
    }
  }

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Unable to copy the summary.");
    }
  }

  async function handlePDFUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setSummary("");
    setPdfFileName("");

    if (file.type !== "application/pdf") {
      setError("Please upload a valid PDF file.");
      event.target.value = "";
      return;
    }

    setPdfLoading(true);

    try {
      const arrayBuffer = await file.arrayBuffer();

      const pdf = await pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer),
      }).promise;

      let extractedText = "";

      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();

        const pageText = content.items
          .map((item) => {
            if ("str" in item) return item.str;
            return "";
          })
          .join(" ");

        extractedText += pageText + "\n\n";
      }

      extractedText = extractedText.trim();

      if (!extractedText) {
        throw new Error(
          "No readable text found. This PDF may contain scanned images."
        );
      }

      if (extractedText.length > 50000) {
        throw new Error(
          "This PDF contains more than 50,000 characters. Please use a shorter PDF."
        );
      }

      setPaperText(extractedText);
      setPdfFileName(file.name);
      setSummary("");
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to extract text from this PDF."
      );
    } finally {
      setPdfLoading(false);
      event.target.value = "";
    }
  }

  async function handleGenerateSummary() {
    setLoading(true);
    setError("");
    setSummary("");
    setCopied(false);

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: paperText,
          summaryType: summaryType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Something went wrong.");
      }

      setSummary(data.summary);

      const newItem: HistoryItem = {
        id: Date.now().toString(),
        paperText: paperText,
        summary: data.summary,
        summaryType: summaryType,
        date: new Date().toLocaleString(),
      };

      saveHistory([newItem, ...history]);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to generate summary. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  function openHistoryItem(item: HistoryItem) {
    setPaperText(item.paperText);
    setSummary(item.summary);
    setSummaryType(item.summaryType);
    setPdfFileName("");
    setError("");
    setCopied(false);
    setActiveSection("summariser");
  }

  function deleteHistoryItem(id: string) {
    const updatedHistory = history.filter((item) => item.id !== id);
    saveHistory(updatedHistory);
  }

  return (
    <div className="min-h-screen bg-[#F8F3EB] text-[#302A27] md:flex">

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-[#292522] text-white p-6 flex flex-col">
        <div className="mb-12">
          <h1 className="text-2xl font-bold tracking-wide">
            Paper<span className="text-[#E99B68]">Sage</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            AI Research Assistant
          </p>
        </div>

        <p className="text-xs uppercase tracking-widest text-gray-500 mb-4">
          Workspace
        </p>

        <nav className="space-y-3">
          <button
            onClick={() => setActiveSection("summariser")}
            className={`w-full text-left rounded-xl px-4 py-3 ${
              activeSection === "summariser"
                ? "bg-[#443A33] text-[#F2B184]"
                : "text-gray-300 hover:bg-[#443A33]"
            }`}
          >
            ✦ &nbsp; Summariser
          </button>

          <button
            onClick={() => setActiveSection("history")}
            className={`w-full text-left rounded-xl px-4 py-3 ${
              activeSection === "history"
                ? "bg-[#443A33] text-[#F2B184]"
                : "text-gray-300 hover:bg-[#443A33]"
            }`}
          >
            ◷ &nbsp; History
          </button>

          <button
            onClick={() => setActiveSection("about")}
            className={`w-full text-left rounded-xl px-4 py-3 ${
              activeSection === "about"
                ? "bg-[#443A33] text-[#F2B184]"
                : "text-gray-300 hover:bg-[#443A33]"
            }`}
          >
            ⓘ &nbsp; About
          </button>
        </nav>

        <div className="mt-auto pt-10">
          <div className="rounded-xl bg-[#39312B] p-4">
            <p className="text-sm font-semibold">Your AI Assistant</p>
            <p className="text-xs text-gray-400 mt-2">
              Turn complex research into clear insights.
            </p>
          </div>
          <p className="text-xs text-gray-500 mt-6">
            PaperSage © 2026
          </p>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="flex-1 p-5 md:p-10 lg:p-14">

        {/* Summariser Section */}
        {activeSection === "summariser" && (
          <>
            <header className="flex justify-between items-center mb-12">
              <div>
                <p className="text-sm text-[#A27C65]">
                  YOUR RESEARCH WORKSPACE
                </p>
                <h2 className="text-3xl font-bold mt-2">
                  Understand research,{" "}
                  <span className="text-[#C4774E]">better.</span>
                </h2>
                <p className="text-[#8B8179] mt-2">
                  Transform lengthy research papers into meaningful insights.
                </p>
              </div>

              <div className="hidden sm:flex items-center gap-2 bg-white rounded-full px-4 py-2 border border-[#E9DED2]">
                <span className="text-green-600">●</span>
                <span className="text-sm">AI Ready</span>
              </div>
            </header>

            <section className="bg-gradient-to-r from-[#EBD2BD] to-[#F4E6D8] rounded-3xl p-7 md:p-9 mb-8">
              <p className="text-sm text-[#956849] font-semibold">
                ✦ YOUR PERSONAL RESEARCH COMPANION
              </p>
              <h3 className="text-2xl md:text-3xl font-bold mt-3">
                Research made simpler.
              </h3>
              <p className="text-[#806C5D] mt-3 max-w-xl">
                Paste your research paper content or upload a PDF and let AI help you
                understand the important ideas, findings and conclusions.
              </p>
            </section>

            <section className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-[#EDE5DC]">
              <div className="flex justify-between items-center mb-5">
                <div>
                  <h3 className="text-xl font-bold">
                    Your research paper
                  </h3>
                  <p className="text-sm text-[#968A80] mt-1">
                    Paste your text or upload a research paper in PDF format.
                  </p>

                  {/* PDF Upload */}
                  <div className="mt-5">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,application/pdf"
                      onChange={handlePDFUpload}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={pdfLoading}
                      className="flex items-center gap-3 rounded-xl border border-dashed border-[#C4774E] bg-[#FCF7F1] px-5 py-4 text-sm font-semibold text-[#A95F3C] hover:bg-[#F4E6D8] transition disabled:opacity-50"
                    >
                      <span className="text-2xl">📂</span>
                      <span>
                        {pdfLoading
                          ? "Extracting PDF text..."
                          : "Upload Research Paper (PDF)"}
                      </span>
                    </button>

                    {pdfFileName && (
                      <p className="text-sm text-green-700 mt-3">
                        ✓ Uploaded: {pdfFileName}
                      </p>
                    )}
                  </div>
                </div>

                <span className="text-2xl">📄</span>
              </div>

              <textarea
                value={paperText}
                onChange={(e) => setPaperText(e.target.value)}
                placeholder="Paste your research paper content here..."
                maxLength={50000}
                className="w-full h-64 resize-y rounded-2xl border border-[#E8DED4] bg-[#FCFAF7] p-5 text-sm outline-none focus:border-[#C4774E] focus:ring-2 focus:ring-[#C4774E]/10"
              />

              <div className="flex justify-between text-xs text-[#A3978C] mt-3">
                <span>Maximum 50,000 characters</span>
                <span>
                  {paperText.length.toLocaleString()} / 50,000
                </span>
              </div>

              <div className="mt-7">
                <label className="block text-sm font-semibold mb-3">
                  Summary style
                </label>
                <select
                  value={summaryType}
                  onChange={(e) => setSummaryType(e.target.value)}
                  className="w-full md:w-72 rounded-xl border border-[#E8DED4] bg-[#FCFAF7] px-4 py-3 text-sm outline-none focus:border-[#C4774E]"
                >
                  <option>Detailed Summary</option>
                  <option>Short Summary</option>
                  <option>Key Findings</option>
                </select>
              </div>

              <button
                onClick={handleGenerateSummary}
                disabled={!paperText.trim() || loading || pdfLoading}
                className="mt-7 w-full md:w-auto rounded-xl bg-[#C4774E] px-8 py-4 font-semibold text-white shadow-md transition hover:bg-[#A95F3C] disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? "Generating Summary..." : "✦ Generate Summary"}
              </button>
            </section>

            {loading && (
              <div className="mt-8 bg-white rounded-2xl p-6 border border-[#EDE5DC]">
                <p className="text-[#C4774E] font-semibold">
                  ✦ Gemini is analysing your research paper...
                </p>
                <p className="text-sm text-[#968A80] mt-2">
                  Please wait while your summary is being generated.
                </p>
              </div>
            )}

            {error && (
              <div className="mt-8 bg-red-50 border border-red-200 rounded-2xl p-5">
                <p className="font-semibold text-red-700">
                  Something went wrong
                </p>
                <p className="text-sm text-red-600 mt-2">{error}</p>
              </div>
            )}

            {summary && (
              <section className="mt-8 bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-[#EDE5DC]">
                <p className="text-sm font-semibold text-[#C4774E]">
                  ✦ AI GENERATED RESULT
                </p>

                <h3 className="text-2xl font-bold mt-2">
                  Your Research Summary
                </h3>

                <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
                  <p className="text-sm text-[#968A80]">
                    Summary style: {summaryType}
                  </p>

                  <button
                    onClick={handleCopySummary}
                    className="rounded-xl border border-[#E8DED4] bg-[#FCFAF7] px-5 py-2.5 text-sm font-semibold text-[#A95F3C] hover:bg-[#F4E6D8] transition"
                  >
                    {copied ? "✓ Copied!" : "📋 Copy Summary"}
                  </button>
                </div>

                {/* Formatted Markdown Summary */}
                <div className="mt-6 text-sm leading-7 text-[#504740]">
                  <ReactMarkdown
                    components={{
                      h2: ({ children }) => (
                        <h2 className="text-xl font-bold text-[#302A27] mt-7 mb-3">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="text-lg font-bold text-[#302A27] mt-5 mb-2">
                          {children}
                        </h3>
                      ),
                      p: ({ children }) => (
                        <p className="mb-4">{children}</p>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-bold text-[#A95F3C]">
                          {children}
                        </strong>
                      ),
                      ul: ({ children }) => (
                        <ul className="list-disc pl-6 mb-5 space-y-2">
                          {children}
                        </ul>
                      ),
                      ol: ({ children }) => (
                        <ol className="list-decimal pl-6 mb-5 space-y-2">
                          {children}
                        </ol>
                      ),
                      li: ({ children }) => (
                        <li className="pl-1">{children}</li>
                      ),
                    }}
                  >
                    {summary}
                  </ReactMarkdown>
                </div>
              </section>
            )}

            <section className="mt-10">
              <h3 className="text-lg font-bold mb-5">
                What you will get
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  ["📝", "Research Summary", "Understand the paper in less time."],
                  ["💡", "Key Findings", "Discover the important results."],
                  ["🔬", "Methodology", "Understand the research approach."],
                  ["🎯", "Conclusion", "Identify the main takeaways."],
                ].map(([icon, title, description]) => (
                  <div
                    key={title}
                    className="bg-white border border-[#EDE5DC] rounded-2xl p-5"
                  >
                    <span className="text-2xl">{icon}</span>
                    <h4 className="font-bold mt-4">{title}</h4>
                    <p className="text-sm text-[#968A80] mt-2">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* History Section */}
        {activeSection === "history" && (
          <section>
            <p className="text-sm text-[#A27C65]">
              YOUR SAVED RESEARCH
            </p>
            <h2 className="text-3xl font-bold mt-2">
              Summary History
            </h2>
            <p className="text-[#8B8179] mt-2 mb-8">
              Revisit your previously generated research summaries.
            </p>

            {history.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-[#EDE5DC]">
                <span className="text-5xl">📚</span>
                <h3 className="text-xl font-bold mt-5">
                  No history yet
                </h3>
                <p className="text-sm text-[#968A80] mt-2">
                  Your generated summaries will appear here.
                </p>
                <button
                  onClick={() => setActiveSection("summariser")}
                  className="mt-6 rounded-xl bg-[#C4774E] px-6 py-3 text-white font-semibold hover:bg-[#A95F3C]"
                >
                  Create a Summary
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl p-6 border border-[#EDE5DC] shadow-sm"
                  >
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-lg">
                          {item.summaryType}
                        </h3>
                        <p className="text-xs text-[#A3978C] mt-2">
                          {item.date}
                        </p>
                      </div>

                      <span className="text-sm text-[#C4774E] bg-[#F8F0E9] rounded-full px-3 py-1 h-fit">
                        Saved Summary
                      </span>
                    </div>

                    <p className="text-sm text-[#6F6259] mt-4 line-clamp-3 whitespace-pre-wrap">
                      {item.summary}
                    </p>

                    <div className="flex flex-wrap gap-3 mt-5">
                      <button
                        onClick={() => openHistoryItem(item)}
                        className="rounded-xl bg-[#C4774E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#A95F3C]"
                      >
                        Open Summary
                      </button>

                      <button
                        onClick={() => deleteHistoryItem(item.id)}
                        className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* About Section */}
        {activeSection === "about" && (
          <section>
            <p className="text-sm text-[#A27C65]">
              GET TO KNOW PAPERSAGE
            </p>
            <h2 className="text-3xl font-bold mt-2">
              About PaperSage
            </h2>
            <p className="text-[#8B8179] mt-2 mb-8">
              Your AI-powered research paper companion.
            </p>

            <div className="bg-white rounded-3xl p-7 md:p-9 border border-[#EDE5DC] shadow-sm">
              <h3 className="text-2xl font-bold">
                Making research easier to understand.
              </h3>
              <p className="text-[#6F6259] leading-7 mt-4">
                PaperSage is an AI research paper summariser designed to
                help students and researchers understand lengthy academic
                papers more easily. It uses Google's Gemini AI to transform
                research text into clear and useful summaries.
              </p>

              <h3 className="text-lg font-bold mt-8">
                What PaperSage offers
              </h3>

              <ul className="space-y-3 mt-4 text-sm text-[#6F6259]">
                <li>📝 Detailed research paper summaries</li>
                <li>⚡ Short and simple summaries</li>
                <li>💡 Extraction of important findings</li>
                <li>📋 Copy summaries easily</li>
                <li>◷ Save and revisit previous summaries</li>
                <li>📄 Upload research papers in PDF format</li>
              </ul>

              <div className="mt-8 rounded-2xl bg-[#F8F0E9] p-5">
                <p className="font-semibold text-[#A95F3C]">
                  Powered by Google Gemini AI
                </p>
                <p className="text-sm text-[#806C5D] mt-2">
                  Designed to make academic research more accessible
                  and easier to understand.
                </p>
              </div>
            </div>
          </section>
        )}

        <footer className="text-center text-xs text-[#A3978C] mt-12">
          Made for curious minds. Powered by AI.
        </footer>
      </main>
    </div>
  );
}
