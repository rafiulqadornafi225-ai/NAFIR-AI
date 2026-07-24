import React, { useState } from "react";
import { Wand2, X, Copy, Check, Sparkles, Send, ArrowRight, Lightbulb } from "lucide-react";
import { PromptEnhancerResult } from "../types";

interface PromptEnhancerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUsePromptInChat: (prompt: string) => void;
}

export const PromptEnhancerModal: React.FC<PromptEnhancerModalProps> = ({
  isOpen,
  onClose,
  onUsePromptInChat,
}) => {
  const [rawInput, setRawInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PromptEnhancerResult | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleEnhance = async () => {
    if (!rawInput.trim() || loading) return;

    setLoading(true);
    try {
      const res = await fetch("/api/enhance-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rawPrompt: rawInput }),
      });
      const data = await res.json();
      if (data.success) {
        setResult({
          enhancedPrompt: data.enhancedPrompt,
          explanation: data.explanation,
          suggestedFollowUps: data.suggestedFollowUps || [],
        });
      } else {
        alert(data.error || "Failed to generate prompt.");
      }
    } catch (err) {
      console.error(err);
      alert("Error enhancing prompt.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    if (!result) return;
    navigator.clipboard.writeText(result.enhancedPrompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-indigo-500/10 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-amber-500 text-white shadow-lg shadow-amber-500/30">
              <Wand2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                AI Smart Prompt Creator (এআই প্রম্পট অপটিমাইজার)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Turn rough ideas into world-class prompts for 10x better AI responses
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-5 overflow-y-auto flex-1">
          {/* Input Box */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center justify-between">
              <span>Your Rough Idea or Goal (আপনার আইডিয়া বা ধারণা লিখুন)</span>
              <span className="text-[11px] text-slate-400 font-normal">Bangla / English</span>
            </label>
            <textarea
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder="e.g. 'Write an essay on climate change' or 'আমাকে ডিজিটাল মার্কেটিং শেখার একটা প্ল্যান বানাই দাও'..."
              rows={3}
              className="w-full p-3.5 bg-slate-50 dark:bg-slate-800/80 border border-slate-300 dark:border-slate-700 rounded-2xl text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:ring-2 focus:ring-amber-500 focus:outline-none transition-all resize-none"
            />
          </div>

          {/* Action Generate Button */}
          <button
            onClick={handleEnhance}
            disabled={!rawInput.trim() || loading}
            className="w-full py-3 bg-gradient-to-r from-amber-500 via-purple-600 to-indigo-600 hover:from-amber-600 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-sm rounded-2xl shadow-xl shadow-amber-500/20 transition-all flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Crafting Elite Prompt... (প্রম্পট তৈরি হচ্ছে...)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Master Prompt (স্মার্ট প্রম্পট তৈরি করুন)</span>
              </>
            )}
          </button>

          {/* Output Results Card */}
          {result && (
            <div className="space-y-4 pt-4 border-t border-slate-200 dark:border-slate-800 animate-in fade-in">
              <div className="p-4 bg-slate-900 rounded-2xl border border-amber-500/30 text-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 rounded-full flex items-center space-x-1">
                    <Sparkles className="w-3 h-3" />
                    <span>Enhanced Master Prompt</span>
                  </span>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={handleCopy}
                      className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs transition-colors flex items-center space-x-1"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? "Copied" : "Copy"}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-sm font-mono text-amber-200 whitespace-pre-wrap leading-relaxed max-h-60 overflow-y-auto">
                  {result.enhancedPrompt}
                </div>

                {/* Explanation */}
                <div className="flex items-start space-x-2 text-xs text-slate-300 bg-amber-950/30 p-2.5 rounded-xl border border-amber-800/40">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-amber-300">Why this works better: </span>
                    {result.explanation}
                  </div>
                </div>
              </div>

              {/* Action Use Prompt in Chat */}
              <button
                onClick={() => {
                  onUsePromptInChat(result.enhancedPrompt);
                  onClose();
                }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
              >
                <span>Send to Nafis ChatGPT (চ্যাটে মেসেজ দিন)</span>
                <Send className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
