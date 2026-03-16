import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Send, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import RichTextEditor from "@/components/RichTextEditor";
import { shareOptions } from "./data";

const SEND_EMAIL_API = "/api/send-email"; // Replace with your backend endpoint

const ShareSection = ({ isAnalyzed, audioBlob, isRecording }) => {
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("Meeting Analysis — Kothalipi");
  const [bodyContent, setBodyContent] = useState(null);
  const [selected, setSelected] = useState(new Set());
  const [sending, setSending] = useState(false);

  const toggleOption = (key) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const isDisabled = (opt) =>
    (opt.needsAudio && (!audioBlob || isRecording)) || (opt.needsAnalysis && !isAnalyzed);

  const handleSend = async () => {
    if (!email || !subject.trim()) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }

    setSending(true);
    const attachments = [...selected].map((s) => shareOptions.find((o) => o.key === s)?.key).filter(Boolean);

    try {
      const formData = new FormData();
      formData.append("to", email);
      formData.append("subject", subject);
      formData.append("body", bodyContent ? JSON.stringify(bodyContent) : "");
      formData.append("attachments", JSON.stringify(attachments));

      // Attach audio blob if selected
      if (selected.has("audio") && audioBlob) {
        formData.append("audioFile", audioBlob, "recording.webm");
      }

      const res = await fetch(SEND_EMAIL_API, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || `Server error (${res.status})`);
      }

      const attachLabels = selected.size > 0
        ? [...selected].map((s) => shareOptions.find((o) => o.key === s)?.label).join(", ")
        : "None";
      toast({ title: "Email Sent!", description: `Sent to ${email} with attachments: ${attachLabels}` });
      setEmail("");
      setSelected(new Set());
    } catch (err) {
      toast({
        title: "Failed to send",
        description: err.message || "Could not send email. Check your backend connection.",
        variant: "destructive",
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: 0.3 }} className="rounded-2xl border border-border/50 glass-strong gradient-border overflow-hidden">
      <div className="px-5 pt-5 pb-3 flex items-center gap-3 border-b border-border/30">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 shrink-0"><Mail className="h-4 w-4 text-primary" /></div>
        <div><h3 className="text-sm font-semibold text-foreground">Compose Email</h3><p className="text-[11px] text-muted-foreground">Send meeting analysis with attachments</p></div>
      </div>
      <div className="px-5 py-4 space-y-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-muted-foreground w-16 shrink-0">To</label>
          <div className="relative flex-1">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground/50" />
            <Input type="email" placeholder="recipient@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-9 h-9 text-sm bg-background/60 border-border/40 rounded-xl" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-muted-foreground w-16 shrink-0">Subject</label>
          <Input type="text" placeholder="Email subject..." value={subject} onChange={(e) => setSubject(e.target.value)} className="h-9 text-sm bg-background/60 border-border/40 rounded-xl" />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Body</label>
          <RichTextEditor value={bodyContent} onChange={setBodyContent} placeholder="Compose your email body..." />
        </div>
        <div>
          <label className="text-xs font-medium text-muted-foreground mb-2 block">Attachments</label>
          <div className="flex flex-wrap gap-2">
            {shareOptions.map((opt) => {
              const active = selected.has(opt.key);
              const disabled = isDisabled(opt);
              return (
                <button key={opt.key} onClick={() => toggleOption(opt.key)} disabled={disabled} className={`group flex items-center gap-2 rounded-xl border px-3 py-2 transition-all duration-200 ${active ? "border-primary bg-primary/10 shadow-sm" : "border-border/40 hover:border-border hover:bg-secondary/30"} disabled:opacity-25 disabled:cursor-not-allowed disabled:hover:border-border/40 disabled:hover:bg-transparent`}>
                  <opt.icon className={`h-3.5 w-3.5 ${active ? "text-primary" : "text-muted-foreground"}`} />
                  <div className="text-left">
                    <span className={`text-[11px] font-medium block ${active ? "text-primary" : "text-foreground"}`}>{opt.label}</span>
                    <span className="text-[9px] text-muted-foreground/60">{opt.desc}</span>
                  </div>
                  {active && (
                    <div className="h-4 w-4 rounded-full bg-primary flex items-center justify-center ml-1">
                      <svg className="h-2.5 w-2.5 text-primary-foreground" viewBox="0 0 12 12" fill="none"><path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={handleSend} disabled={!email || !subject.trim() || sending} className="h-10 rounded-xl gap-2 text-sm font-medium px-6">
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {sending ? "Sending..." : "Send Email"}
          </Button>
        </div>
      </div>
    </motion.div>
  );
};

export default ShareSection;
