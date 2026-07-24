import React, { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Copy,
  Check,
  Volume2,
  VolumeX,
  Download,
  FileText,
  Sparkles,
  User,
  Bot,
  HelpCircle,
} from "lucide-react";
import { ChatMessage as ChatMessageType, VoiceSettings } from "../types";
import { speechController } from "../lib/speech";
import { exportSingleMessageAsTXT } from "../lib/export";
import { McqQuizPlayer } from "./McqQuizPlayer";

interface ChatMessageProps {
  message: ChatMessageType;
  voiceSettings: VoiceSettings;
  activeAudioMsgId: string | null;
  onPlaySpeech: (msgId: string, text: string) => void;
  onStopSpeech: () => void;
}

export const ChatMessage: React.FC<ChatMessageProps> = ({
  message,
  voiceSettings,
  activeAudioMsgId,
  onPlaySpeech,
  onStopSpeech,
}) => {
  const [copied, setCopied] = useState(false);
  const isUser = message.role === "user";
  const isSpeaking = activeAudioMsgId === message.id;

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleToggleAudio = () => {
    if (isSpeaking) {
      onStopSpeech();
    } else {
      onPlaySpeech(message.id, message.content);
    }
  };

  return (
    <div
      className={`py-4 px-3 sm:px-6 transition-colors ${
        isUser
          ? "bg-transparent"
          : "bg-slate-50/80 dark:bg-slate-800/40 border-y border-slate-200/60 dark:border-slate-800/60"
      }`}
    >
      <div className="max-w-4xl mx-auto flex items-start space-x-3 md:space-x-4">
        {/* Avatar */}
        <div className="shrink-0 mt-0.5">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 shadow-sm">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Box */}
        <div className="flex-1 overflow-hidden space-y-3">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="font-bold text-xs md:text-sm text-slate-900 dark:text-slate-100">
                {isUser ? "You" : "Nafis ChatGPT"}
              </span>
              <span className="text-[11px] text-slate-400">
                {new Date(message.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>

            {/* Actions Bar for AI responses */}
            {!isUser && (
              <div className="flex items-center space-x-1">
                {/* Speech Button */}
                <button
                  onClick={handleToggleAudio}
                  className={`p-1.5 rounded-lg text-xs transition-colors ${
                    isSpeaking
                      ? "text-rose-500 bg-rose-50 dark:bg-rose-950/60 animate-pulse"
                      : "text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                  title={isSpeaking ? "Stop Voice" : "Listen (Female Voice)"}
                >
                  {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                {/* Copy Button */}
                <button
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Copy Text"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                </button>

                {/* Download Message */}
                <button
                  onClick={() => exportSingleMessageAsTXT(message)}
                  className="p-1.5 rounded-lg text-xs text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Download Message as TXT"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>

          {/* Attached Files Badges */}
          {message.files && message.files.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {message.files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 text-xs text-indigo-700 dark:text-indigo-300"
                >
                  <FileText className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate max-w-[150px] font-medium">{file.fileName}</span>
                  <span className="text-[10px] opacity-70">({Math.round(file.fileSize / 1024)}KB)</span>
                </div>
              ))}
            </div>
          )}

          {/* Content Body */}
          <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-200 prose dark:prose-invert max-w-none break-words">
            <Markdown remarkPlugins={[remarkGfm]}>{message.content}</Markdown>
          </div>

          {/* MCQ Interactive Player if generated */}
          {message.mcqSet && (
            <div className="pt-2">
              <McqQuizPlayer mcqSet={message.mcqSet} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
