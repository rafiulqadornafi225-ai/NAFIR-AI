export type Role = "user" | "model" | "system";

export interface FileAttachment {
  id: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  inlineData?: string; // base64 without header
  textContent?: string;
  previewUrl?: string;
}

export interface MCQOption {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface MCQSet {
  title: string;
  fileName?: string;
  mcqs: MCQOption[];
}

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  files?: FileAttachment[];
  mcqSet?: MCQSet;
  isStreaming?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
  systemInstruction?: string;
  language: string; // e.g. "Bengali", "English", "Auto"
  pinned?: boolean;
  userEmail?: string;
}

export interface UserAccount {
  isSignedIn: boolean;
  email: string;
  name: string;
  avatarUrl?: string;
  verifiedAt?: number;
}

export interface PromptEnhancerResult {
  enhancedPrompt: string;
  explanation: string;
  suggestedFollowUps: string[];
}

export interface VoiceSettings {
  enabled: boolean;
  autoPlay: boolean;
  voiceGender: "female" | "male";
  voiceName: string;
  rate: number; // 0.5 to 2.0
  pitch: number; // 0.5 to 1.5
  language: string; // 'bn-BD', 'en-US', etc.
  sweetVoiceTone?: boolean;
}

