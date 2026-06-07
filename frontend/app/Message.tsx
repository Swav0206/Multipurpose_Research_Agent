import { useState } from "react";

type Props = {
  role: string;
  content: string;
  plan?: string;
  research?: string;
  review?: string;
};

// A lightweight custom markdown parser to render beautiful agent notes
function formatText(text: string) {
  if (!text) return null;

  const lines = text.split("\n");
  let inList = false;
  let inCode = false;

  return lines.map((line, i) => {
    // Code block check
    if (line.trim().startsWith("```")) {
      inCode = !inCode;
      return null; // Skip wrapper line
    }

    if (inCode) {
      return (
        <pre key={i} className="bg-slate-900/60 p-3 rounded-lg border border-slate-700/50 text-xs font-mono my-2 text-indigo-200 overflow-x-auto">
          <code>{line}</code>
        </pre>
      );
    }

    // Headers
    if (line.startsWith("### ")) {
      return <h4 key={i} className="text-base font-bold text-indigo-300 mt-4 mb-2">{line.replace("### ", "")}</h4>;
    }
    if (line.startsWith("## ")) {
      return <h3 key={i} className="text-lg font-bold text-indigo-400 mt-5 mb-2">{line.replace("## ", "")}</h3>;
    }
    if (line.startsWith("# ")) {
      return <h2 key={i} className="text-xl font-black text-indigo-500 mt-6 mb-3">{line.replace("# ", "")}</h2>;
    }

    // Bullet points
    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
      const cleanLine = line.trim().replace(/^[-*]\s+/, "");
      return (
        <ul key={i} className="list-disc pl-5 my-1 text-gray-300 text-sm md:text-base">
          <li>{parseInlineBold(cleanLine)}</li>
        </ul>
      );
    }

    // Numbered list
    const numListRegex = /^\d+\.\s+/;
    if (numListRegex.test(line.trim())) {
      const cleanLine = line.trim().replace(numListRegex, "");
      return (
        <ol key={i} className="list-decimal pl-5 my-1 text-gray-300 text-sm md:text-base">
          <li>{parseInlineBold(cleanLine)}</li>
        </ol>
      );
    }

    // Normal paragraph
    if (line.trim() === "") {
      return <div key={i} className="h-2"></div>;
    }

    return (
      <p key={i} className="text-gray-300 text-sm md:text-base leading-relaxed my-1">
        {parseInlineBold(line)}
      </p>
    );
  });
}

function parseInlineBold(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/);
  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}

