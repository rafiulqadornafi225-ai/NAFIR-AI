import React, { useState, useRef, ChangeEvent } from "react";
import {
  FileSearch,
  X,
  Upload,
  FileQuestion,
  BookOpen,
  ListFilter,
  Send,
  FileText,
  Sparkles,
} from "lucide-react";
import { MCQSet } from "../types";

interface FileResearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendAnalysisToChat: (markdown: string, title: string, mcqSet?: MCQSet) => void;
}

export const FileResearchModal: React.FC<FileResearchModalProps> = ({
  isOpen,
  onClose,
  onSendAnalysisToChat,
}) => {
  const [selectedFile, setSelectedFile] = useState<{
    fileName: string;
    mimeType: string;
    inlineData?: string;
    textContent?: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [mcqCount, setMcqCount] = useState(5);
  const [customQuery, setCustomQuery] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    if (file.type.startsWith("image/") || file.type === "application/pdf") {
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64Data = result.split(",")[1];
        setSelectedFile({
          fileName: file.name,
          mimeType: file.type || "application/pdf",
          inlineData: base64Data,
        });
      };
    } else {
      reader.readAsText(file);
      reader.onload = () => {
        setSelectedFile({
          fileName: file.name,
          mimeType: file.type || "text/plain",
          textContent: reader.result as string,
        });
      };
    }
  };

  const handleProcessAction = async (actionType: "generate_mcq" | "research" | "extract_topics" | "custom") => {
    if (!selectedFile || loading) return;

    setLoading(true);
    try {
      const payload: any = {
        fileName: selectedFile.fileName,
        mimeType: selectedFile.mimeType,
        fileData: selectedFile.inlineData,
        textContent: selectedFile.textContent,
        actionType,
        count: mcqCount,
        prompt: customQuery,
        language: "Bengali",
      };

      const res = await fetch("/api/analyze-file", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (data.success) {
        if (actionType === "generate_mcq") {
          const mcqSet: MCQSet = {
            title: data.data.title || `MCQ Quiz on ${selectedFile.fileName}`,
            fileName: selectedFile.fileName,
            mcqs: data.data.mcqs || [],
          };
          onSendAnalysisToChat(
            `Here is an interactive MCQ Quiz generated from **${selectedFile.fileName}** with Bengali explanations.`,
            `MCQ Quiz: ${selectedFile.fileName}`,
            mcqSet
          );
        } else {
          onSendAnalysisToChat(
            data.markdown || "Analysis complete.",
            `Research: ${selectedFile.fileName}`
          );
        }
        onClose();
      } else {
        alert(data.error || "File analysis failed.");
      }
    } catch (err) {
      console.error(err);
      alert("Error analyzing file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-sm animate-in fade-in">
      <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
              <FileSearch className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                File Research & MCQ Studio (ফাইল রিসার্চ ল্যাব)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Upload PDFs, TXT, or documents to generate MCQs, research summaries & topics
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
        <div className="p-4 sm:p-6 space-y-6 overflow-y-auto flex-1">
          {/* File Upload Box */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            accept=".pdf,.txt,.doc,.docx,.csv,.json,.js,.py,.png,.jpg,.jpeg"
          />

          {!selectedFile ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="p-8 border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-3xl bg-slate-50 dark:bg-slate-800/40 cursor-pointer flex flex-col items-center justify-center text-center transition-all group"
            >
              <div className="p-4 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform mb-3">
                <Upload className="w-6 h-6" />
              </div>
              <div className="font-bold text-sm text-slate-800 dark:text-slate-200">
                Drop your file here or click to browse (ফাইল আপলোড করুন)
              </div>
              <div className="text-xs text-slate-400 mt-1">
                Supports PDF, Images, Word Docs, TXT, CSV, Code files
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <FileText className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {selectedFile.fileName}
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-300">File attached & ready for analysis</div>
                </div>
              </div>

              <button
                onClick={() => setSelectedFile(null)}
                className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Action Options Grid */}
          {selectedFile && (
            <div className="space-y-4 animate-in fade-in">
              <div className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
                Select Analysis Action (কি ধরনের সার্ভিস চান?)
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* MCQ Generator Card */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                  <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                    <FileQuestion className="w-4 h-4" />
                    <span>Generate MCQ Quiz</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Generate Multiple Choice Questions with options and Bengali explanations
                  </p>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-slate-400">Count:</span>
                    <select
                      value={mcqCount}
                      onChange={(e) => setMcqCount(Number(e.target.value))}
                      className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg px-2 py-1 text-xs text-slate-800 dark:text-slate-200"
                    >
                      <option value={5}>5 MCQs</option>
                      <option value={10}>10 MCQs</option>
                      <option value={15}>15 MCQs</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleProcessAction("generate_mcq")}
                    disabled={loading}
                    className="w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow transition-all"
                  >
                    Generate Quiz (এমসিকিউ তৈরি)
                  </button>
                </div>

                {/* Research & Summary Card */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                  <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                    <BookOpen className="w-4 h-4" />
                    <span>Deep File Research</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Full analytical breakdown, core summaries, and takeaways in Bengali
                  </p>

                  <button
                    onClick={() => handleProcessAction("research")}
                    disabled={loading}
                    className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow transition-all mt-auto"
                  >
                    Research File (রিসার্চ করুন)
                  </button>
                </div>

                {/* Extract Topics Card */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                  <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
                    <ListFilter className="w-4 h-4" />
                    <span>Extract Core Topics</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Extract major concepts, definitions, and key bullet points
                  </p>

                  <button
                    onClick={() => handleProcessAction("extract_topics")}
                    disabled={loading}
                    className="w-full py-2 px-3 bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs rounded-xl shadow transition-all"
                  >
                    Extract Topics (টপিক বের করুন)
                  </button>
                </div>

                {/* Custom Query Card */}
                <div className="p-4 bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-3">
                  <div className="flex items-center space-x-2 text-purple-600 dark:text-purple-400 font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Custom Question</span>
                  </div>
                  <input
                    type="text"
                    value={customQuery}
                    onChange={(e) => setCustomQuery(e.target.value)}
                    placeholder="Ask anything about the file..."
                    className="w-full p-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-900 dark:text-slate-100 placeholder-slate-400"
                  />

                  <button
                    onClick={() => handleProcessAction("custom")}
                    disabled={loading || !customQuery.trim()}
                    className="w-full py-2 px-3 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow transition-all"
                  >
                    Ask Question (প্রশ্ন করুন)
                  </button>
                </div>
              </div>

              {loading && (
                <div className="p-4 rounded-2xl bg-indigo-950/60 border border-indigo-500/40 text-indigo-200 text-xs flex items-center justify-center space-x-2 animate-pulse">
                  <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                  <span>Nafis ChatGPT is processing your file... (অপেক্ষা করুন...)</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
