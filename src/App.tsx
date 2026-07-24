import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Wand2,
  FileQuestion,
  Volume2,
  FileSearch,
  MessageSquare,
  Bot,
  Zap,
  Globe,
  Languages,
  ImageIcon,
  GraduationCap,
  BarChart3,
  Code2,
  BrainCircuit,
  Camera,
  Mail,
  CheckCircle2,
} from "lucide-react";
import {
  ChatMessage as ChatMessageType,
  ChatSession,
  FileAttachment,
  MCQSet,
  VoiceSettings,
  UserAccount,
} from "./types";
import { speechController } from "./lib/speech";
import { Header } from "./components/Header";
import { Sidebar } from "./components/Sidebar";
import { ChatMessage } from "./components/ChatMessage";
import { ChatInput } from "./components/ChatInput";
import { PromptEnhancerModal } from "./components/PromptEnhancerModal";
import { FileResearchModal } from "./components/FileResearchModal";
import { VoiceSettingsModal } from "./components/VoiceSettingsModal";
import { CameraModal } from "./components/CameraModal";
import { LiveVoiceCallModal } from "./components/LiveVoiceCallModal";
import { GmailAuthModal } from "./components/GmailAuthModal";
import { RenameChatModal } from "./components/RenameChatModal";

const STORAGE_KEY_SESSIONS = "nafigpt_sessions_v2";
const STORAGE_KEY_VOICE = "nafigpt_voice_v2";
const STORAGE_KEY_USER = "nafigpt_user_v2";

const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  autoPlay: false,
  voiceGender: "female",
  voiceName: "",
  rate: 0.95,
  pitch: 1.25, // Sweet female tone
  language: "bn-BD",
  sweetVoiceTone: true,
};

const DEFAULT_USER_ACCOUNT: UserAccount = {
  isSignedIn: false,
  email: "",
  name: "",
};