export default function Message({ role, content, plan, research, review }: Props) {
  const [activeTab, setActiveTab] = useState<"report" | "plan" | "research" | "critic">("report");

  if (role === "user") {
    return (
      <div className="flex justify-end mb-6">
        <div className="max-w-[80%] glass-card rounded-2xl px-5 py-3 border-l-4 border-indigo-500 bg-indigo-950/20 text-gray-100 shadow-md">
          <div className="text-[10px] text-indigo-400 font-bold tracking-wider uppercase mb-1">Your Query</div>
          <p className="text-sm md:text-base font-medium">{content}</p>
        </div>
      </div>
    );
  }

  // Check if we have multi-agent data
  const hasAgentData = plan || research || review;

  const handleDownloadPDF = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;

    const printHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Research Swarm Report</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;900&display=swap" rel="stylesheet">
        <style>
          body {
            font-family: 'Inter', sans-serif;
            color: #0f172a;
            line-height: 1.6;
            margin: 40px;
            padding: 0;
            background: #ffffff;
          }
          h1, h2, h3, h4 {
            color: #0f172a;
            font-weight: 800;
            margin-top: 24px;
            margin-bottom: 12px;
          }
          h1 {
            font-size: 26px;
            border-bottom: 2px solid #e2e8f0;
            padding-bottom: 12px;
            margin-bottom: 24px;
            color: #4f46e5;
          }
          h2 {
            font-size: 18px;
            border-bottom: 1px solid #e2e8f0;
            padding-bottom: 8px;
            margin-top: 32px;
            color: #1e1b4b;
          }
          h3 { font-size: 15px; color: #4f46e5; margin-top: 18px; }
          h4 { font-size: 13px; color: #475569; margin-top: 14px; }
          p { margin-bottom: 12px; font-size: 13.5px; color: #334155; }
          ul, ol { margin-bottom: 12px; padding-left: 20px; font-size: 13.5px; color: #334155; }
          li { margin-bottom: 4px; }
          strong { font-weight: 700; color: #0f172a; }
          .page-break { page-break-before: always; }
          .section { margin-bottom: 30px; }
          .header-meta {
            font-size: 11px;
            color: #64748b;
            margin-top: -16px;
            margin-bottom: 32px;
          }
          pre {
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 10px;
            border-radius: 6px;
            font-size: 11px;
            font-family: monospace;
            overflow-x: auto;
            white-space: pre-wrap;
          }
        </style>
      </head>
      <body>
        <h1>Research Swarm Report</h1>
        <div class="header-meta">Generated via Multi-Agent Swarm Workspace on ${new Date().toLocaleDateString()}</div>
        
        <div class="section">
          <h2>1. Executive Report</h2>
          ${markdownToHtml(content)}
        </div>
        
        ${plan ? `
        <div class="section page-break">
          <h2>2. Swarm Action Plan</h2>
          ${markdownToHtml(plan)}
        </div>
        ` : ""}
        
        ${research ? `
        <div class="section page-break">
          <h2>3. Web Search Notes</h2>
          ${markdownToHtml(research)}
        </div>
        ` : ""}
        
        ${review ? `
        <div class="section page-break">
          <h2>4. Quality Review Audit</h2>
          ${markdownToHtml(review)}
        </div>
        ` : ""}
        
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printHtml);
    printWindow.document.close();
  };

  return (
    <div className="mb-8 animate-fade-in">
      <div className="glass-panel rounded-2xl overflow-hidden border border-[rgba(255,255,255,0.08)] shadow-xl">
        
        {/* Agent Card Header */}
        <div className="px-5 py-4 border-b border-[rgba(255,255,255,0.05)] bg-slate-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-gray-100 tracking-tight">Research Assistant</h3>
              <p className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Analysis Completed
              </p>
            </div>
          </div>
          {hasAgentData && (
            <button
              onClick={handleDownloadPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-bold bg-indigo-600 hover:bg-indigo-500 text-white transition-all active:scale-95 cursor-pointer shadow-md shadow-indigo-600/10 border border-indigo-500/20"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Export PDF
            </button>
          )}
        </div>

        {/* Tab Buttons (Only shown if we have multi-agent data) */}
        {hasAgentData && (
          <div className="flex border-b border-[rgba(255,255,255,0.05)] bg-slate-950/20 overflow-x-auto">
            <button
              onClick={() => setActiveTab("report")}
              className={`flex-1 py-3 px-4 text-xs md:text-sm font-bold border-b-2 flex items-center justify-center gap-2 transition-all duration-300 ${
                activeTab === "report"
                  ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-slate-800/20"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Report
            </button>

            <button
              onClick={() => setActiveTab("plan")}
              className={`flex-1 py-3 px-4 text-xs md:text-sm font-bold border-b-2 flex items-center justify-center gap-2 transition-all duration-300 ${
                activeTab === "plan"
                  ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-slate-800/20"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
              </svg>
              Planner
            </button>

            <button
              onClick={() => setActiveTab("research")}
              className={`flex-1 py-3 px-4 text-xs md:text-sm font-bold border-b-2 flex items-center justify-center gap-2 transition-all duration-300 ${
                activeTab === "research"
                  ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-slate-800/20"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Researcher
            </button>

            <button
              onClick={() => setActiveTab("critic")}
              className={`flex-1 py-3 px-4 text-xs md:text-sm font-bold border-b-2 flex items-center justify-center gap-2 transition-all duration-300 ${
                activeTab === "critic"
                  ? "border-indigo-500 text-indigo-400 bg-indigo-500/5"
                  : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-slate-800/20"
              }`}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Critic
            </button>
          </div>
        )}

        {/* Tab Content Display */}
        <div className="p-6 overflow-y-auto max-h-[500px] bg-slate-900/10">
          {!hasAgentData && (
            <div className="prose prose-invert max-w-none">
              {formatText(content)}
            </div>
          )}

          {hasAgentData && activeTab === "report" && (
            <div className="prose prose-invert max-w-none">
              <div className="text-xs text-indigo-400/80 font-semibold tracking-widest uppercase mb-3 border-b border-indigo-500/10 pb-1">Final Writer Report</div>
              {formatText(content)}
            </div>
          )}

          {hasAgentData && activeTab === "plan" && (
            <div className="prose prose-invert max-w-none">
              <div className="text-xs text-amber-400/80 font-semibold tracking-widest uppercase mb-3 border-b border-amber-500/10 pb-1">Planner Agent Task Breakdown</div>
              {formatText(plan || "No tasks planned.")}
            </div>
          )}

          {hasAgentData && activeTab === "research" && (
            <div className="prose prose-invert max-w-none">
              <div className="text-xs text-cyan-400/80 font-semibold tracking-widest uppercase mb-3 border-b border-cyan-500/10 pb-1">Researcher Agent Search Notes</div>
              {formatText(research || "No research notes compiled.")}
            </div>
          )}

          {hasAgentData && activeTab === "critic" && (
            <div className="prose prose-invert max-w-none">
              <div className="text-xs text-emerald-400/80 font-semibold tracking-widest uppercase mb-3 border-b border-emerald-500/10 pb-1">Critic Agent Quality Review</div>
              {formatText(review || "No criticisms generated.")}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function markdownToHtml(text: string): string {
  if (!text) return "";
  
  // Escape HTML tags first
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Bold
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

  // Headers
  html = html.replace(/^### (.*)$/gm, "<h4>$1</h4>");
  html = html.replace(/^## (.*)$/gm, "<h3>$1</h3>");
  html = html.replace(/^# (.*)$/gm, "<h2>$1</h2>");

  // Bullet points, numbered lists, and code blocks
  const lines = html.split("\n");
  let inUl = false;
  let inOl = false;
  let inCode = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Code blocks
    if (line.startsWith("```")) {
      inCode = !inCode;
      if (inCode) {
        lines[i] = "<pre><code>";
      } else {
        lines[i] = "</code></pre>";
      }
      continue;
    }
    
    if (inCode) {
      continue;
    }

    if (line.startsWith("- ") || line.startsWith("* ")) {
      if (inOl) {
        lines[i - 1] += "</ol>";
        inOl = false;
      }
      const cleanLine = line.replace(/^[-*]\s+/, "");
      if (!inUl) {
        lines[i] = "<ul><li>" + cleanLine + "</li>";
        inUl = true;
      } else {
        lines[i] = "<li>" + cleanLine + "</li>";
      }
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) {
        lines[i - 1] += "</ul>";
        inUl = false;
      }
      const cleanLine = line.replace(/^\d+\.\s+/, "");
      if (!inOl) {
        lines[i] = "<ol><li>" + cleanLine + "</li>";
        inOl = true;
      } else {
        lines[i] = "<li>" + cleanLine + "</li>";
      }
    } else {
      let prefix = "";
      if (inUl) {
        prefix = "</ul>";
        inUl = false;
      }
      if (inOl) {
        prefix = "</ol>";
        inOl = false;
      }
      
      if (line !== "") {
        if (line.startsWith("<h") || line.startsWith("<p") || line.startsWith("<pre")) {
          lines[i] = prefix + line;
        } else {
          lines[i] = prefix + "<p>" + line + "</p>";
        }
      } else {
        lines[i] = prefix;
      }
    }
  }
  
  let result = lines.join("\n");
  if (inUl) result += "</ul>";
  if (inOl) result += "</ol>";
  
  // Clean up empty tags
  result = result.replace(/<p><\/p>/g, "");
  
  return result;
}