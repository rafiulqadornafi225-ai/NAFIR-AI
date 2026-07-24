import React, { useState } from "react";
import {
  Sparkles,
  Plus,
  Download,
  Menu,
  Volume2,
  VolumeX,
  Languages,
  Wand2,
  FileSearch,
  Mail,
  CheckCircle2,
  PhoneCall,
  Activity,
  Radio,
} from "lucide-react";
import { ChatSession, UserAccount, VoiceSettings } from "../types";
import { exportChatAsMarkdown, exportChatAsTXT, exportChatAsJSON, printOrSaveAsPDF } from "../lib/export";

interface HeaderProps {
  currentSession: ChatSession;
  onNewChat: () => void;
  onToggleSidebar: () => void;
  onOpenPromptEnhancer: () => void;
  onOpenFileResearch: () => void;
  onOpenVoiceSettings: () => void;
  onOpenVoiceCallModal: () => void;
  onOpenGmailModal: () => void;
  userAccount: UserAccount;
  isSpeaking: boolean;
  onStopSpeech: () => void;
  language: string;
  onChangeLanguage: (lang: string) => void;
  voiceSettings?: VoiceSettings;
  onUpdateVoiceSettings?: (newSettings: VoiceSettings) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentSession,
  onNewChat,
  onToggleSidebar,
  onOpenPromptEnhancer,
  onOpenFileResearch,
  onOpenVoiceSettings,
  onOpenVoiceCallModal,
  onOpenGmailModal,
  userAccount,
  isSpeaking,
  onStopSpeech,
  language,
  onChangeLanguage,
  voiceSettings,
  onUpdateVoiceSettings,
}) => {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showLangMenu, setShowLangMenu] = useState(false);

  const isFemale = voiceSettings?.voiceGender !== "male";

  const handleToggleVoiceGender = () => {
    if (!voiceSettings || !onUpdateVoiceSettings) return;
    const nextGender = isFemale ? "male" : "female";
    onUpdateVoiceSettings({
      ...voiceSettings,
      voiceGender: nextGender,
      pitch: nextGender === "female" ? 1.25 : 0.95,
    });
  };

  const languages = [
    { code: "Bengali", label: "বাংলা (Bengali)", flag: "🇧🇩" },
    { code: "English", label: "English", flag: "🇺🇸" },
    { code: "Arabic", label: "العربية (Arabic)", flag: "🇸🇦" },
    { code: "Hindi", label: "हिन्दी (Hindi)", flag: "🇮🇳" },
    { code: "Spanish", label: "Español", flag: "🇪🇸" },
    { code: "French", label: "Français", flag: "🇫🇷" },
    { code: "Japanese", label: "日本語 (Japanese)", flag: "🇯🇵" },
    { code: "Auto", label: "Auto Detect (সব ভাষা)", flag: "🌐" },
  ];

  const handlePrintPDF = () => {
    let bodyHtml = "";
    currentSession.messages.forEach((msg) => {
      const cls = msg.role === "user" ? "msg user" : "msg";
      const sender = msg.role === "user" ? "You" : "NAFIGPT";
      bodyHtml += `<div class="${cls}">
        <div class="meta">${sender} - ${new Date(msg.timestamp).toLocaleTimeString()}</div>
        <div>${msg.content.replace(/\n/g, "<br/>")}</div>
      </div>`;
    });
    printOrSaveAsPDF(currentSession.title || "NAFIGPT Conversation", bodyHtml);
    setShowDownloadMenu(false);
  };

  return (
    <header className="sticky top-0 z-30 flex h-14 md:h-16 items-center justify-between border-b border-slate-800/80 bg-[#0b0f17]/95 backdrop-blur-md px-3 md:px-5 transition-colors">
      {/* Left Branding */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex flex-col">
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-cyan-400 text-base md:text-lg tracking-wider font-sans">
              NAFIGPT
            </span>
          </div>
          <span className="text-[11px] text-slate-400 -mt-1 font-medium">
            {currentSession.title || "New chat"}
          </span>
        </div>
      </div>

      {/* Right Controls matching screenshot */}
      <div className="flex items-center space-x-2 md:space-x-3">
        {/* Voice Persona & Language Badge */}
        <button
          onClick={onOpenVoiceSettings}
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-slate-800/90 hover:bg-slate-800 border border-slate-700/80 text-xs font-semibold text-slate-200 transition-all hover:border-cyan-500/50"
          title="Change Voice Persona and Languages (Bengali & English)"
        >
          <span className="text-cyan-400 font-bold">
            {isFemale ? "👧 Sweet Female" : "👦 Male Persona"}
          </span>
          <span className="text-slate-500">•</span>
          <span className="text-emerald-400 font-medium">🇧🇩/🇺🇸 BN & EN</span>
        </button>

        {/* Quick Language Selector */}
        <div className="relative hidden md:block">
          <button
            onClick={() => setShowLangMenu(!showLangMenu)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-xs font-bold text-slate-300 transition-colors"
            title="Select Output Language"
          >
            <Languages className="w-3.5 h-3.5 text-cyan-400" />
            <span>{language === "Bengali" ? "🇧🇩 বাংলা" : language === "English" ? "🇺🇸 English" : "🌐 " + language}</span>
          </button>

          {showLangMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Voice & AI Language
              </div>
              {languages.map((l) => (
                <button
                  key={l.code}
                  onClick={() => {
                    onChangeLanguage(l.code);
                    setShowLangMenu(false);
                  }}
                  className={`w-full text-left px-3.5 py-2 text-xs transition-colors flex items-center space-x-2 ${
                    language === l.code ? "bg-cyan-500/10 text-cyan-400 font-bold" : "text-slate-300 hover:bg-slate-800"
                  }`}
                >
                  <span>{l.flag}</span>
                  <span>{l.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Glowing Blue "Voice" Call Button */}
        <button
          onClick={onOpenVoiceCallModal}
          className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-extrabold text-xs shadow-lg shadow-cyan-500/25 active:scale-95 transition-all"
          title="Start Live Voice Call (Talk in Bengali & English)"
        >
          <div className="flex items-center space-x-0.5">
            <span className="w-0.5 h-3 bg-slate-950 rounded-full animate-pulse" />
            <span className="w-0.5 h-4 bg-slate-950 rounded-full animate-pulse [animation-delay:0.1s]" />
            <span className="w-0.5 h-2 bg-slate-950 rounded-full animate-pulse [animation-delay:0.2s]" />
          </div>
          <span className="ml-1 tracking-tight">Voice</span>
        </button>

        {/* Gmail Sync Verification Button */}
        <button
          onClick={onOpenGmailModal}
          className={`flex items-center space-x-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all ${
            userAccount.isSignedIn
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800"
          }`}
          title="Gmail Account Sync"
        >
          {userAccount.isSignedIn ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden md:inline text-[11px]">{userAccount.email.split("@")[0]}</span>
            </>
          ) : (
            <>
              <Mail className="w-3.5 h-3.5 text-red-400" />
              <span className="hidden md:inline text-[11px]">Sync Gmail</span>
            </>
          )}
        </button>

        {/* Download Chat Menu */}
        <div className="relative">
          <button
            onClick={() => setShowDownloadMenu(!showDownloadMenu)}
            className="p-2 text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-800 border border-slate-700/60 rounded-xl transition-colors"
            title="Download Chat History"
          >
            <Download className="w-4 h-4" />
          </button>

          {showDownloadMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl py-2 z-50">
              <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Export Chat History
              </div>
              <button
                onClick={() => {
                  exportChatAsMarkdown(currentSession);
                  setShowDownloadMenu(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-between"
              >
                <span>Download as Markdown (.md)</span>
                <span className="text-[10px] text-slate-400 font-mono">MD</span>
              </button>

              <button
                onClick={handlePrintPDF}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-between"
              >
                <span>Download / Print PDF</span>
                <span className="text-[10px] text-slate-400 font-mono">PDF</span>
              </button>

              <button
                onClick={() => {
                  exportChatAsTXT(currentSession);
                  setShowDownloadMenu(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-between"
              >
                <span>Download as Text (.txt)</span>
                <span className="text-[10px] text-slate-400 font-mono">TXT</span>
              </button>

              <button
                onClick={() => {
                  exportChatAsJSON(currentSession);
                  setShowDownloadMenu(false);
                }}
                className="w-full text-left px-3.5 py-2 text-xs text-slate-200 hover:bg-slate-800 transition-colors flex items-center justify-between"
              >
                <span>Download Backup (.json)</span>
                <span className="text-[10px] text-slate-400 font-mono">JSON</span>
              </button>
            </div>
          )}
        </div>

        {/* Plus New Chat */}
        <button
          onClick={onNewChat}
          className="p-2 text-slate-200 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-xl transition-colors"
          title="New Chat"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

