import { useState, useRef, useEffect, useCallback } from "react";

// ── Styles ────────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:ital,wght@0,300;0,400;0,500;1,300&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg:        #09090e;
    --surface:   #111118;
    --surface2:  #181824;
    --border:    rgba(255,255,255,0.07);
    --accent:    #00ffe0;
    --accent2:   #7b61ff;
    --danger:    #ff4d6d;
    --text:      #e8e8f0;
    --muted:     #666680;
    --user-bg:   #1a1a2e;
    --ai-bg:     #0d1f1c;
    --radius:    14px;
    --font-ui:   'Syne', sans-serif;
    --font-mono: 'DM Mono', monospace;
  }

  body { background: var(--bg); color: var(--text); font-family: var(--font-ui); }

  .app {
    display: flex;
    flex-direction: column;
    height: 100vh;
    max-width: 860px;
    margin: 0 auto;
    position: relative;
    overflow: hidden;
  }

  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(var(--border) 1px, transparent 1px),
      linear-gradient(90deg, var(--border) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  .header {
    position: relative;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 18px 24px;
    border-bottom: 1px solid var(--border);
    background: rgba(9,9,14,0.85);
    backdrop-filter: blur(12px);
  }

  .logo {
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 1.1rem;
    font-weight: 800;
    letter-spacing: -0.02em;
  }

  .logo-dot {
    width: 10px; height: 10px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 12px var(--accent);
    animation: pulse 2s ease-in-out infinite;
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.5; transform: scale(0.85); }
  }

  .status-badge {
    display: flex;
    align-items: center;
    gap: 6px;
    font-family: var(--font-mono);
    font-size: 0.72rem;
    color: var(--muted);
    padding: 5px 12px;
    border: 1px solid var(--border);
    border-radius: 99px;
    background: var(--surface);
  }

  .status-dot {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--accent);
    box-shadow: 0 0 6px var(--accent);
  }

  .status-dot.listening { background: var(--danger); box-shadow: 0 0 8px var(--danger); animation: pulse 0.8s ease-in-out infinite; }
  .status-dot.thinking  { background: var(--accent2); box-shadow: 0 0 8px var(--accent2); animation: pulse 1.2s ease-in-out infinite; }

  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 24px 24px 8px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    position: relative;
    z-index: 1;
    scroll-behavior: smooth;
  }

  .messages::-webkit-scrollbar { width: 4px; }
  .messages::-webkit-scrollbar-track { background: transparent; }
  .messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 4px; }

  .empty-state {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    text-align: center;
    padding: 40px;
    opacity: 0;
    animation: fadeIn 0.6s 0.3s forwards;
  }

  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(10px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .empty-icon {
    width: 64px; height: 64px;
    border-radius: 20px;
    background: linear-gradient(135deg, var(--accent2), var(--accent));
    display: flex; align-items: center; justify-content: center;
    font-size: 28px;
    box-shadow: 0 0 40px rgba(0,255,224,0.15);
  }

  .empty-title { font-size: 1.4rem; font-weight: 700; letter-spacing: -0.02em; }
  .empty-sub   { font-size: 0.85rem; color: var(--muted); max-width: 300px; line-height: 1.6; }

  .capability-chips {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: center;
    margin-top: 8px;
  }

  .chip {
    padding: 5px 12px;
    border: 1px solid var(--border);
    border-radius: 99px;
    font-size: 0.75rem;
    font-family: var(--font-mono);
    color: var(--muted);
    background: var(--surface);
    cursor: pointer;
    transition: all 0.2s;
  }
  .chip:hover { border-color: var(--accent); color: var(--accent); background: rgba(0,255,224,0.05); }

  .msg {
    display: flex;
    gap: 12px;
    animation: slideUp 0.3s ease forwards;
    max-width: 100%;
  }

  @keyframes slideUp {
    from { opacity: 0; transform: translateY(8px); }
    to   { opacity: 1; transform: translateY(0); }
  }

  .msg.user { flex-direction: row-reverse; }

  .avatar {
    width: 34px; height: 34px;
    border-radius: 10px;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    font-weight: 700;
  }

  .avatar.ai   { background: linear-gradient(135deg, var(--accent2), var(--accent)); color: #000; }
  .avatar.user { background: var(--surface2); border: 1px solid var(--border); }

  .bubble {
    padding: 12px 16px;
    border-radius: var(--radius);
    font-size: 0.9rem;
    line-height: 1.7;
    max-width: calc(100% - 60px);
    word-break: break-word;
    white-space: pre-wrap;
  }

  .bubble.ai {
    background: var(--ai-bg);
    border: 1px solid rgba(0,255,224,0.1);
    color: var(--text);
    border-bottom-left-radius: 4px;
  }

  .bubble.user {
    background: var(--user-bg);
    border: 1px solid rgba(123,97,255,0.15);
    color: var(--text);
    border-bottom-right-radius: 4px;
  }

  .bubble.voice-tag::before {
    content: '🎙 ';
    font-size: 0.75rem;
  }

  .msg-meta {
    font-family: var(--font-mono);
    font-size: 0.65rem;
    color: var(--muted);
    margin-top: 4px;
    padding: 0 4px;
  }
  .msg.user .msg-meta { text-align: right; }

  .thinking-bubble {
    display: flex;
    gap: 5px;
    align-items: center;
    padding: 14px 18px;
  }

  .dot-bounce {
    width: 6px; height: 6px;
    border-radius: 50%;
    background: var(--accent);
    animation: bounce 1.2s ease-in-out infinite;
  }
  .dot-bounce:nth-child(2) { animation-delay: 0.15s; background: var(--accent2); }
  .dot-bounce:nth-child(3) { animation-delay: 0.30s; }

  @keyframes bounce {
    0%, 60%, 100% { transform: translateY(0); }
    30%           { transform: translateY(-6px); }
  }

  .waveform {
    display: flex;
    align-items: center;
    gap: 3px;
    height: 32px;
    padding: 0 4px;
  }

  .wave-bar {
    width: 3px;
    border-radius: 2px;
    background: var(--accent);
    animation: wave 1s ease-in-out infinite;
    transform-origin: bottom;
  }

  @keyframes wave {
    0%, 100% { height: 4px;  opacity: 0.4; }
    50%       { height: 28px; opacity: 1;   }
  }

  .input-area {
    position: relative;
    z-index: 10;
    padding: 16px 24px 20px;
    border-top: 1px solid var(--border);
    background: rgba(9,9,14,0.9);
    backdrop-filter: blur(12px);
  }

  .transcript-preview {
    font-family: var(--font-mono);
    font-size: 0.75rem;
    color: var(--accent);
    padding: 6px 12px;
    margin-bottom: 10px;
    background: rgba(0,255,224,0.05);
    border: 1px solid rgba(0,255,224,0.15);
    border-radius: 8px;
    min-height: 32px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .transcript-preview .blink {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--danger);
    animation: pulse 0.6s ease-in-out infinite;
    flex-shrink: 0;
  }

  .input-row {
    display: flex;
    gap: 10px;
    align-items: flex-end;
  }

  .text-input {
    flex: 1;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 12px 16px;
    color: var(--text);
    font-family: var(--font-ui);
    font-size: 0.9rem;
    resize: none;
    outline: none;
    line-height: 1.5;
    min-height: 48px;
    max-height: 140px;
    transition: border-color 0.2s;
    overflow-y: auto;
  }

  .text-input::placeholder { color: var(--muted); }
  .text-input:focus { border-color: rgba(0,255,224,0.3); }

  .icon-btn {
    width: 48px; height: 48px;
    border-radius: var(--radius);
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--muted);
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
    transition: all 0.2s;
    position: relative;
    overflow: hidden;
  }

  .icon-btn:hover { border-color: var(--accent); color: var(--accent); background: rgba(0,255,224,0.05); }
  .icon-btn:disabled { opacity: 0.4; cursor: not-allowed; }

  .icon-btn.recording {
    border-color: var(--danger);
    background: rgba(255,77,109,0.1);
    color: var(--danger);
    animation: recordPulse 1s ease-in-out infinite;
  }

  @keyframes recordPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(255,77,109,0.4); }
    50%       { box-shadow: 0 0 0 8px rgba(255,77,109,0); }
  }

  .send-btn {
    background: linear-gradient(135deg, var(--accent2), var(--accent));
    border: none;
    color: #000;
    font-weight: 700;
  }

  .send-btn:hover { opacity: 0.88; transform: scale(1.03); color: #000; }
  .send-btn:disabled { background: var(--surface2); color: var(--muted); transform: none; }

  .toolbar {
    display: flex;
    gap: 8px;
    align-items: center;
    margin-bottom: 10px;
  }

  .model-tag {
    font-family: var(--font-mono);
    font-size: 0.68rem;
    color: var(--muted);
    padding: 3px 10px;
    border: 1px solid var(--border);
    border-radius: 99px;
    margin-left: auto;
  }

  .clear-btn {
    font-family: var(--font-mono);
    font-size: 0.7rem;
    color: var(--muted);
    background: none;
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 3px 10px;
    cursor: pointer;
    transition: all 0.2s;
  }
  .clear-btn:hover { color: var(--danger); border-color: var(--danger); }

  .error-toast {
    position: fixed;
    top: 72px; right: 20px;
    background: rgba(255,77,109,0.1);
    border: 1px solid var(--danger);
    color: var(--danger);
    padding: 10px 16px;
    border-radius: var(--radius);
    font-size: 0.8rem;
    font-family: var(--font-mono);
    z-index: 100;
    animation: slideIn 0.3s ease;
    max-width: 320px;
  }

  @keyframes slideIn {
    from { opacity: 0; transform: translateX(20px); }
    to   { opacity: 1; transform: translateX(0); }
  }
`;

const WaveForm = () => (
  <div className="waveform">
    {[...Array(10)].map((_, i) => (
      <div
        key={i}
        className="wave-bar"
        style={{ animationDelay: `${i * 0.08}s`, animationDuration: `${0.7 + (i % 3) * 0.2}s` }}
      />
    ))}
  </div>
);

const ts = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

const STARTERS = [
  "What can you help me with?",
  "Explain quantum entanglement simply",
  "Write a haiku about the ocean",
  "Debug my code logic",
];

export default function MultimodalAssistant() {
  const [messages, setMessages]           = useState([]);
  const [input, setInput]                 = useState("");
  const [status, setStatus]               = useState("idle");
  const [transcript, setTranscript]       = useState("");
  const [error, setError]                 = useState(null);
  const [streamingText, setStreamingText] = useState("");

  const messagesEndRef  = useRef(null);
  const textareaRef     = useRef(null);
  const recognitionRef  = useRef(null);
  const streamingIdRef  = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streamingText]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(el.scrollHeight, 140) + "px";
  }, [input]);

  useEffect(() => {
    if (!error) return;
    const t = setTimeout(() => setError(null), 5000);
    return () => clearTimeout(t);
  }, [error]);

  const buildHistory = useCallback((msgs) =>
    msgs.map((m) => ({ role: m.role, content: m.text })), []);

  const sendMessage = useCallback(async (text, isVoice = false) => {
    if (!text.trim() || status === "thinking" || status === "streaming") return;

    const userMsg = { role: "user", text: text.trim(), time: ts(), isVoice };
    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput("");
    setTranscript("");
    setStatus("thinking");

    const msgId = Date.now().toString();
    streamingIdRef.current = msgId;

    try {
      const response = await fetch("/api/anthropic/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: "You are a brilliant, concise multimodal AI assistant. You support voice and text input. Be helpful, sharp, and conversational. Keep responses focused and well-structured.",
          messages: buildHistory(newHistory),
          stream: true,
        }),
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err?.error?.message || "API error");
      }

      setStatus("streaming");
      let accumulated = "";

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n").filter((l) => l.startsWith("data: "));

        for (const line of lines) {
          const data = line.slice(6);
          if (data === "[DONE]") continue;
          try {
            const parsed = JSON.parse(data);
            const delta = parsed?.delta?.text || "";
            accumulated += delta;
            if (streamingIdRef.current === msgId) {
              setStreamingText(accumulated);
            }
          } catch {
            // ignore malformed SSE chunks
          }
        }
      }

      if (streamingIdRef.current === msgId) {
        const aiMsg = { role: "assistant", text: accumulated, time: ts() };
        setMessages((prev) => [...prev, aiMsg]);
        setStreamingText("");
        setStatus("idle");
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
      setStreamingText("");
      setStatus("idle");
    }
  }, [messages, status, buildHistory]);

  const toggleVoice = useCallback(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setError("Speech recognition not supported. Try Chrome.");
      return;
    }

    if (status === "listening") {
      recognitionRef.current?.stop();
      setStatus("idle");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    recognition.onstart = () => setStatus("listening");

    recognition.onresult = (e) => {
      let interim = "";
      let final = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      setTranscript(interim || final);
      if (final.trim()) {
        recognition.stop();
        setStatus("idle");
        sendMessage(final.trim(), true);
      }
    };

    recognition.onerror = (e) => {
      setError(`Microphone error: ${e.error}`);
      setStatus("idle");
    };

    recognition.onend = () => {
      if (status === "listening") setStatus("idle");
    };

    recognition.start();
  }, [status, sendMessage]);

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const isDisabled = status === "thinking" || status === "streaming";

  const statusLabel = { idle: "ready", listening: "listening…", thinking: "thinking…", streaming: "streaming…" }[status];
  const statusDotClass = { idle: "", listening: "listening", thinking: "thinking", streaming: "thinking" }[status];

  return (
    <>
      <style>{css}</style>
      <div className="app">

        <header className="header">
          <div className="logo">
            <div className="logo-dot" />
            AXON <span style={{ color: "var(--muted)", fontWeight: 400 }}>/ multimodal</span>
          </div>
          <div className="status-badge">
            <div className={`status-dot ${statusDotClass}`} />
            {statusLabel}
          </div>
        </header>

        {error && <div className="error-toast">⚠ {error}</div>}

        <div className="messages">
          {messages.length === 0 && status === "idle" && (
            <div className="empty-state">
              <div className="empty-icon">⚡</div>
              <div className="empty-title">AXON is ready</div>
              <div className="empty-sub">
                Ask anything via text, or press the mic to speak. Real-time streaming included.
              </div>
              <div className="capability-chips">
                {STARTERS.map((s) => (
                  <span key={s} className="chip" onClick={() => sendMessage(s)}>{s}</span>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <div key={i} className={`msg ${msg.role}`}>
              <div className={`avatar ${msg.role === "user" ? "user" : "ai"}`}>
                {msg.role === "user" ? "U" : "⚡"}
              </div>
              <div>
                <div className={`bubble ${msg.role === "user" ? "user" : "ai"}${msg.isVoice ? " voice-tag" : ""}`}>
                  {msg.text}
                </div>
                <div className="msg-meta">{msg.time}</div>
              </div>
            </div>
          ))}

          {status === "streaming" && streamingText && (
            <div className="msg">
              <div className="avatar ai">⚡</div>
              <div>
                <div className="bubble ai">{streamingText}</div>
                <div className="msg-meta">streaming…</div>
              </div>
            </div>
          )}

          {status === "thinking" && (
            <div className="msg">
              <div className="avatar ai">⚡</div>
              <div className="bubble ai thinking-bubble">
                <div className="dot-bounce" />
                <div className="dot-bounce" />
                <div className="dot-bounce" />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <div className="input-area">
          {status === "listening" && (
            <div className="transcript-preview">
              <div className="blink" />
              {transcript || "Listening… speak now"}
              <WaveForm />
            </div>
          )}

          <div className="toolbar">
            <button
              className="clear-btn"
              onClick={() => { setMessages([]); setStreamingText(""); }}
              disabled={messages.length === 0}
            >
              clear chat
            </button>
            <span className="model-tag">claude-sonnet-4 · stream</span>
          </div>

          <div className="input-row">
            <button
              className={`icon-btn ${status === "listening" ? "recording" : ""}`}
              onClick={toggleVoice}
              disabled={isDisabled}
              title={status === "listening" ? "Stop recording" : "Start voice input"}
            >
              {status === "listening" ? "⏹" : "🎙"}
            </button>

            <textarea
              ref={textareaRef}
              className="text-input"
              placeholder="Type a message or press 🎙 to speak…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKey}
              disabled={isDisabled || status === "listening"}
              rows={1}
            />

            <button
              className="icon-btn send-btn"
              onClick={() => sendMessage(input)}
              disabled={isDisabled || !input.trim()}
              title="Send (Enter)"
            >
              ↑
            </button>
          </div>
        </div>

      </div>
    </>
  );
}