"use client";

import { useState, useEffect, useRef } from "react";
import ChatWindow from "./ChatWindow";
import ChatInput from "./ChatInput";

export default function Home() {
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);

  // Swarm Configurations
  const [showSettings, setShowSettings] = useState(false);
  const [llmProvider, setLlmProvider] = useState("mock");
  const [modelName, setModelName] = useState("");
  const [geminiKey, setGeminiKey] = useState("");
  const [openaiKey, setOpenaiKey] = useState("");
  const [tavilyKey, setTavilyKey] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Safe localStorage helper methods
  const safeGetItem = (key: string): string => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return localStorage.getItem(key) || "";
      }
    } catch (e) {
      console.warn("localStorage read blocked:", e);
    }
    return "";
  };

  const safeSetItem = (key: string, val: string) => {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        localStorage.setItem(key, val);
      }
    } catch (e) {
      console.warn("localStorage write blocked:", e);
    }
  };

  // Load configuration from local storage on mount safely
  useEffect(() => {
    const savedProvider = safeGetItem("swarm_llm_provider");
    const savedModel = safeGetItem("swarm_model_name");
    const savedGemini = safeGetItem("swarm_gemini_key");
    const savedOpenai = safeGetItem("swarm_openai_key");
    const savedTavily = safeGetItem("swarm_tavily_key");

    if (savedProvider) setLlmProvider(savedProvider);
    if (savedModel) setModelName(savedModel);
    if (savedGemini) setGeminiKey(savedGemini);
    if (savedOpenai) setOpenaiKey(savedOpenai);
    if (savedTavily) setTavilyKey(savedTavily);
  }, []);

  const updateProvider = (val: string) => {
    setLlmProvider(val);
    safeSetItem("swarm_llm_provider", val);
    if (val === "mock") {
      setModelName("");
      safeSetItem("swarm_model_name", "");
    } else if (val === "ollama") {
      setModelName("qwen2.5:0.5b");
      safeSetItem("swarm_model_name", "qwen2.5:0.5b");
    } else if (val === "gemini") {
      setModelName("gemini-1.5-flash");
      safeSetItem("swarm_model_name", "gemini-1.5-flash");
    } else if (val === "openai") {
      setModelName("gpt-4o-mini");
      safeSetItem("swarm_model_name", "gpt-4o-mini");
    }
  };

  const samplePrompts = [
    "Future of generative AI in healthcare",
    "Commercialization timeline for quantum computing",
    "Impact of remote work on global software engineers productivity"
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Handle simulated loading steps for the agents to give feedback to the user
  useEffect(() => {
    let interval: any;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => {
          if (prev < 3) return prev + 1;
          return prev;
        });
      }, 15000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLoading]);

  const handleSend = async (queryText?: string) => {
    const textToSend = typeof queryText === "string" ? queryText : input;
    if (!textToSend.trim()) return;

    setIsLoading(true);
    const userMessage = {
      role: "user",
      content: textToSend
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!queryText) setInput("");

    try {
      const backendHost = typeof window !== "undefined" ? window.location.hostname : "127.0.0.1";
      const response = await fetch(
        `http://${backendHost}:8000/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            query: textToSend,
            provider: llmProvider,
            model: modelName.trim() || undefined,
            api_keys: {
              gemini: geminiKey.trim() || undefined,
              openai: openaiKey.trim() || undefined,
              tavily: tavilyKey.trim() || undefined
            }
          })
        }
      );

      if (!response.ok) {
        throw new Error("Failed to get response from research assistant");
      }

      const data = await response.json();

      if (data.error) {
        throw new Error(data.error);
      }

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.answer || "Sorry, I could not generate a report.",
          plan: data.plan,
          research: data.research,
          review: data.review
        }
      ]);
    } catch (error: any) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `❌ Error: ${error.message || "Failed to contact the agentic research servers. Please ensure the backend is running."}`
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      
      {/* Premium Glassmorphic Header */}
      <header className="glass-panel border-b border-[rgba(255,255,255,0.08)] py-4 px-6 md:px-12 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-600/30 text-white font-extrabold text-lg">
            Ω
          </div>
          <div>
            <h1 className="text-base md:text-lg font-black tracking-tight text-white">
              SWARM <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">RESEARCH</span>
            </h1>
            <p className="text-[10px] text-gray-400 font-semibold tracking-widest uppercase">Multi-Agent Swarm Workspace</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 text-xs font-bold text-gray-300">
            <span className="glass-card px-2.5 py-1 rounded-md flex items-center gap-1.5 border border-indigo-500/20">
              <span className={`w-1.5 h-1.5 rounded-full ${llmProvider === 'mock' ? 'bg-amber-400' : 'bg-emerald-400'} animate-pulse`}></span>
              Engine: {llmProvider.toUpperCase()}
            </span>
            {tavilyKey && (
              <span className="glass-card px-2.5 py-1 rounded-md flex items-center gap-1.5 border border-cyan-500/20 text-cyan-400">
                🔍 Live Tavily
              </span>
            )}
          </div>

          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-gray-200 transition-all border border-slate-700 active:scale-95 cursor-pointer shadow-md"
          >
            <svg className="w-4 h-4 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            Settings
          </button>
        </div>
      </header>

      {/* Settings Overlay Sidebar */}
      {showSettings && (
        <div className="fixed inset-0 z-[100] flex justify-end">
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowSettings(false)}
          ></div>
          
          <div className="relative w-full max-w-md h-full bg-[#0d1321]/95 border-l border-[rgba(255,255,255,0.08)] shadow-2xl p-6 overflow-y-auto flex flex-col justify-between z-10 animate-slide-in text-gray-200">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
                <div className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                  </svg>
                  <h2 className="text-lg font-bold text-white tracking-tight">Swarm Settings</h2>
                </div>
                <button 
                  onClick={() => setShowSettings(false)}
                  className="text-gray-400 hover:text-white transition-colors cursor-pointer"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* LLM Provider Selection */}
              <div className="mb-5">
                <label className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">LLM Engine Provider</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "mock", name: "Mock (Demo)", desc: "Simulated Swarm" },
                    { id: "ollama", name: "Ollama (Local)", desc: "Local server" },
                    { id: "gemini", name: "Gemini (Cloud)", desc: "Google API" },
                    { id: "openai", name: "OpenAI (Cloud)", desc: "OpenAI API" }
                  ].map((prov) => (
                    <button
                      key={prov.id}
                      onClick={() => updateProvider(prov.id)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        llmProvider === prov.id
                          ? "border-indigo-500 bg-indigo-500/10 text-white"
                          : "border-slate-800 bg-slate-900/40 text-gray-400 hover:border-slate-700 hover:bg-slate-800/20"
                      }`}
                    >
                      <div className="text-xs font-bold">{prov.name}</div>
                      <div className="text-[10px] text-gray-500 mt-0.5">{prov.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Model Name Override */}
              <div className="mb-5">
                <label className="block text-xs font-bold text-indigo-400 uppercase tracking-wider mb-1.5">Model Name Override</label>
                <input
                  type="text"
                  value={modelName}
                  onChange={(e) => {
                    setModelName(e.target.value);
                    safeSetItem("swarm_model_name", e.target.value);
                  }}
                  className="w-full bg-slate-900/60 border border-slate-850 rounded-lg py-2.5 px-3 text-sm text-white focus:outline-none focus:border-indigo-500"
                  placeholder="e.g. gemini-1.5-flash, gpt-4o-mini"
                  disabled={llmProvider === "mock"}
                />
                <p className="text-[10px] text-gray-500 mt-1">Leave empty to use defaults.</p>
              </div>

              {/* API Credentials */}
              <div className="border-t border-slate-800 pt-5 mt-5 space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Client API Credentials</h3>
                
                {/* Gemini Key */}
                {llmProvider === "gemini" && (
                  <div>
                    <label className="block text-[11px] text-gray-300 font-semibold mb-1">Gemini API Key</label>
                    <input
                      type="password"
                      value={geminiKey}
                      onChange={(e) => {
                        setGeminiKey(e.target.value);
                        safeSetItem("swarm_gemini_key", e.target.value);
                      }}
                      className="w-full bg-slate-900/60 border border-slate-850 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                      placeholder="AIzaSy..."
                    />
                  </div>
                )}

                {/* OpenAI Key */}
                {llmProvider === "openai" && (
                  <div>
                    <label className="block text-[11px] text-gray-300 font-semibold mb-1">OpenAI API Key</label>
                    <input
                      type="password"
                      value={openaiKey}
                      onChange={(e) => {
                        setOpenaiKey(e.target.value);
                        safeSetItem("swarm_openai_key", e.target.value);
                      }}
                      className="w-full bg-slate-900/60 border border-slate-850 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                      placeholder="sk-proj-..."
                    />
                  </div>
                )}

                {/* Tavily Key */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-[11px] text-gray-300 font-semibold">Tavily Search API Key</label>
                    <span className="text-[9px] text-indigo-400 font-semibold uppercase">Optional</span>
                  </div>
                  <input
                    type="password"
                    value={tavilyKey}
                    onChange={(e) => {
                      setTavilyKey(e.target.value);
                      safeSetItem("swarm_tavily_key", e.target.value);
                    }}
                    className="w-full bg-slate-900/60 border border-slate-850 rounded-lg py-2.5 px-3 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                    placeholder="tvly-..."
                  />
                  <p className="text-[9px] text-gray-500 mt-1">If blank, researcher will use offline query fallbacks.</p>
                </div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-4 mt-6">
              <button
                onClick={() => setShowSettings(false)}
                className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer active:scale-[0.98] text-center shadow-lg shadow-indigo-600/10"
              >
                Apply & Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto px-4 md:px-8 py-8 max-w-5xl w-full mx-auto flex flex-col justify-between">
        
        {/* Messages and Empty State */}
        <div className="flex-1">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center my-12 md:my-20 max-w-2xl mx-auto px-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center mb-6 text-indigo-400 shadow-inner">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold text-white mb-3 tracking-tight">
                Ask the Agentic Swarm
              </h2>
              <p className="text-sm md:text-base text-gray-400 mb-8 leading-relaxed">
                Provide a complex question. The system will coordinate four AI agents—a Planner, Researcher, Writer, and Critic—to retrieve search data, draft, and audit a professional report.
              </p>

              {/* Sample prompts */}
              <div className="grid grid-cols-1 gap-3.5 w-full text-left">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest text-center mb-1">Suggested Research Topics</p>
                {samplePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    onClick={() => handleSend(prompt)}
                    className="glass-card hover:bg-slate-800/40 p-4 rounded-xl text-xs md:text-sm font-semibold text-gray-300 text-left cursor-pointer transition-all duration-300"
                  >
                    🚀 {prompt}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <ChatWindow messages={messages} />

              {/* Step-by-step progress visualizer when loading */}
              {isLoading && (
                <div className="glass-panel rounded-2xl border border-indigo-500/20 shadow-xl mb-8 p-6 animate-pulse">
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400 active-pulse">
                      <svg className="w-4 h-4 animate-spin text-indigo-400" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-gray-100">Multi-Agent Swarm Active</h4>
                      <p className="text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">
                        Coordinating Swarm ({llmProvider === "mock" ? "Simulated Swarm" : `LLM Engine: ${llmProvider}`})
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5 relative pl-4 border-l border-slate-700/60">
                    {/* Step 1: Planner */}
                    <div className="flex items-start gap-3 relative">
                      <div className={`absolute -left-[21px] w-2.5 h-2.5 rounded-full border ${
                        loadingStep >= 0 ? "bg-indigo-500 border-indigo-400 active-pulse shadow-md shadow-indigo-500/50" : "bg-slate-800 border-slate-700"
                      }`}></div>
                      <div className="flex-1">
                        <p className={`text-xs font-bold tracking-wide uppercase ${loadingStep >= 0 ? "text-indigo-400" : "text-gray-500"}`}>Planner Node</p>
                        <p className={`text-xs mt-0.5 ${loadingStep === 0 ? "text-gray-200 font-medium" : "text-gray-500"}`}>
                          {loadingStep === 0 ? "Decomposing query into target tasks..." : "Plan compiled successfully."}
                        </p>
                      </div>
                    </div>

                    {/* Step 2: Researcher */}
                    <div className="flex items-start gap-3 relative">
                      <div className={`absolute -left-[21px] w-2.5 h-2.5 rounded-full border ${
                        loadingStep >= 1 ? "bg-indigo-500 border-indigo-400 active-pulse shadow-md shadow-indigo-500/50" : "bg-slate-800 border-slate-700"
                      }`}></div>
                      <div className="flex-1">
                        <p className={`text-xs font-bold tracking-wide uppercase ${loadingStep >= 1 ? "text-indigo-400" : "text-gray-500"}`}>Researcher Node</p>
                        <p className={`text-xs mt-0.5 ${loadingStep === 1 ? "text-gray-200 font-medium" : loadingStep > 1 ? "text-gray-500" : "text-gray-500"}`}>
                          {loadingStep < 1 ? "Awaiting Planner output..." : loadingStep === 1 ? "Executing Tavily search queries & analyzing results..." : "Web search complete and research notes created."}
                        </p>
                      </div>
                    </div>

                    {/* Step 3: Writer */}
                    <div className="flex items-start gap-3 relative">
                      <div className={`absolute -left-[21px] w-2.5 h-2.5 rounded-full border ${
                        loadingStep >= 2 ? "bg-indigo-500 border-indigo-400 active-pulse shadow-md shadow-indigo-500/50" : "bg-slate-800 border-slate-700"
                      }`}></div>
                      <div className="flex-1">
                        <p className={`text-xs font-bold tracking-wide uppercase ${loadingStep >= 2 ? "text-indigo-400" : "text-gray-500"}`}>Writer Node</p>
                        <p className={`text-xs mt-0.5 ${loadingStep === 2 ? "text-gray-200 font-medium" : loadingStep > 2 ? "text-gray-500" : "text-gray-500"}`}>
                          {loadingStep < 2 ? "Awaiting Researcher notes..." : loadingStep === 2 ? "Formulating professional draft report..." : "Draft report written."}
                        </p>
                      </div>
                    </div>

                    {/* Step 4: Critic */}
                    <div className="flex items-start gap-3 relative">
                      <div className={`absolute -left-[21px] w-2.5 h-2.5 rounded-full border ${
                        loadingStep >= 3 ? "bg-indigo-500 border-indigo-400 active-pulse shadow-md shadow-indigo-500/50" : "bg-slate-800 border-slate-700"
                      }`}></div>
                      <div className="flex-1">
                        <p className={`text-xs font-bold tracking-wide uppercase ${loadingStep >= 3 ? "text-indigo-400" : "text-gray-500"}`}>Critic Node</p>
                        <p className={`text-xs mt-0.5 ${loadingStep === 3 ? "text-gray-200 font-medium" : "text-gray-500"}`}>
                          {loadingStep < 3 ? "Awaiting Writer draft..." : "Auditing report, validating arguments & suggesting final enhancements..."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar at the Bottom */}
        <div className="sticky bottom-0 bg-gradient-to-t from-[#0b0f19] via-[#0b0f19]/90 to-transparent pt-6 pb-8">
          <ChatInput
            input={input}
            setInput={setInput}
            handleSend={() => handleSend()}
            isLoading={isLoading}
          />
        </div>

      </main>
    </div>
  );
}