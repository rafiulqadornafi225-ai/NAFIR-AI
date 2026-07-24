import { VoiceSettings } from "../types";

export interface SpeechChunk {
  text: string;
  lang: string;
  isBengali: boolean;
}

class SpeechController {
  private synth: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeakingState: boolean = false;
  private listeners: ((speaking: boolean, msgId?: string) => void)[] = [];
  private currentMessageId: string | null = null;
  private chunkQueue: SpeechChunk[] = [];
  private currentQueueIndex: number = 0;
  private currentQueueSettings: VoiceSettings | null = null;
  private currentQueueEndCallback: (() => void) | null = null;

  private keepAliveInterval: any = null;

  constructor() {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this.synth = window.speechSynthesis;
    }
  }

  public getAvailableVoices(): SpeechSynthesisVoice[] {
    if (!this.synth) return [];
    return this.synth.getVoices();
  }

  public getBanglaVoices(): SpeechSynthesisVoice[] {
    const voices = this.getAvailableVoices();
    return voices.filter((v) =>
      v.lang.startsWith("bn") ||
      v.name.toLowerCase().includes("bangla") ||
      v.name.toLowerCase().includes("bengali") ||
      v.name.includes("বাংলা")
    );
  }

  public getVoicesByGender(gender: "female" | "male"): SpeechSynthesisVoice[] {
    const voices = this.getAvailableVoices();
    const femaleKeywords = ["female", "zira", "samantha", "victoria", "karen", "aria", "jenny", "kalpana", "veena", "বাংলা", "bangla", "bengali"];
    const maleKeywords = ["male", "david", "mark", "alex", "george", "guy"];

    return voices.filter((v) => {
      const name = v.name.toLowerCase();
      if (gender === "female") {
        return femaleKeywords.some((kw) => name.includes(kw)) || v.lang.startsWith("bn");
      } else {
        return maleKeywords.some((kw) => name.includes(kw));
      }
    });
  }

  /**
   * Clean text for crystal-clear Bengali, English and multilingual speech output
   */
  public cleanTextForSpeech(text: string): string {
    return text
      // Strip markdown code blocks
      .replace(/```[\s\S]*?```/g, " ")
      // Strip inline code backticks
      .replace(/`([^`]+)`/g, "$1")
      // Remove URLs
      .replace(/https?:\/\/\S+/g, "")
      // Remove HTML tags
      .replace(/<[^>]*>/g, " ")
      // Replace markdown links [text](url) with just text
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      // Remove markdown bold, italic, heading, quote, horizontal line formatting characters
      .replace(/[*#_~>|]+/g, " ")
      // Replace bullet point characters
      .replace(/^[\s-*+•]+/gm, " ")
      // Remove citations like [1], [2]
      .replace(/\[\d+\]/g, "")
      // Remove emojis
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F700}-\u{1F77F}\u{1F780}-\u{1F7FF}\u{1F800}-\u{1F8FF}\u{1F900}-\u{1F9FF}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, "")
      // Replace multi dashes or underscores
      .replace(/[-_]{2,}/g, " ")
      // Normalize whitespace
      .replace(/\s+/g, " ")
      .trim();
  }

  /**
   * Parses text into language-homogenous chunks (Bengali, English, and global languages)
   * so mixed text is read seamlessly without choppy stuttering.
   */
  private prepareMultilingualChunks(cleanText: string): SpeechChunk[] {
    const sentences = cleanText
      .split(/(?<=[।.!?;\n])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const chunks: SpeechChunk[] = [];

    for (const sentence of sentences) {
      const hasBengali = /[\u0980-\u09FF]/.test(sentence);

      if (hasBengali) {
        // Keep sentence whole as Bengali utterance so loan words (English names, AI terms) flow naturally
        chunks.push({
          text: sentence,
          lang: "bn-BD",
          isBengali: true,
        });
      } else {
        // Non-Bengali sentence (English or other global languages)
        let lang = "en-US";
        let isBengali = false;

        if (/[\u0600-\u06FF]/.test(sentence)) {
          lang = "ar-SA";
        } else if (/[\u0900-\u097F]/.test(sentence)) {
          lang = "hi-IN";
        } else if (/[\u3040-\u30FF\u4E00-\u9FAF]/.test(sentence)) {
          lang = "ja-JP";
        } else if (/[\uAC00-\uD7AF]/.test(sentence)) {
          lang = "ko-KR";
        } else if (/[\u0400-\u04FF]/.test(sentence)) {
          lang = "ru-RU";
        } else if (/[\u00C0-\u024F]/.test(sentence)) {
          lang = "es-ES";
        }

        chunks.push({ text: sentence, lang, isBengali });
      }
    }

    return chunks;
  }

  public speak(
    text: string,
    settings: VoiceSettings,
    messageId?: string,
    onEndCallback?: () => void
  ) {
    if (!this.synth) return;

    this.stop();

    const cleanText = this.cleanTextForSpeech(text);
    if (!cleanText) return;

    const chunks = this.prepareMultilingualChunks(cleanText);
    if (chunks.length === 0) return;

    this.chunkQueue = chunks;
    this.currentQueueIndex = 0;
    this.currentQueueSettings = settings;
    this.currentQueueEndCallback = onEndCallback || null;
    this.currentMessageId = messageId || null;

    this.isSpeakingState = true;
    this.notifyListeners(true, this.currentMessageId || undefined);

    // Chrome keep-alive timer to prevent speech synthesis from stalling
    this.startKeepAlive();

    this.playNextChunk();
  }

  private startKeepAlive() {
    this.stopKeepAlive();
    this.keepAliveInterval = setInterval(() => {
      if (this.synth && this.isSpeakingState) {
        if (this.synth.speaking) {
          this.synth.pause();
          this.synth.resume();
        }
      } else {
        this.stopKeepAlive();
      }
    }, 4500);
  }

  private stopKeepAlive() {
    if (this.keepAliveInterval) {
      clearInterval(this.keepAliveInterval);
      this.keepAliveInterval = null;
    }
  }

  private playNextChunk() {
    if (!this.synth || this.currentQueueIndex >= this.chunkQueue.length) {
      this.stopKeepAlive();
      this.isSpeakingState = false;
      this.currentMessageId = null;
      this.notifyListeners(false);
      if (this.currentQueueEndCallback) {
        this.currentQueueEndCallback();
      }
      return;
    }

    const chunk = this.chunkQueue[this.currentQueueIndex];
    const settings = this.currentQueueSettings || {
      enabled: true,
      autoPlay: false,
      voiceGender: "female",
      voiceName: "",
      rate: 0.95,
      pitch: 1.25,
      language: "bn-BD",
    };

    const utterance = new SpeechSynthesisUtterance(chunk.text);

    // Smooth rate and pitch parameters for sweet, natural female/male tone
    let pitch = settings.pitch || (settings.voiceGender === "female" ? 1.25 : 0.95);
    let rate = settings.rate || 0.95;

    utterance.rate = Math.max(0.6, Math.min(1.8, rate));
    utterance.pitch = Math.max(0.6, Math.min(1.6, pitch));

    // Voice Selection strategy per chunk
    const voices = this.getAvailableVoices();
    let selectedVoice: SpeechSynthesisVoice | undefined;

    if (chunk.isBengali) {
      if (settings.voiceName) {
        const userV = voices.find((v) => v.name === settings.voiceName);
        if (
          userV &&
          (userV.lang.startsWith("bn") ||
            userV.name.toLowerCase().includes("bengali") ||
            userV.name.toLowerCase().includes("bangla") ||
            userV.name.includes("বাংলা"))
        ) {
          selectedVoice = userV;
        }
      }
      if (!selectedVoice) {
        selectedVoice =
          voices.find((v) => v.lang.startsWith("bn-BD") || v.lang.startsWith("bn")) ||
          voices.find(
            (v) =>
              v.name.toLowerCase().includes("bangla") ||
              v.name.toLowerCase().includes("bengali") ||
              v.name.includes("বাংলা")
          );
      }
      // Indic fallback if no direct bn voice on host device
      if (!selectedVoice) {
        selectedVoice = voices.find(
          (v) =>
            v.lang.startsWith("hi") ||
            v.lang.startsWith("en-IN") ||
            v.name.toLowerCase().includes("india") ||
            v.name.toLowerCase().includes("hindi")
        );
      }
    } else if (chunk.lang && chunk.lang.startsWith("en")) {
      if (settings.voiceName) {
        const userV = voices.find((v) => v.name === settings.voiceName);
        if (userV && userV.lang.startsWith("en")) {
          selectedVoice = userV;
        }
      }
      if (!selectedVoice) {
        const genderVoices = this.getVoicesByGender(settings.voiceGender);
        selectedVoice =
          genderVoices.find((v) => v.lang.startsWith("en")) ||
          voices.find((v) => v.lang.startsWith("en"));
      }
    } else if (chunk.lang) {
      const shortLang = chunk.lang.slice(0, 2);
      selectedVoice = voices.find((v) => v.lang.startsWith(shortLang));
    }

    if (!selectedVoice && !chunk.isBengali) {
      if (settings.voiceName) {
        selectedVoice = voices.find((v) => v.name === settings.voiceName);
      }
      if (!selectedVoice) {
        const genderVoices = this.getVoicesByGender(settings.voiceGender);
        selectedVoice = genderVoices[0] || voices[0];
      }
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
      if (
        chunk.isBengali &&
        (selectedVoice.lang.startsWith("bn") ||
          selectedVoice.name.toLowerCase().includes("bengali") ||
          selectedVoice.name.toLowerCase().includes("bangla"))
      ) {
        utterance.lang = "bn-BD";
      } else if (chunk.isBengali) {
        utterance.lang = "bn-BD";
      } else {
        utterance.lang = selectedVoice.lang || chunk.lang || "en-US";
      }
    } else {
      utterance.lang = chunk.lang || (chunk.isBengali ? "bn-BD" : "en-US");
    }

    utterance.onend = () => {
      this.currentQueueIndex++;
      setTimeout(() => {
        if (this.isSpeakingState) {
          this.playNextChunk();
        }
      }, 60);
    };

    utterance.onerror = (e) => {
      console.warn("Speech utterance chunk error, skipping:", e);
      this.currentQueueIndex++;
      setTimeout(() => {
        if (this.isSpeakingState) {
          this.playNextChunk();
        }
      }, 50);
    };

    this.currentUtterance = utterance;

    try {
      this.synth.speak(utterance);
    } catch (err) {
      console.error("Synth speak error:", err);
      this.currentQueueIndex++;
      this.playNextChunk();
    }
  }

  public stop() {
    this.stopKeepAlive();
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch (err) {
        console.warn("Error cancelling synth:", err);
      }
    }
    this.chunkQueue = [];
    this.currentQueueIndex = 0;
    this.isSpeakingState = false;
    this.currentMessageId = null;
    this.notifyListeners(false);
  }

  public isSpeaking(): boolean {
    return this.isSpeakingState;
  }

  public getCurrentMessageId(): string | null {
    return this.currentMessageId;
  }

  public subscribe(listener: (speaking: boolean, msgId?: string) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners(speaking: boolean, msgId?: string) {
    this.listeners.forEach((l) => l(speaking, msgId));
  }
}

export const speechController = new SpeechController();

