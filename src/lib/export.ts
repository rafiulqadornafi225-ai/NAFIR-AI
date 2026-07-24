import { ChatMessage, ChatSession, MCQSet } from "../types";

export function downloadFile(content: string, filename: string, contentType: string) {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportChatAsMarkdown(session: ChatSession) {
  let md = `# ${session.title || "Nafis ChatGPT Conversation"}\n`;
  md += `*Exported on: ${new Date().toLocaleString()}*\n\n---\n\n`;

  session.messages.forEach((msg) => {
    const sender = msg.role === "user" ? "👤 User" : "✨ Nafis ChatGPT";
    const time = new Date(msg.timestamp).toLocaleTimeString();
    md += `### ${sender} (${time})\n\n${msg.content}\n\n`;

    if (msg.files && msg.files.length > 0) {
      md += `*Attached Files:* ${msg.files.map((f) => f.fileName).join(", ")}\n\n`;
    }

    if (msg.mcqSet) {
      md += `#### MCQ Quiz Set: ${msg.mcqSet.title}\n`;
      msg.mcqSet.mcqs.forEach((q, idx) => {
        md += `**Q${idx + 1}: ${q.question}**\n`;
        q.options.forEach((opt, oIdx) => {
          const isAns = oIdx === q.answerIndex ? " ✅" : "";
          md += `- [ ] ${opt}${isAns}\n`;
        });
        md += `*Explanation:* ${q.explanation}\n\n`;
      });
    }

    md += `---\n\n`;
  });

  downloadFile(md, `${session.title || "Nafis_Chat_Export"}.md`, "text/markdown;charset=utf-8");
}

export function exportChatAsJSON(session: ChatSession) {
  const data = JSON.stringify(session, null, 2);
  downloadFile(data, `${session.title || "Nafis_Chat_Export"}.json`, "application/json;charset=utf-8");
}

export function exportChatAsTXT(session: ChatSession) {
  let txt = `==================================================\n`;
  txt += ` Nafis ChatGPT - Chat History\n`;
  txt += ` Title: ${session.title}\n`;
  txt += ` Date: ${new Date().toLocaleString()}\n`;
  txt += `==================================================\n\n`;

  session.messages.forEach((msg) => {
    const sender = msg.role === "user" ? "USER" : "NAFIS CHATGPT";
    txt += `[${sender} - ${new Date(msg.timestamp).toLocaleTimeString()}]\n`;
    txt += `${msg.content}\n`;
    txt += `--------------------------------------------------\n\n`;
  });

  downloadFile(txt, `${session.title || "Nafis_Chat_Export"}.txt`, "text/plain;charset=utf-8");
}

export function exportSingleMessageAsTXT(message: ChatMessage) {
  const sender = message.role === "user" ? "User" : "Nafis ChatGPT";
  const content = `Nafis ChatGPT Response\n\nDate: ${new Date(message.timestamp).toLocaleString()}\nFrom: ${sender}\n\n${message.content}`;
  downloadFile(content, `Nafis_Response_${message.id.slice(0, 6)}.txt`, "text/plain;charset=utf-8");
}

export function exportMcqSetAsTXT(mcqSet: MCQSet) {
  let txt = `==================================================\n`;
  txt += ` Nafis ChatGPT - MCQ Question Bank & Answer Key\n`;
  txt += ` Quiz Title: ${mcqSet.title}\n`;
  txt += ` Total Questions: ${mcqSet.mcqs.length}\n`;
  txt += `==================================================\n\n`;

  mcqSet.mcqs.forEach((q, idx) => {
    txt += `Q${idx + 1}. ${q.question}\n`;
    q.options.forEach((opt, oIdx) => {
      const letter = String.fromCharCode(65 + oIdx);
      txt += `   (${letter}) ${opt}\n`;
    });
    txt += `   Correct Answer: (${String.fromCharCode(65 + q.answerIndex)}) ${q.options[q.answerIndex]}\n`;
    txt += `   Explanation: ${q.explanation}\n\n`;
  });

  downloadFile(txt, `${mcqSet.title.replace(/\s+/g, "_")}_MCQs.txt`, "text/plain;charset=utf-8");
}

export function printOrSaveAsPDF(title: string, htmlBody: string) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #1e293b; line-height: 1.6; }
          h1 { color: #4f46e5; font-size: 24px; border-bottom: 2px solid #e2e8f0; padding-bottom: 8px; }
          .msg { margin-bottom: 24px; padding: 16px; border-radius: 8px; background: #f8fafc; border-left: 4px solid #6366f1; }
          .user { border-left-color: #3b82f6; background: #eff6ff; }
          .meta { font-size: 12px; color: #64748b; margin-bottom: 6px; font-weight: bold; }
          pre { background: #0f172a; color: #f8fafc; padding: 12px; border-radius: 6px; overflow-x: auto; }
          .mcq-card { border: 1px solid #cbd5e1; padding: 12px; border-radius: 6px; margin-top: 8px; background: #fff; }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        ${htmlBody}
        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
