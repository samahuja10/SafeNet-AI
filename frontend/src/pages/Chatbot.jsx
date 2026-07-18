import { useEffect, useMemo, useRef, useState } from "react";
import { sendMessage } from "../services/chatService";
import { useApp } from "../context/AppContext";
import { FaCopy, FaTrash } from "react-icons/fa";
import TypingDots from "../components/TypingDots";

export default function Chatbot() {
  const { chatMessages, setChatMessages, showToast } = useApp();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const scrollRef = useRef(null);
  const chatEndRef = useRef(null);

  const quickPrompts = useMemo(
    () => [
      "How do I identify a scam call?",
      "What should I do after sharing an OTP?",
      "How can I report fake currency?",
    ],
    []
  );

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, typing]);

  const handleClear = () => {
    setChatMessages([]);
    setInput("");
    setTyping(false);
  };

  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast("Copied to clipboard");
    } catch {
      showToast("Copy failed", "error");
    }
  };

  const handleSend = async (messageText = input) => {
    const trimmed = (messageText ?? "").trim();
    if (!trimmed) return;
    if (loading) return;

    const userMessage = {
      id: Date.now(),
      sender: "user",
      text: trimmed,
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setInput("");

    setLoading(true);
    setTyping(true);

    try {
      const res = await sendMessage(trimmed);
      const botText = res?.reply ?? "";

      setChatMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: "bot",
          text: botText,
        },
      ]);
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to get AI response";
      showToast(message, "error");
    } finally {
      setLoading(false);
      setTyping(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
      return;
    }
  };

  return (

    <div className="space-y-6">
      <h1 className="text-3xl font-bold">AI Chatbot</h1>

      <div className="glass rounded-2xl p-6">
        <div className="mb-4 flex flex-wrap gap-2">
          {quickPrompts.map((prompt) => (
            <button key={prompt} className="btn-secondary" onClick={() => handleSend(prompt)}>
              {prompt}
            </button>
          ))}
        </div>

        <div className="h-[420px] overflow-y-auto rounded-2xl bg-black/20 p-4" ref={scrollRef}>
          <div className="space-y-3">
            {chatMessages.map((msg) => (
              <div
                key={msg.id}
                className={`max-w-[80%] rounded-2xl px-4 py-3 relative ${
                  msg.sender === "user"
                    ? "ml-auto bg-blue-600 text-white"
                    : "bg-white/10 text-slate-100"
                }`}
              >
                {msg.text}

                {msg.sender === "bot" && msg.text && (
                  <button
                    type="button"
                    className="absolute right-2 top-2 rounded-lg bg-white/10 px-2 py-1 text-[10px] text-slate-200 hover:bg-white/20 transition"
                    onClick={() => copyToClipboard(msg.text)}
                    aria-label="Copy response"
                  >
                    Copy
                  </button>
                )}
              </div>
            ))}

            {typing && (
              <div className="flex items-center gap-2 bg-white/10 text-slate-100 rounded-2xl px-4 py-3 w-fit">
                <TypingDots />
                <span className="text-xs text-slate-300">SafeNet AI is typing...</span>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>
        </div>

        <div className="mt-4 flex gap-3">
          <button
            className="btn-secondary"
            type="button"
            onClick={handleClear}
            disabled={loading || chatMessages.length === 0}
          >
            Clear
          </button>

          <input
            className="input"
            placeholder="Ask SafeNet AI..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn-primary" onClick={() => handleSend()}>
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
