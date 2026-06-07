type Props = {
  input: string;
  setInput: (val: string) => void;
  handleSend: () => void;
  isLoading: boolean;
};

export default function ChatInput({
  input,
  setInput,
  handleSend,
  isLoading
}: Props) {
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="relative glass-panel rounded-xl p-2 flex items-center gap-2 border border-[rgba(255,255,255,0.08)] shadow-lg focus-within:border-indigo-500/50 transition-all duration-300">
      <input
        className="bg-transparent text-gray-100 placeholder-gray-400 py-3 px-4 rounded-lg w-full focus:outline-none text-sm md:text-base border-0 focus:ring-0"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={isLoading ? "Agents are compiling research... Please wait" : "Enter a research topic (e.g. 'Future of Quantum Computing')..."}
        disabled={isLoading}
      />

      <button
        onClick={handleSend}
        disabled={isLoading || !input.trim()}
        className={`px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-300 flex items-center gap-2 ${
          isLoading
            ? "bg-indigo-500/20 text-indigo-300 cursor-not-allowed"
            : !input.trim()
            ? "bg-gray-800 text-gray-500 cursor-not-allowed"
            : "bg-indigo-600 hover:bg-indigo-500 text-white cursor-pointer active:scale-95 shadow-md shadow-indigo-600/20"
        }`}
      >
        {isLoading ? (
          <>
            <span className="flex gap-1 items-center">
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
              <span className="typing-dot"></span>
            </span>
            <span className="hidden sm:inline">Researching</span>
          </>
        ) : (
          <>
            <span>Search</span>
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              />
            </svg>
          </>
        )}
      </button>
    </div>
  );
}