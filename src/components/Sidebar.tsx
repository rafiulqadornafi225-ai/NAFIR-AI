import React, { useState, useEffect } from "react";
import {
  Plus,
  MessageSquare,
  Wand2,
  FileText,
  Volume2,
  Trash2,
  X,
  Sparkles,
  HelpCircle,
  FileQuestion,
  Pin,
  Edit2,
  Download,
  Mail,
  ShieldCheck,
  CheckCircle2,
  Smartphone,
  Info,
} from "lucide-react";
import { ChatSession, UserAccount } from "../types";

interface SidebarProps {
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  onTogglePinSession: (id: string) => void;
  onOpenRenameModal: (session: ChatSession) => void;
  onOpenPromptEnhancer: () => void;
  onOpenFileResearch: () => void;
  onOpenVoiceSettings: () => void;
  onOpenGmailModal: () => void;
  userAccount: UserAccount;
  isOpen: boolean;
  onCloseMobile: () => void;
  language: string;
  onChangeLanguage: (lang: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  onTogglePinSession,
  onOpenRenameModal,
  onOpenPromptEnhancer,
  onOpenFileResearch,
  onOpenVoiceSettings,
  onOpenGmailModal,
  userAccount,
  isOpen,
  onCloseMobile,
  language,
  onChangeLanguage,
}) => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isAppInstalled, setIsAppInstalled] = useState<boolean>(false);
  const [showInstallGuide, setShowInstallGuide] = useState<boolean>(false);

  useEffect(() => {
    // Check if running in PWA standalone mode
    const checkStandalone =
      typeof window !== "undefined" &&
      (window.matchMedia("(display-mode: standalone)").matches ||
        (window.navigator as any).standalone === true);

    if (checkStandalone) {
      setIsAppInstalled(true);
    }

    window.addEventListener("beforeinstallprompt", (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    window.addEventListener("appinstalled", () => {
      setIsAppInstalled(true);
    });
  }, []);

  const handleInstallApp = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === "accepted") {
        setIsAppInstalled(true);
      }
      setDeferredPrompt(null);
    } else {
      // Show elegant guide modal instead of raw JS alerts or error popups
      setShowInstallGuide(true);
    }
  };

  const pinnedSessions = sessions.filter((s) => s.pinned);
  const regularSessions = sessions.filter((s) => !s.pinned);

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40 md:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 bg-[#080b11] text-slate-100 flex flex-col border-r border-slate-800/80 transform transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Action */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <button
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-cyan-500 via-indigo-600 to-pink-600 hover:from-cyan-400 hover:to-pink-500 text-slate-950 font-black text-xs rounded-2xl shadow-lg shadow-cyan-500/20 transition-all transform active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>New Chat (নতুন চ্যাট)</span>
          </button>

          <button
            onClick={onCloseMobile}
            className="p-1.5 text-slate-400 hover:text-white md:hidden ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Studio Tools Navigation */}
        <div className="p-3 border-b border-slate-800/80 space-y-1.5">
          <div className="px-2 py-1 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest">
            AI Studio Tools
          </div>

          <button
            onClick={() => {
              onOpenFileResearch();
              onCloseMobile();
            }}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-emerald-300 bg-emerald-950/30 hover:bg-emerald-900/40 border border-emerald-800/50 rounded-xl transition-colors"
          >
            <FileQuestion className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-left">
              <div className="font-bold">MCQ & File Research</div>
              <div className="text-[10px] text-emerald-400/70">Analyze PDF, Docs & MCQs</div>
            </div>
          </button>

          <button
            onClick={() => {
              onOpenPromptEnhancer();
              onCloseMobile();
            }}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-amber-300 bg-amber-950/30 hover:bg-amber-900/40 border border-amber-800/50 rounded-xl transition-colors"
          >
            <Wand2 className="w-4 h-4 text-amber-400 shrink-0" />
            <div className="text-left">
              <div className="font-bold">Smart Prompt Optimizer</div>
              <div className="text-[10px] text-amber-400/70">10x detailed AI prompts</div>
            </div>
          </button>

          <button
            onClick={() => {
              onOpenVoiceSettings();
              onCloseMobile();
            }}
            className="w-full flex items-center space-x-2.5 px-3 py-2 text-xs font-semibold text-pink-300 bg-pink-950/30 hover:bg-pink-900/40 border border-pink-800/50 rounded-xl transition-colors"
          >
            <Volume2 className="w-4 h-4 text-pink-400 shrink-0" />
            <div className="text-left">
              <div className="font-bold">Voice Settings</div>
              <div className="text-[10px] text-pink-400/70">Female & Male voice tone</div>
            </div>
          </button>
        </div>

        {/* Sessions History List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3">
          {/* Pinned Chats */}
          {pinnedSessions.length > 0 && (
            <div className="space-y-1">
              <div className="px-2 py-1 text-[10px] font-extrabold text-amber-400 uppercase tracking-widest flex items-center space-x-1">
                <Pin className="w-3 h-3 text-amber-400" />
                <span>Pinned Chats</span>
              </div>
              {pinnedSessions.map((session) => (
                <ChatItem
                  key={session.id}
                  session={session}
                  isActive={session.id === activeSessionId}
                  onSelect={() => {
                    onSelectSession(session.id);
                    onCloseMobile();
                  }}
                  onDelete={() => onDeleteSession(session.id)}
                  onTogglePin={() => onTogglePinSession(session.id)}
                  onRename={() => onOpenRenameModal(session)}
                />
              ))}
            </div>
          )}

          {/* Regular Chat History */}
          <div className="space-y-1">
            <div className="px-2 py-1 text-[10px] font-extrabold text-slate-500 uppercase tracking-widest flex items-center justify-between">
              <span>Lifetime Chat History</span>
              <span className="text-[10px] text-slate-500">{sessions.length} chats</span>
            </div>

            {sessions.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-600">No chat history yet</div>
            ) : (
              regularSessions.map((session) => (
                <ChatItem
                  key={session.id}
                  session={session}
                  isActive={session.id === activeSessionId}
                  onSelect={() => {
                    onSelectSession(session.id);
                    onCloseMobile();
                  }}
                  onDelete={() => onDeleteSession(session.id)}
                  onTogglePin={() => onTogglePinSession(session.id)}
                  onRename={() => onOpenRenameModal(session)}
                />
              ))
            )}
          </div>
        </div>

        {/* Gmail Sync Status & Install App */}
        <div className="p-3 border-t border-slate-800/80 space-y-2 bg-slate-950/80">
          <button
            onClick={onOpenGmailModal}
            className="w-full p-2.5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center space-x-2.5 text-left transition-colors"
          >
            <div
              className={`p-1.5 rounded-xl ${
                userAccount.isSignedIn
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-cyan-500/20 text-cyan-400"
              }`}
            >
              {userAccount.isSignedIn ? (
                <ShieldCheck className="w-4 h-4" />
              ) : (
                <Mail className="w-4 h-4" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-bold text-slate-200 truncate">
                {userAccount.isSignedIn ? userAccount.name : "Sign in to NAFIGPT"}
              </div>
              <div className="text-[10px] text-slate-400 truncate">
                {userAccount.isSignedIn ? userAccount.email : "Verify Google Account"}
              </div>
            </div>
          </button>

          {/* Install App Button or Installed Badge */}
          {isAppInstalled ? (
            <div className="w-full py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>NAFIGPT App Installed</span>
            </div>
          ) : (
            <button
              onClick={handleInstallApp}
              className="w-full py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded-xl flex items-center justify-center space-x-1.5 transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Install NAFIGPT App</span>
            </button>
          )}
        </div>
      </aside>

      {/* Install Guide Modal */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-sm bg-[#0c101c] border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Smartphone className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Install NAFIGPT App</h3>
              </div>
              <button
                onClick={() => setShowInstallGuide(false)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300 bg-slate-900 p-3 rounded-2xl border border-slate-800">
              <p className="font-semibold text-cyan-300">
                To install NAFIGPT as a standalone mobile app:
              </p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-400">
                <li>Tap your browser menu (⋮ or Share icon).</li>
                <li>
                  Select <strong className="text-white">"Add to Home Screen"</strong> or{" "}
                  <strong className="text-white">"Install App"</strong>.
                </li>
                <li>Launch NAFIGPT directly from your home screen anytime!</li>
              </ol>
            </div>

            <button
              onClick={() => setShowInstallGuide(false)}
              className="w-full py-2.5 bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl shadow-lg"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

interface ChatItemProps {
  session: ChatSession;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onTogglePin: () => void;
  onRename: () => void;
}

const ChatItem: React.FC<ChatItemProps> = ({
  session,
  isActive,
  onSelect,
  onDelete,
  onTogglePin,
  onRename,
}) => {
  return (
    <div
      onClick={onSelect}
      className={`group relative flex items-center justify-between rounded-xl px-3 py-2 text-xs transition-all cursor-pointer ${
        isActive
          ? "bg-slate-800 text-white font-semibold border border-slate-700/80 shadow-sm"
          : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200"
      }`}
    >
      <div className="flex items-center space-x-2 min-w-0 pr-12">
        <MessageSquare
          className={`w-3.5 h-3.5 shrink-0 ${
            session.pinned ? "text-amber-400" : "text-indigo-400"
          }`}
        />
        <span className="truncate">{session.title || "New Chat"}</span>
      </div>

      <div className="absolute right-2 opacity-0 group-hover:opacity-100 flex items-center space-x-1 bg-slate-800/90 rounded-lg p-0.5 transition-opacity">
        <button
          onClick={(e) => {
            e.stopPropagation();
            onTogglePin();
          }}
          className={`p-1 hover:text-amber-400 ${
            session.pinned ? "text-amber-400" : "text-slate-400"
          }`}
          title={session.pinned ? "Unpin Chat" : "Pin Chat to Top"}
        >
          <Pin className="w-3 h-3" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onRename();
          }}
          className="p-1 text-slate-400 hover:text-cyan-400"
          title="Rename Chat"
        >
          <Edit2 className="w-3 h-3" />
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="p-1 text-slate-400 hover:text-rose-400"
          title="Delete Chat"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
