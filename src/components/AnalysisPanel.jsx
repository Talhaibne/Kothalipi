import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { mockAnalyzedContent } from "./analysis/data";
import TranscriptPanel from "./analysis/TranscriptPanel";
import StatusCard from "./analysis/StatusCard";
import ExportsCard from "./analysis/ExportsCard";
import FullAnalysis from "./analysis/FullAnalysis";
import DocumentPreview from "./analysis/DocumentPreview";
import ShareSection from "./analysis/ShareSection";

const AnalysisPanel = ({ audioBlob, isRecording }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isAnalyzed, setIsAnalyzed] = useState(false);

  useEffect(() => {
    if (audioBlob && !isRecording && !isAnalyzed && !isAnalyzing) {
      const analyze = async () => {
        setIsAnalyzing(true);
        await new Promise((r) => setTimeout(r, 3000));
        setIsAnalyzed(true);
        setIsAnalyzing(false);
      };
      analyze();
    }
  }, [audioBlob, isRecording]);

  const transcriptContent = isAnalyzed
    ? mockAnalyzedContent.transcript
    : "The full conversation transcript will appear here after analysis...";

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="w-full mt-6 flex flex-col gap-4 px-2"
    >
      <div className="flex flex-col lg:flex-row gap-4">
        <TranscriptPanel isAnalyzing={isAnalyzing} isAnalyzed={isAnalyzed} transcriptContent={transcriptContent} />
        <div className="lg:flex-1 flex flex-col gap-3 lg:self-stretch">
          <StatusCard isRecording={isRecording} isAnalyzing={isAnalyzing} isAnalyzed={isAnalyzed} />
          <ExportsCard isRecording={isRecording} isAnalyzed={isAnalyzed} audioBlob={audioBlob} />
        </div>
      </div>
      <div className="flex flex-col lg:flex-row gap-4">
        <FullAnalysis isAnalyzed={isAnalyzed} />
        <DocumentPreview isAnalyzed={isAnalyzed} transcriptContent={transcriptContent} />
      </div>
      <ShareSection isAnalyzed={isAnalyzed} audioBlob={audioBlob} isRecording={isRecording} />
    </motion.div>
  );
};

export default AnalysisPanel;