export default function App() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>("");
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [language, setLanguage] = useState<string>("Bengali");

  // User Account & Verification State
  const [userAccount, setUserAccount] = useState<UserAccount>(DEFAULT_USER_ACCOUNT);

  // Modals state
  const [isPromptEnhancerOpen, setIsPromptEnhancerOpen] = useState<boolean>(false);
  const [isFileResearchOpen, setIsFileResearchOpen] = useState<boolean>(false);
  const [isVoiceSettingsOpen, setIsVoiceSettingsOpen] = useState<boolean>(false);
  const [isCameraOpen, setIsCameraOpen] = useState<boolean>(false);
  const [isVoiceCallOpen, setIsVoiceCallOpen] = useState<boolean>(false);
  const [isGmailModalOpen, setIsGmailModalOpen] = useState<boolean>(false);
  const [renameTargetSession, setRenameTargetSession] = useState<ChatSession | null>(null);

  // Audio / Speech State
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(DEFAULT_VOICE_SETTINGS);
  const [activeAudioMsgId, setActiveAudioMsgId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load saved data on startup
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem(STORAGE_KEY_USER);
      if (savedUser) {
        setUserAccount(JSON.parse(savedUser));
      }

      const savedSessions = localStorage.getItem(STORAGE_KEY_SESSIONS);
      if (savedSessions) {
        const parsed: ChatSession[] = JSON.parse(savedSessions);
        if (parsed.length > 0) {
          setSessions(parsed);
          setActiveSessionId(parsed[0].id);
        } else {
          createNewSession();
        }
      } else {
        createNewSession();
      }

      const savedVoice = localStorage.getItem(STORAGE_KEY_VOICE);
      if (savedVoice) {
        setVoiceSettings(JSON.parse(savedVoice));
      }
    } catch (e) {
      console.error("Error loading localStorage:", e);
      createNewSession();
    }
  }, []);

  // Save sessions on change
  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    }
  }, [sessions]);

  // Save user account on change
  useEffect(() => {
    if (userAccount.isSignedIn) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userAccount));
    } else {
      localStorage.removeItem(STORAGE_KEY_USER);
    }
  }, [userAccount]);

  // Subscribe to SpeechController events
  useEffect(() => {
    const unsubscribe = speechController.subscribe((speaking, msgId) => {
      if (!speaking) {
        setActiveAudioMsgId(null);
      } else if (msgId) {
        setActiveAudioMsgId(msgId);
      }
    });
    return () => unsubscribe();
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [sessions, activeSessionId, isLoading]);

  const activeSession = sessions.find((s) => s.id === activeSessionId) || {
    id: "default",
    title: "New chat",
    createdAt: Date.now(),
    updatedAt: Date.now(),
    messages: [],
    language: "Bengali",
  };

  const createNewSession = () => {
    const newSession: ChatSession = {
      id: Math.random().toString(36).substring(2, 11),
      title: "New chat",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      messages: [],
      language: language,
      userEmail: userAccount.email,
    };

    setSessions((prev) => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== id);
      if (filtered.length > 0) {
        if (activeSessionId === id) {
          setActiveSessionId(filtered[0].id);
        }
        return filtered;
      } else {
        const newS: ChatSession = {
          id: Math.random().toString(36).substring(2, 11),
          title: "New chat",
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messages: [],
          language,
          userEmail: userAccount.email,
        };
        setActiveSessionId(newS.id);
        return [newS];
      }
    });
  };

  const handleTogglePinSession = (id: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, pinned: !s.pinned } : s))
    );
  };

  const handleRenameSession = (id: string, newTitle: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, title: newTitle } : s))
    );
  };

  const handleSendMessage = async (text: string, files: FileAttachment[]) => {
    if (!text.trim() && files.length === 0) return;

    const userMessage: ChatMessageType = {
      id: Math.random().toString(36).substring(2),
      role: "user",
      content: text,
      timestamp: Date.now(),
      files,
    };

    const updatedMessages = [...activeSession.messages, userMessage];
    const sessionTitle =
      activeSession.messages.length === 0
        ? text.slice(0, 32) || (files[0]?.fileName ? `File: ${files[0].fileName}` : "New Chat")
        : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: sessionTitle,
              updatedAt: Date.now(),
              messages: updatedMessages,
            }
          : s
      )
    );

    setIsLoading(true);

    try {
      const validMessages = updatedMessages
        .filter((m) => m.content && !m.content.startsWith("❌"))
        .map((m) => ({
          role: m.role,
          content: m.content,
          files: m.files,
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: validMessages.length > 0 ? validMessages : [{ role: "user", content: text }],
          language: language,
        }),
      });

      const data = await res.json();
      const modelResponseText =
        data.text || "দুঃখিত Nafi sir, উত্তর তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।";

      const aiMessage: ChatMessageType = {
        id: Math.random().toString(36).substring(2),
        role: "model",
        content: modelResponseText,
        timestamp: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                updatedAt: Date.now(),
                messages: [...s.messages, aiMessage],
              }
            : s
        )
      );

      if (voiceSettings.autoPlay) {
        speechController.speak(modelResponseText, voiceSettings, aiMessage.id);
      }
    } catch (err: any) {
      console.error("Chat error:", err);
      const errorMessage: ChatMessageType = {
        id: Math.random().toString(36).substring(2),
        role: "model",
        content: `❌ **Error:** Failed to connect. ${err.message || "Please try again."}`,
        timestamp: Date.now(),
      };
      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? { ...s, messages: [...s.messages, errorMessage] }
            : s
        )
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendVoiceMessageAndGetText = async (userVoiceText: string): Promise<string> => {
    if (!userVoiceText.trim()) return "";

    const userMessage: ChatMessageType = {
      id: Math.random().toString(36).substring(2),
      role: "user",
      content: userVoiceText,
      timestamp: Date.now(),
    };

    const updatedMessages = [...activeSession.messages, userMessage];
    const sessionTitle =
      activeSession.messages.length === 0 ? userVoiceText.slice(0, 32) : activeSession.title;

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: sessionTitle,
              updatedAt: Date.now(),
              messages: updatedMessages,
            }
          : s
      )
    );

    try {
      const validMessages = updatedMessages
        .filter((m) => m.content && !m.content.startsWith("❌"))
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: validMessages.length > 0 ? validMessages : [{ role: "user", content: userVoiceText }],
          language: language,
        }),
      });

      const data = await res.json();
      const answer = data.text || "দুঃখিত Nafi sir, কোনো সঠিক উত্তর পাওয়া যায়নি। আবার বলুন।";

      const aiMessage: ChatMessageType = {
        id: Math.random().toString(36).substring(2),
        role: "model",
        content: answer,
        timestamp: Date.now(),
      };

      setSessions((prev) =>
        prev.map((s) =>
          s.id === activeSessionId
            ? {
                ...s,
                updatedAt: Date.now(),
                messages: [...s.messages, aiMessage],
              }
            : s
        )
      );

      return answer;
    } catch (e) {
      return "দুঃখিত, সংযোগে ত্রুটি দেখা দিয়েছে।";
    }
  };

  const handleSendAnalysisToChat = (markdown: string, title: string, mcqSet?: MCQSet) => {
    const aiMessage: ChatMessageType = {
      id: Math.random().toString(36).substring(2),
      role: "model",
      content: markdown,
      timestamp: Date.now(),
      mcqSet: mcqSet,
    };

    setSessions((prev) =>
      prev.map((s) =>
        s.id === activeSessionId
          ? {
              ...s,
              title: title || s.title,
              updatedAt: Date.now(),
              messages: [...s.messages, aiMessage],
            }
          : s
      )
    );
  };

  const handlePlaySpeech = (msgId: string, text: string) => {
    setActiveAudioMsgId(msgId);
    speechController.speak(text, voiceSettings, msgId);
  };

  const handleStopSpeech = () => {
    speechController.stop();
    setActiveAudioMsgId(null);
  };

  const handleUpdateVoiceSettings = (newSettings: VoiceSettings) => {
    setVoiceSettings(newSettings);
    localStorage.setItem(STORAGE_KEY_VOICE, JSON.stringify(newSettings));
  };

  return (
    <div className="flex h-screen bg-[#0b0f17] text-slate-100 font-sans overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={setActiveSessionId}
        onNewChat={createNewSession}
        onDeleteSession={handleDeleteSession}
        onTogglePinSession={handleTogglePinSession}
        onOpenRenameModal={(session) => setRenameTargetSession(session)}
        onOpenPromptEnhancer={() => setIsPromptEnhancerOpen(true)}
        onOpenFileResearch={() => setIsFileResearchOpen(true)}
        onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
        onOpenGmailModal={() => setIsGmailModalOpen(true)}
        userAccount={userAccount}
        isOpen={isSidebarOpen}
        onCloseMobile={() => setIsSidebarOpen(false)}
        language={language}
        onChangeLanguage={setLanguage}
      />

      {/* Main View Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden min-w-0">
        {/* Header */}
        <Header
          currentSession={activeSession}
          onNewChat={createNewSession}
          onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          onOpenPromptEnhancer={() => setIsPromptEnhancerOpen(true)}
          onOpenFileResearch={() => setIsFileResearchOpen(true)}
          onOpenVoiceSettings={() => setIsVoiceSettingsOpen(true)}
          onOpenVoiceCallModal={() => setIsVoiceCallOpen(true)}
          onOpenGmailModal={() => setIsGmailModalOpen(true)}
          userAccount={userAccount}
          isSpeaking={!!activeAudioMsgId}
          onStopSpeech={handleStopSpeech}
          language={language}
          onChangeLanguage={setLanguage}
          voiceSettings={voiceSettings}
          onUpdateVoiceSettings={setVoiceSettings}
        />

        {/* Chat Messages Stream or Hero View */}
        <div className="flex-1 overflow-y-auto">
          {activeSession.messages.length === 0 ? (
            /* Hero View replica */
            <div className="max-w-3xl mx-auto py-12 px-4 text-center space-y-6">
              {/* Glowing N Logo Badge */}
              <div className="w-20 h-20 rounded-2xl bg-[#131926] border border-slate-700/80 p-3 mx-auto shadow-2xl shadow-cyan-500/20 flex flex-col items-center justify-center space-y-1 relative group cursor-pointer hover:scale-105 transition-transform">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 via-indigo-500 to-pink-500 p-0.5 shadow-lg">
                  <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                    <span className="text-xl font-black bg-gradient-to-r from-cyan-400 to-pink-400 bg-clip-text text-transparent font-sans">
                      N
                    </span>
                  </div>
                </div>
                <span className="text-[9px] font-extrabold tracking-widest text-slate-300 uppercase">
                  NAFIGPT
                </span>
              </div>

              {/* Headline & Subtext */}
              <div className="space-y-2">
                <h2 className="text-3xl sm:text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-purple-300 to-pink-300 tracking-tight">
                  How can I help you today?
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto leading-relaxed">
                  Send PDF, Word, PowerPoint, Excel, images, code, or any file. I can explain, translate, summarize, and turn content into serial exam-style MCQs.
                </p>
              </div>

              {/* Action Pills Grid */}
              <div className="flex flex-wrap items-center justify-center gap-2 max-w-xl mx-auto pt-3">
                <button
                  onClick={() => setIsCameraOpen(true)}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-cyan-500/50"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Explain photo</span>
                </button>

                <button
                  onClick={() => handleSendMessage("গবেষণা ও পড়ার জন্য আমাকে সেরা এডভাইস দিন:", [])}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-purple-500/50"
                >
                  <GraduationCap className="w-3.5 h-3.5 text-purple-400" />
                  <span>Get advice</span>
                </button>

                <button
                  onClick={() => setIsFileResearchOpen(true)}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-emerald-500/50"
                >
                  <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Analyze data</span>
                </button>

                <button
                  onClick={() => handleSendMessage("একটি পাইথন বা টাইপস্ক্রিপ্ট কোড এক্সাম্পল দাও:", [])}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-blue-500/50"
                >
                  <Code2 className="w-3.5 h-3.5 text-blue-400" />
                  <span>Code</span>
                </button>

                <button
                  onClick={() => handleSendMessage("বাংলা ও ইংরেজিতে যেকোনো টেক্সট অনুবাদ করার নিয়ম বলুন:", [])}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-sky-500/50"
                >
                  <Globe className="w-3.5 h-3.5 text-sky-400" />
                  <span>Translate</span>
                </button>

                <button
                  onClick={() => setIsFileResearchOpen(true)}
                  className="px-4 py-2 bg-[#121824] hover:bg-slate-800 border border-slate-700/80 rounded-full text-xs font-semibold text-slate-200 flex items-center space-x-2 transition-all hover:border-pink-500/50"
                >
                  <BrainCircuit className="w-3.5 h-3.5 text-pink-400" />
                  <span>MCQ</span>
                </button>
              </div>
            </div>
          ) : (
            <div>
              {activeSession.messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg}
                  voiceSettings={voiceSettings}
                  activeAudioMsgId={activeAudioMsgId}
                  onPlaySpeech={handlePlaySpeech}
                  onStopSpeech={handleStopSpeech}
                />
              ))}

              {/* Loading Indicator */}
              {isLoading && (
                <div className="py-4 px-6 bg-slate-900/50 border-y border-slate-800/50">
                  <div className="max-w-4xl mx-auto flex items-center space-x-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 via-indigo-500 to-pink-500 flex items-center justify-center text-slate-950 shadow-md">
                      <Sparkles className="w-4 h-4 animate-spin" />
                    </div>
                    <div className="flex items-center space-x-2 text-xs font-medium text-slate-400">
                      <span>NAFIGPT is thinking... (উত্তর তৈরি হচ্ছে)</span>
                      <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Bottom Input Area */}
        <ChatInput
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          onOpenPromptEnhancer={() => setIsPromptEnhancerOpen(true)}
          onOpenFileResearch={() => setIsFileResearchOpen(true)}
          onOpenCamera={() => setIsCameraOpen(true)}
        />
      </div>

      {/* Modals */}
      <PromptEnhancerModal
        isOpen={isPromptEnhancerOpen}
        onClose={() => setIsPromptEnhancerOpen(false)}
        onUsePromptInChat={(enhancedPrompt) => {
          handleSendMessage(enhancedPrompt, []);
        }}
      />

      <FileResearchModal
        isOpen={isFileResearchOpen}
        onClose={() => setIsFileResearchOpen(false)}
        onSendAnalysisToChat={handleSendAnalysisToChat}
      />

      <VoiceSettingsModal
        isOpen={isVoiceSettingsOpen}
        onClose={() => setIsVoiceSettingsOpen(false)}
        settings={voiceSettings}
        onUpdateSettings={handleUpdateVoiceSettings}
      />

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapturePhoto={(photoFile) => {
          handleSendMessage("Please analyze this photo carefully and explain what is shown in detail in Bengali and English:", [photoFile]);
        }}
      />

      <LiveVoiceCallModal
        isOpen={isVoiceCallOpen}
        onClose={() => setIsVoiceCallOpen(false)}
        voiceSettings={voiceSettings}
        onSendVoiceMessage={handleSendVoiceMessageAndGetText}
      />

      <GmailAuthModal
        isOpen={isGmailModalOpen}
        onClose={() => setIsGmailModalOpen(false)}
        userAccount={userAccount}
        onUpdateUserAccount={setUserAccount}
      />

      {renameTargetSession && (
        <RenameChatModal
          isOpen={!!renameTargetSession}
          onClose={() => setRenameTargetSession(null)}
          currentTitle={renameTargetSession.title}
          onRename={(newTitle) => handleRenameSession(renameTargetSession.id, newTitle)}
        />
      )}
    </div>
  );
}
