import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  Sparkles,
  User,
  Radio,
  CheckCircle2,
  AlertCircle,
  VolumeX,
} from "lucide-react";
import { VoiceSettings } from "../types";
import { speechController } from "../lib/speech";

interface LiveVoiceCallModalProps {
  isOpen: boolean;
  onClose: () => void;
  voiceSettings: VoiceSettings;
  onSendVoiceMessage: (text: string) => Promise<string>;
}

export const LiveVoiceCallModal: React.FC<LiveVoiceCallModalProps> = ({
  isOpen,
  onClose,
  voiceSettings,
  onSendVoiceMessage,
}) => {
  const [callStatus, setCallStatusState] = useState<
    "connecting" | "listening" | "processing" | "speaking" | "idle"
  >("connecting");
  const [transcript, setTranscript] = useState<string>("");
  const [lastAiResponse, setLastAiResponse] = useState<string>("");
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [selectedGender, setSelectedGender] = useState<"female" | "male">(
    voiceSettings.voiceGender || "female"
  );
  const [listeningLang, setListeningLang] = useState<"bn-BD" | "en-US" | "auto">("auto");
  const [hasMicPermissionError, setHasMicPermissionError] = useState<boolean>(false);

  const recognitionRef = useRef<any>(null);
  const transcriptRef = useRef<string>("");
  const callStatusRef = useRef<"connecting" | "listening" | "processing" | "speaking" | "idle">("connecting");
  const isComponentMounted = useRef<boolean>(false);
  const listeningLangRef = useRef<"bn-BD" | "en-US" | "auto">("auto");

  // Sync ref with state
  const setCallStatus = (status: "connecting" | "listening" | "processing" | "speaking" | "idle") => {
    callStatusRef.current = status;
    setCallStatusState(status);
  };

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    listeningLangRef.current = listeningLang;
  }, [listeningLang]);

  useEffect(() => {
    isComponentMounted.current = true;

    if (!isOpen) {
      stopCall();
      return;
    }

    startCall();

    return () => {
      isComponentMounted.current = false;
      stopCall();
    };
  }, [isOpen]);

  const startCall = () => {
    setHasMicPermissionError(false);
    setCallStatus("connecting");
    setTranscript("");
    transcriptRef.current = "";

    const isFemale = selectedGender === "female";
    const greetingText = isFemale
      ? "হ্যালো Nafi sir! আমি NAFIGPT আপনার ভয়েস অ্যাসিস্ট্যান্ট। বাংলা বা ইংরেজি যেকোনো ভাষায় বলুন, আমি শুনতে পাচ্ছি।"
      : "হ্যালো Nafi sir! আমি NAFIGPT। বাংলা বা ইংরেজি যে কোনো বিষয়ে আমাকে প্রশ্ন করুন।";

    setLastAiResponse(greetingText);

    const currentCallSettings: VoiceSettings = {
      ...voiceSettings,
      voiceGender: selectedGender,
      pitch: isFemale ? 1.25 : 0.95,
      rate: 0.95,
      language: "bn-BD",
    };

    setCallStatus("speaking");

    speechController.speak(
      greetingText,
      currentCallSettings,
      "voice_call_welcome",
      () => {
        if (isComponentMounted.current && isOpen) {
          initSpeechRecognition();
        }
      }
    );
  };

  const silenceTimerRef = useRef<any>(null);

  const clearSilenceTimer = () => {
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  const stopCall = () => {
    clearSilenceTimer();
    speechController.stop();
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch (e) {}
    }
    setCallStatus("idle");
  };

  const initSpeechRecognition = (overrideLang?: "bn-BD" | "en-US" | "auto") => {
    if (!isComponentMounted.current || isMuted) return;

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setLastAiResponse(
        "আপনার ব্রাউজারে লাইভ স্পিচ রিকগনিশন সাপোর্ট করে না। অনুগ্রহ করে গুগল ক্রোম (Google Chrome) বা এজ (Edge) ব্রাউজার ব্যবহার করুন।"
      );
      setCallStatus("idle");
      return;
    }

    clearSilenceTimer();

    // Clean up existing recognition instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.stop();
      } catch (e) {}
    }

    setTranscript("");
    transcriptRef.current = "";

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;

    const currentLang = overrideLang || listeningLangRef.current;
    if (currentLang === "en-US") {
      recognition.lang = "en-US";
    } else if (currentLang === "bn-BD") {
      recognition.lang = "bn-BD";
    } else {
      // Auto: default to bn-BD which accepts English loan words
      recognition.lang = "bn-BD";
    }

    recognition.onstart = () => {
      if (isComponentMounted.current && callStatusRef.current !== "processing" && callStatusRef.current !== "speaking") {
        setCallStatus("listening");
        setHasMicPermissionError(false);
      }
    };

    recognition.onresult = (event: any) => {
      if (!isComponentMounted.current) return;
      if (callStatusRef.current === "processing" || callStatusRef.current === "speaking") {
        return;
      }

      let currentText = "";
      let isFinalResult = false;
      for (let i = 0; i < event.results.length; i++) {
        const chunk = event.results[i][0]?.transcript || "";
        if (chunk) {
          currentText += (currentText ? " " : "") + chunk.trim();
        }
        if (event.results[i].isFinal) {
          isFinalResult = true;
        }
      }

      setTranscript(currentText);
      transcriptRef.current = currentText;

      // Auto submission: quick 250ms if browser emits final segment, or 800ms natural pause
      clearSilenceTimer();
      if (currentText.trim().length > 0) {
        const delay = isFinalResult ? 250 : 800;
        silenceTimerRef.current = setTimeout(() => {
          if (
            isComponentMounted.current &&
            callStatusRef.current === "listening" &&
            transcriptRef.current.trim().length > 0
          ) {
            const finalSpeech = transcriptRef.current.trim();
            processUserSpeech(finalSpeech);
          }
        }, delay);
      }
    };

    recognition.onerror = (event: any) => {
      console.warn("Speech Recognition Error:", event.error);
      if (event.error === "not-allowed" || event.error === "permission-denied") {
        setHasMicPermissionError(true);
        setCallStatus("idle");
      }
    };

    recognition.onend = async () => {
      if (!isComponentMounted.current) return;

      if (callStatusRef.current === "processing" || callStatusRef.current === "speaking") {
        setTranscript("");
        transcriptRef.current = "";
        return;
      }

      const userSpokenText = transcriptRef.current.trim();
      if (userSpokenText.length > 0) {
        await processUserSpeech(userSpokenText);
      } else if (!isMuted && isOpen) {
        // Continuously restart mic loop for hands-free call
        setTimeout(() => {
          if (
            isComponentMounted.current &&
            !isMuted &&
            isOpen &&
            callStatusRef.current !== "processing" &&
            callStatusRef.current !== "speaking"
          ) {
            initSpeechRecognition();
          }
        }, 200);
      }
    };

    recognitionRef.current = recognition;

    if (!isMuted) {
      try {
        recognition.start();
        setCallStatus("listening");
      } catch (e) {
        console.warn("Error starting speech recognition:", e);
      }
    }
  };

  const processUserSpeech = async (userText: string) => {
    if (!isComponentMounted.current) return;
    if (callStatusRef.current === "processing" || callStatusRef.current === "speaking") return;

    clearSilenceTimer();
    setCallStatus("processing");

    // Stop mic while AI generates response
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    const spokenText = userText;
    setTranscript("");
    transcriptRef.current = "";

    try {
      const responseText = await onSendVoiceMessage(spokenText);
      if (!isComponentMounted.current) return;

      setLastAiResponse(responseText);
      setCallStatus("speaking");

      const currentCallSettings: VoiceSettings = {
        ...voiceSettings,
        voiceGender: selectedGender,
        pitch: selectedGender === "female" ? 1.25 : 0.95,
        rate: 0.95,
        language: "bn-BD",
      };

      // Speak response back
      speechController.speak(
        responseText,
        currentCallSettings,
        "voice_call_reply",
        () => {
          if (isComponentMounted.current) {
            setCallStatus("listening");
            setTranscript("");
            transcriptRef.current = "";
          }
          if (isComponentMounted.current && isOpen && !isMuted) {
            setTimeout(() => {
              if (isComponentMounted.current && !isMuted) {
                setTranscript("");
                transcriptRef.current = "";
                initSpeechRecognition();
              }
            }, 300);
          }
        }
      );
    } catch (err) {
      if (isComponentMounted.current) {
        setLastAiResponse("দুঃখিত Nafi sir, কানেকশনে কিছু সমস্যা হয়েছে। দয়া করে আবার বলুন।");
        setCallStatus("listening");
        initSpeechRecognition();
      }
    }
  };

  const changeListeningLang = (lang: "bn-BD" | "en-US" | "auto") => {
    setListeningLang(lang);
    listeningLangRef.current = lang;
    if (callStatusRef.current === "listening" || callStatusRef.current === "idle") {
      initSpeechRecognition(lang);
    }
  };

  const handleManualTapToSpeak = () => {
    speechController.stop();
    setTranscript("");
    transcriptRef.current = "";
    setHasMicPermissionError(false);
    initSpeechRecognition();
  };

  const toggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    if (nextMute) {
      speechController.stop();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      setCallStatus("idle");
    } else {
      initSpeechRecognition();
    }
  };

  const switchGender = (gender: "female" | "male") => {
    setSelectedGender(gender);
    speechController.stop();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
    }

    const isFemale = gender === "female";
    const sampleText = isFemale
      ? "মেয়ের সুমিষ্ট সুইট ভয়েস সেটআপ করা হয়েছে Nafi sir। বলুন আমি শুনতে পাচ্ছি।"
      : "ছেলের ভয়েস সেটআপ করা হয়েছে Nafi sir। বলুন আপনাকে কীভাবে সাহায্য করতে পারি?";

    setLastAiResponse(sampleText);
    setCallStatus("speaking");

    speechController.speak(
      sampleText,
      { ...voiceSettings, voiceGender: gender, pitch: isFemale ? 1.25 : 0.95, rate: 0.95 },
      "switch_gender",
      () => {
        if (isComponentMounted.current && !isMuted) {
          initSpeechRecognition();
        }
      }
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/90 backdrop-blur-2xl animate-in fade-in">
      <div className="w-full max-w-md bg-[#0a0f1d] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col min-h-[540px]">
        {/* Header */}
        <div className="p-3 border-b border-slate-800/80 flex flex-col space-y-2.5 bg-slate-900/80">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-500"></span>
              </span>
              <span className="text-xs font-extrabold text-slate-200 tracking-wider">
                NAFIGPT Live Voice Call
              </span>
            </div>

            {/* Gender Switcher Buttons */}
            <div className="flex items-center space-x-1 bg-slate-950 p-1 rounded-full border border-slate-800">
              <button
                onClick={() => switchGender("female")}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                  selectedGender === "female"
                    ? "bg-pink-600 text-white shadow-md shadow-pink-600/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                👧 Female
              </button>
              <button
                onClick={() => switchGender("male")}
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all ${
                  selectedGender === "male"
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                👦 Male
              </button>
            </div>
          </div>

          {/* Listening Language Switcher Bar */}
          <div className="flex items-center justify-between bg-slate-950/80 px-2.5 py-1.5 rounded-xl border border-slate-800 text-[11px]">
            <span className="text-slate-400 font-semibold flex items-center space-x-1">
              <span>Voice Mode:</span>
            </span>
            <div className="flex items-center space-x-1">
              <button
                onClick={() => changeListeningLang("auto")}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                  listeningLang === "auto"
                    ? "bg-cyan-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🌐 Auto (bn/en)
              </button>
              <button
                onClick={() => changeListeningLang("bn-BD")}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                  listeningLang === "bn-BD"
                    ? "bg-emerald-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🇧🇩 বাংলা
              </button>
              <button
                onClick={() => changeListeningLang("en-US")}
                className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all ${
                  listeningLang === "en-US"
                    ? "bg-blue-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                🇺🇸 English
              </button>
            </div>
          </div>
        </div>

        {/* Call Visualizer Area */}
        <div className="flex-1 p-6 flex flex-col items-center justify-center relative overflow-hidden space-y-6">
          {/* Mic Permission Warning Banner */}
          {hasMicPermissionError && (
            <div className="w-full p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center space-x-2 z-20">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
              <span>মাইক্রোফোন পারমিশন এনাবল (Allow) করুন যাতে আপনার কথা শুনতে পারি।</span>
            </div>
          )}

          {/* Glowing Animated Call Avatar */}
          <div className="relative flex items-center justify-center">
            {callStatus === "speaking" && (
              <div
                className={`absolute w-44 h-44 rounded-full animate-ping ${
                  selectedGender === "female" ? "bg-pink-600/25" : "bg-indigo-600/25"
                }`}
              />
            )}
            {callStatus === "listening" && (
              <div className="absolute w-44 h-44 rounded-full bg-cyan-500/20 animate-pulse" />
            )}

            <div
              className={`w-32 h-32 rounded-full p-1 shadow-2xl relative z-10 flex items-center justify-center transition-all ${
                selectedGender === "female"
                  ? "bg-gradient-to-tr from-pink-500 via-purple-600 to-cyan-400 shadow-pink-500/30"
                  : "bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 shadow-indigo-500/30"
              }`}
            >
              <div className="w-full h-full rounded-full bg-[#080d1a] flex flex-col items-center justify-center p-2 text-center space-y-1">
                <Sparkles
                  className={`w-9 h-9 animate-bounce ${
                    selectedGender === "female" ? "text-pink-400" : "text-cyan-400"
                  }`}
                />
                <span className="text-[10px] font-black text-white uppercase tracking-widest">
                  NAFIGPT
                </span>
              </div>
            </div>
          </div>

          {/* Call Status Indicator */}
          <div className="text-center space-y-1 z-10">
            <h4 className="text-base font-bold text-white">
              {callStatus === "connecting" && "Connecting Live Voice Call..."}
              {callStatus === "listening" && "Listening... (স্পষ্ট ভাষায় বলুন)"}
              {callStatus === "processing" && "Processing answer..."}
              {callStatus === "speaking" &&
                (selectedGender === "female"
                  ? "Speaking in Sweet Female Voice..."
                  : "Speaking in Male Voice...")}
              {callStatus === "idle" && "Call Paused / Muted"}
            </h4>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              {callStatus === "listening"
                ? "বাংলা, ইংরেজি বা যে কোনো ভাষায় কথা বলুন — NAFIGPT উত্তর দেবে"
                : "Live Personal Voice Call Assistant"}
            </p>
          </div>

          {/* Animated Equalizer Wave when Listening/Speaking */}
          {(callStatus === "listening" || callStatus === "speaking") && (
            <div className="flex items-center space-x-1 h-6">
              <span className="w-1 h-3 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.4s]" />
              <span className="w-1 h-6 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.2s]" />
              <span className="w-1 h-4 bg-pink-400 rounded-full animate-bounce [animation-delay:-0.1s]" />
              <span className="w-1 h-5 bg-indigo-400 rounded-full animate-bounce" />
              <span className="w-1 h-2 bg-cyan-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
            </div>
          )}

          {/* Transcript / AI Response Card */}
          <div className="w-full p-4 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-200 min-h-[96px] flex flex-col justify-center space-y-2 z-10">
            {transcript && (
              <div className="flex items-start space-x-2 text-cyan-300">
                <User className="w-3.5 h-3.5 mt-0.5 shrink-0 text-cyan-400" />
                <p className="italic font-medium">"{transcript}"</p>
              </div>
            )}
            {lastAiResponse && (
              <div className="flex items-start space-x-2 text-slate-200">
                <Sparkles
                  className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${
                    selectedGender === "female" ? "text-pink-400" : "text-cyan-400"
                  }`}
                />
                <p className="line-clamp-3 leading-relaxed">{lastAiResponse}</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-950 border-t border-slate-800/80 flex items-center justify-between px-6">
          {/* Hands-Free Live Call Indicator */}
          <div className="flex items-center space-x-2 px-3.5 py-2 rounded-2xl bg-cyan-950/40 border border-cyan-800/50 text-xs font-bold text-cyan-300">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
            </span>
            <span>🎙️ Hands-Free Call Active</span>
          </div>

          {/* Mute Mic */}
          <button
            onClick={toggleMute}
            className={`p-3.5 rounded-full border transition-all ${
              isMuted
                ? "bg-rose-600/20 border-rose-500 text-rose-400"
                : "bg-slate-900 border-slate-800 text-slate-200 hover:bg-slate-800"
            }`}
            title={isMuted ? "Unmute Mic" : "Mute Mic"}
          >
            {isMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          {/* End Call */}
          <button
            onClick={() => {
              stopCall();
              onClose();
            }}
            className="p-3.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/30 active:scale-95 transition-all"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

