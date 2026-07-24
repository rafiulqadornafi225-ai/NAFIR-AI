import React, { useState, useEffect } from "react";
import { Volume2, X, Play, Settings2, Check, User, Sparkles, Globe, Mic, Radio } from "lucide-react";
import { VoiceSettings } from "../types";
import { speechController } from "../lib/speech";

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: VoiceSettings;
  onUpdateSettings: (newSettings: VoiceSettings) => void;
}

export const VoiceSettingsModal: React.FC<VoiceSettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
}) => {
  const [localSettings, setLocalSettings] = useState<VoiceSettings>(settings);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [isPlayingTest, setIsPlayingTest] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
    const available = speechController.getAvailableVoices();
    setVoices(available);

    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = () => {
        setVoices(speechController.getAvailableVoices());
      };
    }
  }, [settings, isOpen]);

  if (!isOpen) return null;

  const handleTestVoice = (langMode: "bn" | "en") => {
    const isFemale = (localSettings.voiceGender || "female") === "female";

    let testText = "";
    if (langMode === "bn") {
      testText = isFemale
        ? "হ্যালো Nafi sir! আমি NAFIGPT-এর সুইট ফিমেল ভয়েস অ্যাসিস্ট্যান্ট। আমি আপনার সাথে মিষ্টি ও সুন্দরভাবে বাংলায় কথা বলতে পারি।"
        : "হ্যালো Nafi sir! আমি NAFIGPT-এর মেল ভয়েস। আমি সাবলীল ও স্পষ্ট কণ্ঠে আপনার সব প্রশ্নের উত্তর দিতে তৈরি।";
    } else {
      testText = isFemale
        ? "Hello Nafi sir! I am your NAFIGPT sweet female voice assistant. I can speak fluently in English and Bengali whenever you wish."
        : "Hello Nafi sir! I am NAFIGPT. I am fully ready to converse with you in clear, fluent English and Bengali.";
    }

    const testSettings: VoiceSettings = {
      ...localSettings,
      pitch: localSettings.pitch || (isFemale ? 1.25 : 0.95),
      rate: localSettings.rate || 0.95,
      language: langMode === "bn" ? "bn-BD" : "en-US",
    };

    setIsPlayingTest(true);
    speechController.speak(testText, testSettings, "test_voice_preview", () => {
      setIsPlayingTest(false);
    });
  };

  const handleSave = () => {
    onUpdateSettings(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-xl animate-in fade-in">
      <div className="w-full max-w-lg bg-[#0b0f1a] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modern Glowing Header */}
        <div className="p-5 bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/30">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center space-x-2">
                <span>AI Voice Assistant Settings</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                  NEW
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                ভয়েস টিউন, মিষ্টি টোন, গতি ও বাংলা/ইংরেজি মাল্টিলিঙ্গুয়াল কথা
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-2xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5 overflow-y-auto">
          {/* Persona Presets */}
          <div className="space-y-2">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>Voice Persona Tone (ভয়েস টোন সিলেক্ট করুন)</span>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() =>
                  setLocalSettings({
                    ...localSettings,
                    voiceGender: "female",
                    pitch: 1.25,
                    rate: 0.95,
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                  localSettings.voiceGender === "female"
                    ? "bg-gradient-to-br from-pink-950/40 to-purple-950/40 border-pink-500 text-white shadow-lg shadow-pink-500/10"
                    : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-base">👧</span>
                  <span className="font-bold text-xs text-pink-300">Sweet Female Voice</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  মিষ্টি সুমিষ্ট গলার আওয়াজ (উচ্চ পিচ, সাবলীল উচ্চারণ)
                </p>
              </button>

              <button
                onClick={() =>
                  setLocalSettings({
                    ...localSettings,
                    voiceGender: "male",
                    pitch: 0.95,
                    rate: 0.95,
                  })
                }
                className={`p-3.5 rounded-2xl border text-left transition-all relative overflow-hidden ${
                  localSettings.voiceGender === "male"
                    ? "bg-gradient-to-br from-indigo-950/40 to-blue-950/40 border-indigo-500 text-white shadow-lg shadow-indigo-500/10"
                    : "bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-base">👦</span>
                  <span className="font-bold text-xs text-indigo-300">Natural Male Voice</span>
                </div>
                <p className="text-[11px] text-slate-400 leading-tight">
                  স্পষ্ট ও ভদ্র পুরুষালী কণ্ঠ (গম্ভীর ও পরিষ্কার)
                </p>
              </button>
            </div>
          </div>

          {/* Speed & Pitch Controls */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 space-y-4">
            {/* Speed / Rate Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>Speaking Speed (কথা বলার স্পিড)</span>
                <span className="text-cyan-400 font-mono font-bold">{localSettings.rate || 0.95}x</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="1.5"
                step="0.05"
                value={localSettings.rate || 0.95}
                onChange={(e) => setLocalSettings({ ...localSettings, rate: parseFloat(e.target.value) })}
                className="w-full accent-cyan-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                <span>Slow (ধীরে)</span>
                <span>Normal</span>
                <span>Fast (দ্রুত)</span>
              </div>
            </div>

            {/* Pitch Slider */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-bold text-slate-200">
                <span>Voice Pitch / Sweetness Tone (কণ্ঠের মিষ্টতা)</span>
                <span className="text-pink-400 font-mono font-bold">{localSettings.pitch || 1.1}</span>
              </div>
              <input
                type="range"
                min="0.7"
                max="1.5"
                step="0.05"
                value={localSettings.pitch || 1.1}
                onChange={(e) => setLocalSettings({ ...localSettings, pitch: parseFloat(e.target.value) })}
                className="w-full accent-pink-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />
              <div className="flex justify-between text-[10px] text-slate-500 font-medium">
                <span>Deep Tone (গম্ভীর)</span>
                <span>Natural</span>
                <span>Sweet High Pitch (মিষ্টি)</span>
              </div>
            </div>
          </div>

          {/* Engine Voice Selection */}
          <div className="space-y-1.5">
            <label className="text-xs font-extrabold text-slate-300 uppercase tracking-wider flex items-center space-x-1">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>Voice Engine (ব্রাউজারের ভয়েস সার্চ)</span>
            </label>
            <select
              value={localSettings.voiceName || ""}
              onChange={(e) => setLocalSettings({ ...localSettings, voiceName: e.target.value })}
              className="w-full p-3 bg-slate-900 border border-slate-800 rounded-2xl text-xs text-white focus:outline-none focus:border-cyan-500 font-medium"
            >
              <option value="">Auto Best Voice (স্বয়ংক্রিয় সেরা সাউন্ড নির্বাচন)</option>
              {voices.map((v, i) => (
                <option key={i} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Auto Read Toggle */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900/90 border border-slate-800">
            <div>
              <div className="text-xs font-bold text-white flex items-center space-x-1.5">
                <Radio className="w-3.5 h-3.5 text-emerald-400" />
                <span>Auto-Read Text Responses</span>
              </div>
              <div className="text-[11px] text-slate-400">
                চ্যাটে মেসেজ আসলেই স্বয়ংক্রিয়ভাবে পড়ে শোনাবে
              </div>
            </div>
            <input
              type="checkbox"
              checked={localSettings.autoPlay}
              onChange={(e) => setLocalSettings({ ...localSettings, autoPlay: e.target.checked })}
              className="w-4 h-4 accent-cyan-500 rounded cursor-pointer"
            />
          </div>

          {/* Live Preview Test Buttons */}
          <div className="space-y-1.5 pt-1">
            <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Test Voice Audio (আওয়াজ টেস্ট করুন)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => handleTestVoice("bn")}
                disabled={isPlayingTest}
                className="py-2.5 px-3 bg-emerald-950/40 hover:bg-emerald-900/50 border border-emerald-800/60 text-emerald-300 font-bold text-xs rounded-2xl transition-colors flex items-center justify-center space-x-1.5"
              >
                <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
                <span>🇧🇩 Test Bengali Voice</span>
              </button>

              <button
                onClick={() => handleTestVoice("en")}
                disabled={isPlayingTest}
                className="py-2.5 px-3 bg-blue-950/40 hover:bg-blue-900/50 border border-blue-800/60 text-blue-300 font-bold text-xs rounded-2xl transition-colors flex items-center justify-center space-x-1.5"
              >
                <Play className="w-3.5 h-3.5 text-blue-400 fill-blue-400" />
                <span>🇺🇸 Test English Voice</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950 flex items-center justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            className="px-5 py-2 text-xs font-extrabold text-slate-950 bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-300 hover:to-blue-400 rounded-xl shadow-lg shadow-cyan-500/20 transition-all flex items-center space-x-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Save Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

