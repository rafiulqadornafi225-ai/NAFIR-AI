import React, { useState, useRef, ChangeEvent } from "react";
import {
  Send,
  Paperclip,
  Wand2,
  Mic,
  MicOff,
  X,
  FileText,
  Sparkles,
  Camera,
  Image as ImageIcon,
} from "lucide-react";
import { FileAttachment } from "../types";

interface ChatInputProps {
  onSendMessage: (text: string, files: FileAttachment[]) => void;
  isLoading: boolean;
  onOpenPromptEnhancer: () => void;
  onOpenFileResearch: () => void;
  onOpenCamera: () => void;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  onOpenPromptEnhancer,
  onOpenFileResearch,
  onOpenCamera,
}) => {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<FileAttachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const uploadedFiles = e.target.files;
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    Array.from(uploadedFiles).forEach((file) => {
      const reader = new FileReader();

      if (file.type.startsWith("image/") || file.type === "application/pdf") {
        reader.readAsDataURL(file);
        reader.onload = () => {
          const result = reader.result as string;
          const base64Data = result.split(",")[1];
          setFiles((prev) => [
            ...prev,
            {
              id: Math.random().toString(36).substring(2),
              fileName: file.name,
              fileSize: file.size,
              mimeType: file.type || "application/pdf",
              inlineData: base64Data,
              previewUrl: file.type.startsWith("image/") ? result : undefined,
            },
          ]);
        };
      } else {
        reader.readAsText(file);
        reader.onload = () => {
          const content = reader.result as string;
          setFiles((prev) => [
            ...prev,
            {
              id: Math.random().toString(36).substring(2),
              fileName: file.name,
              fileSize: file.size,
              mimeType: file.type || "text/plain",
              textContent: content,
            },
          ]);
        };
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSend = () => {
    if ((!text.trim() && files.length === 0) || isLoading) return;
    onSendMessage(text, files);
    setText("");
    setFiles([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleSpeechRecognition = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Speech recognition is not supported in this browser. Please type your query.");
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "bn-BD";
    recognition.interimResults = false;

    if (isRecording) {
      setIsRecording(false);
      return;
    }

    setIsRecording(true);
    recognition.start();

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      setIsRecording(false);
    };

    recognition.onerror = () => setIsRecording(false);
    recognition.onend = () => setIsRecording(false);
  };

  return (
    <div className="sticky bottom-0 bg-[#0b0f17]/95 backdrop-blur-md border-t border-slate-800/80 p-3 sm:p-4 transition-colors">
      <div className="max-w-4xl mx-auto space-y-2">
        {/* File Attachments Previews */}
        {files.length > 0 && (
          <div className="flex flex-wrap gap-2 pb-2">
            {files.map((file) => (
              <div
                key={file.id}
                className="flex items-center space-x-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-200 shadow-sm"
              >
                {file.previewUrl ? (
                  <img src={file.previewUrl} alt="preview" className="w-5 h-5 object-cover rounded" />
                ) : (
                  <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                )}
                <span className="truncate max-w-[160px] font-medium">{file.fileName}</span>
                <button
                  onClick={() => removeFile(file.id)}
                  className="p-0.5 text-slate-400 hover:text-rose-400 rounded transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Bar Container matching screenshot layout */}
        <div className="rounded-2xl bg-[#111622] border border-slate-800 focus-within:border-indigo-500/80 p-3 space-y-2 shadow-2xl transition-all">
          {/* Top Badge Info Bar from Screenshot */}
          <div className="flex items-center justify-between text-[11px] text-slate-400 pb-1 border-b border-slate-800/50 px-1">
            <div className="flex items-center space-x-2">
              <span className="px-2 py-0.5 bg-slate-800 border border-slate-700/80 rounded-full text-[10px] font-bold text-slate-300">
                Files + Voice
              </span>
              <span className="text-slate-400 hidden sm:inline">
                PDF, Word, PowerPoint, Excel, image, code, text, any file
              </span>
            </div>
            <span className="text-slate-400 font-medium">
              MCQ, translate, explain, summarize
            </span>
          </div>

          {/* Textarea Input */}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Message NAFIGPT — ask to explain, translate, or make serial MCQs from your file..."
            rows={1}
            className="w-full bg-transparent border-0 px-1 text-sm text-slate-100 placeholder-slate-500 focus:ring-0 focus:outline-none resize-none max-h-32 min-h-[38px]"
          />

          {/* Hidden File Inputs */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            multiple
            className="hidden"
            accept=".pdf,.txt,.doc,.docx,.csv,.xlsx,.pptx,.json,.js,.py"
          />
          <input
            type="file"
            ref={galleryInputRef}
            onChange={handleFileUpload}
            multiple
            className="hidden"
            accept="image/*"
          />

          {/* Action Bar matching screenshot icons */}
          <div className="flex items-center justify-between pt-1">
            {/* Left Tools: Camera, Gallery, Attachment */}
            <div className="flex items-center space-x-1 sm:space-x-2">
              <button
                onClick={onOpenCamera}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                title="Take Photo with Camera"
              >
                <Camera className="w-4 h-4" />
              </button>

              <button
                onClick={() => galleryInputRef.current?.click()}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                title="Upload Photo from Gallery"
              >
                <ImageIcon className="w-4 h-4" />
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors"
                title="Attach Document or File"
              >
                <Paperclip className="w-4 h-4" />
              </button>
            </div>

            {/* Right Tools: Mic & Send */}
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleSpeechRecognition}
                className={`p-2 rounded-xl transition-all ${
                  isRecording
                    ? "bg-rose-600 text-white animate-pulse"
                    : "text-slate-400 hover:text-white hover:bg-slate-800"
                }`}
                title="Dictate with Mic"
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <button
                onClick={handleSend}
                disabled={(!text.trim() && files.length === 0) || isLoading}
                className="p-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-30 text-slate-950 font-bold shadow-lg shadow-cyan-600/30 transition-all active:scale-95"
                title="Send Message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
