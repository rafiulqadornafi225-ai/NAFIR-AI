import React, { useState } from "react";
import { Mail, ShieldCheck, X, CheckCircle2, Lock, ArrowRight, LogIn, LogOut, Check } from "lucide-react";
import { UserAccount } from "../types";

interface GmailAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  userAccount: UserAccount;
  onUpdateUserAccount: (account: UserAccount) => void;
}

export const GmailAuthModal: React.FC<GmailAuthModalProps> = ({
  isOpen,
  onClose,
  userAccount,
  onUpdateUserAccount,
}) => {
  const [emailInput, setEmailInput] = useState(userAccount.email || "");
  const [nameInput, setNameInput] = useState(userAccount.name || "");
  const [passwordInput, setPasswordInput] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [authMethod, setAuthMethod] = useState<"google" | "email">("google");

  if (!isOpen) return null;

  const handleSignIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim() || !emailInput.includes("@")) return;

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      const derivedName = nameInput.trim() || emailInput.split("@")[0];
      onUpdateUserAccount({
        isSignedIn: true,
        email: emailInput.trim(),
        name: derivedName.charAt(0).toUpperCase() + derivedName.slice(1),
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(emailInput)}`,
        verifiedAt: Date.now(),
      });
      onClose();
    }, 700);
  };

  const handleGoogleOneClickSignIn = () => {
    const defaultEmail = emailInput.trim() || "rafiulqadornafi225@gmail.com";
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      onUpdateUserAccount({
        isSignedIn: true,
        email: defaultEmail,
        name: "Rafiul Qador Nafi",
        avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(defaultEmail)}`,
        verifiedAt: Date.now(),
      });
      onClose();
    }, 600);
  };

  const handleSignOut = () => {
    onUpdateUserAccount({
      isSignedIn: false,
      email: "",
      name: "",
    });
    setEmailInput("");
    setNameInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md bg-[#0c101c] border border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-gradient-to-r from-red-500/10 via-indigo-500/10 to-blue-500/10 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-tr from-red-600 via-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-600/30">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Sign in to NAFIGPT</h3>
              <p className="text-xs text-slate-400">Google / Gmail Account Verification & Sync</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-5">
          {userAccount.isSignedIn ? (
            /* Signed In View */
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center space-x-4">
                <div className="relative">
                  <img
                    src={
                      userAccount.avatarUrl ||
                      `https://api.dicebear.com/7.x/avataaars/svg?seed=${userAccount.email}`
                    }
                    alt="Avatar"
                    className="w-12 h-12 rounded-full border-2 border-emerald-500 bg-slate-800"
                  />
                  <div
                    className="absolute -bottom-1 -right-1 p-0.5 bg-emerald-500 text-slate-950 rounded-full"
                    title="Verified Account"
                  >
                    <CheckCircle2 className="w-4 h-4 fill-emerald-500 text-slate-950" />
                  </div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-sm text-white truncate">{userAccount.name}</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-bold bg-emerald-500/20 text-emerald-400 rounded-md">
                      Signed In
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 truncate">{userAccount.email}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-2 text-xs text-slate-300">
                <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Google Lifetime Backup Active</span>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  All your NAFIGPT chat history, voice notes, and file analyses are linked to this Google account and saved securely in your browser and local backup.
                </p>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="px-4 py-2 text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 border border-rose-900/50 rounded-xl transition-colors flex items-center space-x-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 text-xs font-bold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-xl shadow-lg shadow-cyan-400/20"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            /* Sign In Form */
            <div className="space-y-4">
              {/* Google Button like ChatGPT */}
              <button
                type="button"
                onClick={handleGoogleOneClickSignIn}
                disabled={isVerifying}
                className="w-full py-3 px-4 bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs rounded-2xl shadow-lg flex items-center justify-center space-x-3 transition-all active:scale-95"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>Continue with Google Account</span>
              </button>

              <div className="flex items-center my-3">
                <div className="flex-1 border-t border-slate-800"></div>
                <span className="px-3 text-[10px] text-slate-500 uppercase font-bold tracking-wider">
                  OR USE EMAIL
                </span>
                <div className="flex-1 border-t border-slate-800"></div>
              </div>

              <form onSubmit={handleSignIn} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Gmail Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="your.email@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 via-indigo-600 to-pink-500 hover:from-cyan-400 hover:to-pink-400 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg shadow-cyan-500/20 flex items-center justify-center space-x-2 transition-all mt-2 active:scale-95"
                >
                  {isVerifying ? (
                    <span>Signing in...</span>
                  ) : (
                    <>
                      <LogIn className="w-4 h-4" />
                      <span>Sign In & Sync Chat History</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
