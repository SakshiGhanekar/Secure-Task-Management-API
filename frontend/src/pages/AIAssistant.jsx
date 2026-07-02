import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Trash2, Sparkles, Loader2, Square, Copy, Check, RefreshCw, ThumbsUp, ThumbsDown, Mic } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { GoogleGenerativeAI } from '@google/generative-ai';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

const AIAssistant = () => {
  const [messages, setMessages] = useState([{
    role: 'model',
    text: "Hello! I am your TaskVault AI Assistant. I have access to all your tasks. How can I help you be more productive today?"
  }]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [abortController, setAbortController] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const chatEndRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY || '');

  const handleMicClick = async () => {
    if (isListening) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        setIsListening(false);
        setIsTyping(true);
        const loadingToast = toast.loading('Transcribing audio...');

        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = async () => {
          try {
            const base64Data = reader.result.split(',')[1];
            
            const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" }); 
            
            const result = await model.generateContent([
              "Transcribe the following audio accurately. Reply ONLY with the transcribed text. Do not add any extra commentary. If there is no speech, reply with an empty string.",
              {
                inlineData: {
                  data: base64Data,
                  mimeType: audioBlob.type
                }
              }
            ]);
            
            const text = result.response.text().trim();
            if (text) {
              setInput(prev => prev ? prev + ' ' + text : text);
              toast.success('Transcribed successfully', { id: loadingToast });
            } else {
              toast.error('No speech detected', { id: loadingToast });
            }
          } catch (err) {
            console.error("Transcription error:", err);
            toast.error(`Error: ${err.message || "Failed to transcribe audio"}`, { id: loadingToast, duration: 5000 });
          } finally {
            setIsTyping(false);
            stream.getTracks().forEach(track => track.stop());
          }
        };
      };

      mediaRecorder.start();
      setIsListening(true);
      toast.success("Recording... Click mic again to stop.");
    } catch (err) {
      console.error("Mic access error:", err);
      toast.error("Could not access microphone. Please check permissions.");
    }
  };

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get('/tasks', { params: { limit: 1000 } });
        setTasks(data.tasks);
      } catch (error) {
        console.error("Failed to fetch tasks for AI context");
      }
    };
    fetchTasks();
  }, []);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (text = input, isRegenerate = false) => {
    if (!text.trim()) return;
    if (!import.meta.env.VITE_GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY === 'YOUR_API_KEY_HERE') {
      toast.error('Please configure your VITE_GEMINI_API_KEY in frontend/.env');
      return;
    }

    let currentMessages = [...messages];
    if (isRegenerate && currentMessages.length >= 2) {
      if (currentMessages[currentMessages.length - 1].role === 'model') {
        currentMessages.pop();
      }
      setMessages(currentMessages);
    } else {
      const userMsg = { role: 'user', text };
      currentMessages = [...currentMessages, userMsg];
      setMessages(currentMessages);
      setInput('');
    }

    setIsTyping(true);
    const controller = new AbortController();
    setAbortController(controller);

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

      const taskData = tasks.map(t => ({
        title: t.title, status: t.status, priority: t.priority,
        dueDate: t.dueDate ? new Date(t.dueDate).toLocaleDateString() : 'None',
        timeRemaining: t.remainingTime + 's'
      }));

      const taskContext = `You are an expert Software Engineer and AI Coding Assistant for TaskVault. You specialize in programming, web development, debugging, and software architecture.
You must focus your answers strictly on coding, programming languages, and the user's tasks. Do not answer questions outside of software development or task management.
Always use markdown formatting, especially for code blocks, and specify the language for syntax highlighting.
Here are the user's current tasks in JSON format:
${JSON.stringify(taskData)}\n\n`;

      const chatHistory = currentMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const chat = model.startChat({
        history: [
          { role: 'user', parts: [{ text: taskContext }] },
          { role: 'model', parts: [{ text: 'Understood. I will answer based on this context and format with markdown.' }] },
          ...chatHistory
        ],
      });

      const result = await chat.sendMessageStream(text);

      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      let fullResponse = '';
      for await (const chunk of result.stream) {
        if (controller.signal.aborted) {
          throw new Error('AbortError');
        }
        const chunkText = chunk.text();
        fullResponse += chunkText;
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1].text = fullResponse;
          return updated;
        });
      }
    } catch (error) {
      if (error.name === 'AbortError' || error.message === 'AbortError' || (controller && controller.signal.aborted)) {
        setMessages(prev => {
          const updated = [...prev];
          if (updated[updated.length - 1]?.role === 'model') {
            updated[updated.length - 1].isAborted = true;
          }
          return updated;
        });
      } else {
        setMessages(prev => {
          const updated = [...prev];
          if (updated[updated.length - 1]?.role === 'model') {
             updated[updated.length - 1].isError = true;
             updated[updated.length - 1].text = '❌ **Something went wrong. Please try again.**';
          } else {
             updated.push({ role: 'model', text: '❌ **Something went wrong. Please try again.**', isError: true });
          }
          return updated;
        });
      }
    } finally {
      setIsTyping(false);
      setAbortController(null);
    }
  };

  const handleStop = () => {
    if (abortController) {
      abortController.abort();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else if (e.key === 'Escape' && isTyping) {
      handleStop();
    }
  };

  const clearChat = () => {
    setMessages([{ role: 'model', text: "Chat history cleared. How can I help you?" }]);
  };

  const suggestedPrompts = [
    "Summarize my pending tasks",
    "Which task should I complete first?",
    "Create a task plan",
    "Generate today's schedule",
    "Suggest priorities",
    "Generate commit message"
  ];

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
            <Sparkles className="text-purple-400" size={32} />
            AI Assistant
          </h1>
          <p className="text-gray-400 mt-1">Chat with Gemini about your tasks, priorities, and schedules.</p>
        </div>
        <button onClick={clearChat} disabled={isTyping} className="glass-button bg-red-500/20 hover:bg-red-500/40 border-red-500/30 text-red-400 px-4 py-2 flex items-center gap-2 disabled:opacity-50">
          <Trash2 size={18} /> Clear Chat
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {suggestedPrompts.map((prompt, i) => (
          <button
            key={i}
            onClick={() => handleSend(prompt)}
            disabled={isTyping}
            className="whitespace-nowrap px-4 py-2 rounded-full glass border border-white/10 text-sm text-gray-300 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="flex-1 glass-card overflow-hidden flex flex-col relative">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <AnimatePresence>
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center flex-shrink-0 mt-1">
                    <Bot size={18} className="text-purple-400" />
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user' ? 'bg-primary/90 text-white rounded-tr-none' : 'glass bg-white/5 border border-white/10 text-gray-200 rounded-tl-none break-words overflow-hidden'}`}>
                  {msg.role === 'user' ? (
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                  ) : (
                    <div className="prose prose-invert prose-p:leading-relaxed prose-pre:p-0 prose-pre:bg-transparent prose-pre:border-none prose-a:text-blue-400 max-w-none break-words overflow-hidden">
                      <ReactMarkdown
                        components={{
                          code({node, inline, className, children, ...props}) {
                            const match = /language-(\w+)/.exec(className || '');
                            const codeString = String(children).replace(/\n$/, '');
                            return !inline && match ? (
                              <div className="relative group my-4 rounded-xl overflow-hidden border border-white/10 bg-black/60">
                                <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5">
                                  <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">{match[1]}</span>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(codeString);
                                      toast.success("Code copied!");
                                    }}
                                    className="flex items-center gap-1.5 px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-md transition-colors"
                                    title="Copy Code"
                                  >
                                    <Copy size={12} />
                                    <span className="text-xs font-medium">Copy</span>
                                  </button>
                                </div>
                                <SyntaxHighlighter
                                  {...props}
                                  children={codeString}
                                  style={vscDarkPlus}
                                  language={match[1]}
                                  PreTag="div"
                                  className="!bg-transparent !m-0 !p-4 text-sm"
                                  showLineNumbers={true}
                                />
                              </div>
                            ) : (
                              <code {...props} className={`${className} bg-white/10 px-1.5 py-0.5 rounded-md text-sm text-purple-300 font-mono`}>
                                {children}
                              </code>
                            )
                          }
                        }}
                      >{msg.text}</ReactMarkdown>
                      {idx === messages.length - 1 && isTyping && <span className="animate-pulse font-bold ml-1">▍</span>}
                      
                      {msg.isAborted && <p className="text-xs text-gray-500 mt-2 italic border-t border-white/10 pt-2">Response stopped.</p>}
                      {msg.isError && (
                        <div className="mt-2 text-sm text-red-400 border-t border-red-500/20 pt-2 flex items-center justify-between">
                          <span>Something went wrong. Please try again.</span>
                          <button onClick={() => handleSend(messages[idx-1].text, true)} className="glass-button px-3 py-1 text-xs">Retry</button>
                        </div>
                      )}
                    </div>
                  )}

                  {msg.role === 'model' && !isTyping && !msg.isError && (
                    <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/10">
                      <button onClick={() => { navigator.clipboard.writeText(msg.text); setCopiedIndex(idx); setTimeout(() => setCopiedIndex(null), 2000); }} className="text-gray-400 hover:text-white transition-colors" title="Copy">
                        {copiedIndex === idx ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                      </button>
                      {idx > 0 && messages[idx-1].role === 'user' && (
                        <button onClick={() => handleSend(messages[idx-1].text, true)} className="text-gray-400 hover:text-white transition-colors" title="Regenerate">
                          <RefreshCw size={14} />
                        </button>
                      )}
                      <button className="text-gray-400 hover:text-green-400 transition-colors ml-auto" title="Like"><ThumbsUp size={14} /></button>
                      <button className="text-gray-400 hover:text-red-400 transition-colors" title="Dislike"><ThumbsDown size={14} /></button>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-blue-500/20 border border-blue-500/50 flex items-center justify-center flex-shrink-0 mt-1">
                    <User size={18} className="text-blue-400" />
                  </div>
                )}
              </motion.div>
            ))}

            {isTyping && messages[messages.length - 1]?.role !== 'model' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-purple-500/20 border border-purple-500/50 flex items-center justify-center flex-shrink-0">
                  <Bot size={18} className="text-purple-400" />
                </div>
                <div className="glass bg-white/5 rounded-2xl rounded-tl-none p-4 flex items-center gap-2">
                  <Loader2 className="animate-spin text-purple-400" size={16} />
                  <span className="text-sm text-gray-400">Gemini is thinking...</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={chatEndRef} />
        </div>

        <div className="p-4 bg-black/20 border-t border-white/5">
          <form
            onSubmit={e => { e.preventDefault(); handleSend(); }}
            className="flex items-center gap-3 relative"
          >
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isTyping}
              placeholder="Ask Gemini about your tasks... (Shift+Enter for new line)"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 pr-[150px] text-white focus:outline-none focus:ring-2 focus:ring-purple-500/50 disabled:opacity-50 resize-none min-h-[56px] max-h-[150px] scrollbar-hide"
              rows={1}
            />
            
            {isTyping ? (
              <div className="absolute right-2 top-2 bottom-2 flex items-center justify-center">
                <button
                  type="button"
                  onClick={handleStop}
                  className="px-4 h-10 flex items-center gap-2 justify-center bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors group relative"
                  title="Stop Generating (Esc)"
                >
                  <Square size={14} fill="currentColor" />
                  <span>Stop</span>
                </button>
              </div>
            ) : (
              <div className="absolute right-2 top-2 bottom-2 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={handleMicClick}
                  className={`px-3 h-10 flex items-center justify-center rounded-lg transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white'}`}
                  title={isListening ? "Stop Listening" : "Voice Input"}
                >
                  <Mic size={18} />
                </button>
                <button
                  type="submit"
                  disabled={!input.trim()}
                  className="px-4 h-10 flex items-center gap-2 justify-center bg-purple-500 hover:bg-purple-600 text-white font-medium rounded-lg transition-colors disabled:opacity-50 disabled:hover:bg-purple-500"
                >
                  <span>Send</span>
                  <Send size={16} />
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
