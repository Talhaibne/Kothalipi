import { motion } from "framer-motion";
import { MessageSquare, FileText, Loader2 } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getSpeakerColor, transcriptPlaceholder } from "./data";

const TranscriptChat = ({ messages }) => (
  <div className="flex flex-col gap-4">
    {messages.map((msg, i) => {
      const isLeft = i % 2 === 0;
      const color = getSpeakerColor(msg.speaker);
      return (
        <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04, duration: 0.3 }} className={`flex gap-2.5 ${isLeft ? "" : "flex-row-reverse"}`}>
          <div className={`h-7 w-7 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${color}`}>{msg.speaker.charAt(0)}</div>
          <div className={`max-w-[80%] flex flex-col ${isLeft ? "items-start" : "items-end"}`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold text-foreground">{msg.speaker}</span>
              <span className="text-[10px] font-mono text-muted-foreground/60">{msg.time}</span>
            </div>
            <div className={`rounded-2xl ${isLeft ? "rounded-tl-md" : "rounded-tr-md"} bg-secondary/60 border border-border/20 px-4 py-2.5 shadow-sm`}>
              <p className="text-sm text-foreground/90 leading-relaxed">{msg.text}</p>
            </div>
          </div>
        </motion.div>
      );
    })}
  </div>
);

const TranscriptPanel = ({ isAnalyzing, isAnalyzed, transcriptContent }) => {
  return (
    <div className="lg:flex-[3] rounded-2xl border border-border/50 glass-strong gradient-border overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-3 pt-5 pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 shrink-0"><MessageSquare className="h-4 w-4 text-primary" /></div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">Full Transcript</h3>
            <p className="text-[11px] text-muted-foreground">{isAnalyzed ? "8 messages • 3 speakers" : "Awaiting analysis..."}</p>
          </div>
        </div>
        {isAnalyzed && (
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-500/10 border border-green-500/20">
            <div className="h-1.5 w-1.5 rounded-full bg-green-500" />
            <span className="text-[10px] font-medium text-green-600 dark:text-green-400">Ready</span>
          </div>
        )}
      </div>
      <div className="px-3 pb-5 pt-1 flex-1">
        <ScrollArea className="h-[420px] rounded-xl bg-background/50 border border-border/20 p-4">
          <div className="min-h-[300px]">
            {isAnalyzing ? (
              <div className="flex flex-col items-center justify-center h-[300px] gap-4">
                <div className="relative">
                  <Loader2 className="h-8 w-8 text-primary animate-spin" />
                  <div className="absolute inset-0 h-8 w-8 rounded-full border-2 border-primary/20 animate-pulse-ring" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-foreground">Analyzing Recording</p>
                  <p className="text-xs text-muted-foreground mt-1">Processing audio through ML pipeline...</p>
                </div>
              </div>
            ) : isAnalyzed ? (
              <TranscriptChat messages={(() => { try { return JSON.parse(transcriptContent); } catch { return []; } })()} />
            ) : (
              <div className="flex flex-col items-center justify-center h-[300px] gap-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted/50"><FileText className="h-5 w-5 text-muted-foreground/50" /></div>
                <p className="text-sm text-muted-foreground max-w-[220px]">{transcriptPlaceholder}</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
};

export default TranscriptPanel;
