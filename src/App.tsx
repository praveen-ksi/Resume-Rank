import React, { useState, useRef, useEffect } from "react";
import { 
  JobTemplate, 
  QueuedFile, 
  ResumeEvaluation 
} from "./types";
import { jobTemplates, demoEvaluations } from "./data/templates";
import CandidateTable from "./components/CandidateTable";
import DetailDrawer from "./components/DetailDrawer";
import ComparisonModal from "./components/ComparisonModal";
import { 
  FileText, 
  UploadCloud, 
  Trash2, 
  Sparkles, 
  Play, 
  CheckCircle, 
  ArrowRight, 
  Briefcase, 
  FileCheck, 
  BarChart, 
  AlertCircle, 
  Database,
  Search,
  BookOpen
} from "lucide-react";

export default function App() {
  // Job Description state
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("frontend-react");
  const [jobDescription, setJobDescription] = useState<string>(jobTemplates[0].description);

  // File analysis state
  const [isDragging, setIsDragging] = useState(false);
  const [queuedFiles, setQueuedFiles] = useState<QueuedFile[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Main reports database
  const [evaluations, setEvaluations] = useState<ResumeEvaluation[]>(demoEvaluations);
  
  // Interactive UI configurations
  const [searchQuery, setSearchQuery] = useState("");
  const [experienceFilter, setExperienceFilter] = useState<string>("all");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [selectedCandidate, setSelectedCandidate] = useState<ResumeEvaluation | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // Side-by-side comparison state
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Weight sliders for UI visualization corresponding to theme aesthetics
  const [technicalWeight, setTechnicalWeight] = useState<number>(40);
  const [experienceWeight, setExperienceWeight] = useState<number>(35);
  const [softSkillsWeight, setSoftSkillsWeight] = useState<number>(25);

  // Manual text description states
  const [inputMode, setInputMode] = useState<"pdf" | "text">("pdf");
  const [textCandidateName, setTextCandidateName] = useState("");
  const [textResumeDetails, setTextResumeDetails] = useState("");
  const [isTextAnalyzing, setIsTextAnalyzing] = useState(false);
  const [textError, setTextError] = useState("");

  const isFirstRender = useRef(true);

  // Clear evaluations and search lists when Target Job Description updates
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setEvaluations([]);
    setSelectedCompareIds([]);
    setSelectedCandidate(null);
  }, [jobDescription]);

  // Synced updates when user changes weights to keep total sum equal to 100
  const handleWeightChange = (type: "tech" | "exp" | "soft", val: number) => {
    if (type === "tech") {
      setTechnicalWeight(val);
      const remaining = 100 - val;
      setExperienceWeight(Math.round(remaining * 0.6));
      setSoftSkillsWeight(Math.round(remaining * 0.4));
    } else if (type === "exp") {
      setExperienceWeight(val);
      const remaining = 100 - val;
      setTechnicalWeight(Math.round(remaining * 0.65));
      setSoftSkillsWeight(Math.round(remaining * 0.35));
    } else {
      setSoftSkillsWeight(val);
      const remaining = 100 - val;
      setTechnicalWeight(Math.round(remaining * 0.55));
      setExperienceWeight(Math.round(remaining * 0.45));
    }
  };

  // Trigger manual text scoring
  const startScoringManualText = async () => {
    if (!textResumeDetails.trim()) {
      setTextError("Please enter some resume/experience description text first.");
      return;
    }
    setTextError("");
    setIsTextAnalyzing(true);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeText: textResumeDetails,
          resumeName: textCandidateName.trim() || undefined,
          jobDescription: jobDescription,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to analyze candidate details.");
      }

      const data = await response.json();
      if (!data.success || !data.report) {
        throw new Error(data.error || "Could not generate analysis report.");
      }

      const report: ResumeEvaluation = data.report;
      // Use user entered name if Gemini provided generic placeholder
      if (textCandidateName.trim() && (!report.candidateName || report.candidateName === "Candidate" || report.candidateName === "Candidate Description")) {
        report.candidateName = textCandidateName.trim();
      }

      // Safeguard: Ensure a unique email for manual entries if missing, empty, or a generic placeholder
      const isPlaceholderEmail = !report.email || 
        report.email.includes("[") || 
        report.email.includes("placeholder") || 
        report.email.includes("example.com") || 
        report.email === "Candidate" || 
        report.email.trim() === "";

      if (isPlaceholderEmail) {
        const cleanName = report.candidateName.toLowerCase().replace(/[^a-z0-9]/g, "");
        report.email = `${cleanName || "candidate"}-${Math.floor(100000 + Math.random() * 900000)}@manual-evaluation.com`;
      }

      setEvaluations(prev => {
        // Safe check: filter out if there exists a candidate with the EXACT same email
        const filtered = prev.filter(c => c.email !== report.email);
        return [report, ...filtered];
      });

      // Clear input
      setTextCandidateName("");
      setTextResumeDetails("");
      
      // Auto open detailed overview
      setSelectedCandidate(report);
      setIsDrawerOpen(true);

    } catch (err: any) {
      console.error(err);
      setTextError(err.message || "Failed to complete resume score of specified description.");
    } finally {
      setIsTextAnalyzing(false);
    }
  };

  // Sync JD text box when picker modifies
  const handleSelectTemplate = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    setSelectedTemplateId(id);
    const matched = jobTemplates.find(t => t.id === id);
    if (matched) {
      setJobDescription(matched.description);
    }
  };

  // Handle file drop & selection
  const handleFilesAdded = (files: FileList | null) => {
    if (!files) return;
    
    const newQueueItems: QueuedFile[] = Array.from(files).map((file) => ({
      id: Math.random().toString(36).substr(2, 9),
      name: file.name,
      size: file.size,
      file: file,
      status: "queued" as const,
      progress: 0,
    }));

    setQueuedFiles((prev) => [...prev, ...newQueueItems]);
  };

  const removeQueuedFile = (id: string) => {
    setQueuedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const clearCompletedQueue = () => {
    setQueuedFiles((prev) => prev.filter((f) => f.status !== "completed"));
  };

  // Main API runner to base64 encode and score each file
  const startScoringQueue = async () => {
    const filesToProcess = queuedFiles.filter(f => f.status === "queued" || f.status === "failed");
    if (filesToProcess.length === 0) return;

    // Update state to active status
    setQueuedFiles(prev => 
      prev.map(f => f.status === "queued" ? { ...f, status: "analyzing" as const, progress: 15 } : f)
    );

    for (const item of filesToProcess) {
      if (!item.file) continue;

      try {
        // Step 1: Read file as base64
        setQueuedFiles(prev => 
          prev.map(f => f.id === item.id ? { ...f, progress: 35 } : f)
        );

        const base64Data = await convertFileToBase64(item.file);
        
        // Step 2: Trigger Express AI API Route
        setQueuedFiles(prev => 
          prev.map(f => f.id === item.id ? { ...f, progress: 65 } : f)
        );

        const response = await fetch("/api/analyze", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            resumeBase64: base64Data,
            resumeName: item.name,
            jobDescription: jobDescription,
            mimeType: item.file.type || "application/pdf"
          }),
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || "Internal evaluation failure status.");
        }

        const data = await response.json();
        
        if (!data.success || !data.report) {
          throw new Error(data.error || "Malformed report returned.");
        }

        // Successfully evaluated candidate! Add to evaluations database
        const processedReport: ResumeEvaluation = data.report;
        
        // Safeguard: Ensure unique email for PDF submissions
        const isPdfPlaceholderEmail = !processedReport.email || 
          processedReport.email.includes("[") || 
          processedReport.email.includes("placeholder") || 
          processedReport.email.includes("example.com") || 
          processedReport.email.trim() === "";

        if (isPdfPlaceholderEmail) {
          const cleanName = processedReport.candidateName.toLowerCase().replace(/[^a-z0-9]/g, "");
          processedReport.email = `${cleanName || "candidate"}-${Math.floor(100000 + Math.random() * 900000)}@pdf-evaluation.com`;
        }

        setEvaluations(prev => {
          // Prevent duplicates by email key
          const filtered = prev.filter(e => e.email !== processedReport.email);
          return [processedReport, ...filtered];
        });

        setQueuedFiles(prev => 
          prev.map(f => f.id === item.id ? { 
            ...f, 
            status: "completed" as const, 
            progress: 100,
            report: processedReport
          } : f)
        );

      } catch (err: any) {
        console.error("Evaluation runtime error:", err);
        setQueuedFiles(prev => 
          prev.map(f => f.id === item.id ? { 
            ...f, 
            status: "failed" as const, 
            error: err.message || "Failed to parse PDF profile." 
          } : f)
        );
      }
    }
  };

  // Helper reader
  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const resultString = reader.result as string;
        // Strip data:application/pdf;base64, prefix
        const base64Clean = resultString.split(",")[1];
        resolve(base64Clean);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Handle search, filtering, and sort metrics
  const filteredCandidates = evaluations.filter(c => {
    const candidateName = c.candidateName || "";
    const matchedSkills = c.matchedSkills || [];
    const education = c.education || "";
    const experienceYears = c.experienceYears || 0;
    const matchScore = c.matchScore || 0;

    const matchesSearch = searchQuery.trim() === "" ||
      candidateName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      matchedSkills.some(s => s.toLowerCase().includes(searchQuery.toLowerCase())) ||
      education.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesExp = experienceFilter === "all" ||
      (experienceFilter === "senior" && experienceYears >= 5) ||
      (experienceFilter === "mid" && experienceYears >= 2 && experienceYears < 5) ||
      (experienceFilter === "junior" && experienceYears < 2);

    const matchesScore = scoreFilter === "all" ||
      (scoreFilter === "top" && matchScore >= 85) ||
      (scoreFilter === "medium" && matchScore >= 65 && matchScore < 85) ||
      (scoreFilter === "low" && matchScore < 65);

    return matchesSearch && matchesExp && matchesScore;
  }).sort((a, b) => (b.matchScore || 0) - (a.matchScore || 0)); // default ranked descending

  // Select Candidate detailed overview
  const handleSelectCandidate = (candidate: ResumeEvaluation) => {
    setSelectedCandidate(candidate);
    setIsDrawerOpen(true);
  };

  // Toggle multi-selection matrix list
  const handleToggleCompare = (candidate: ResumeEvaluation) => {
    const key = candidate.email;
    setSelectedCompareIds(prev => 
      prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
    );
  };

  const handleRemoveFromCompare = (email: string) => {
    setSelectedCompareIds(prev => prev.filter(k => k !== email));
  };

  const selectedForCompare = evaluations.filter(e => selectedCompareIds.includes(e.email));

  // Drag and drop events
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFilesAdded(e.dataTransfer.files);
  };

  // Load sample resumes button
  const loadDemoData = () => {
    setEvaluations(demoEvaluations);
  };

  return (
    <div id="recruit-rank-workspace" className="h-screen w-screen flex flex-col bg-slate-50 text-slate-800 font-sans overflow-hidden">
      
      {/* HEADER SECTION */}
      <header className="h-16 bg-slate-900 border-b border-slate-950 flex items-center justify-between px-8 shrink-0 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-500 rounded-lg flex items-center justify-center text-white font-extrabold shadow-sm">
            <Sparkles className="w-5 h-5 fill-indigo-200 stroke-indigo-600" />
          </div>
          <div>
            <h1 className="text-white font-black text-lg tracking-tight flex items-center gap-2">
              ResumeRank <span className="text-indigo-400 font-semibold text-xs bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-900">v2.5 Professional</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden sm:block">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Analysis Engine</div>
            <div className="text-sm text-slate-200 font-bold flex items-center gap-2 justify-end">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Gemini 3.5 Flash Active
            </div>
          </div>
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 font-bold text-sm">
            HR
          </div>
        </div>
      </header>

      {/* CORE WORKSPACE */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* LEFT WORKSPACE SIDEBAR (JOB REQUIREMENT PARAMETERS) */}
        <aside className="w-80 bg-white border-r border-slate-200 flex flex-col p-6 shrink-0 h-full overflow-y-auto">
          
          {/* Target Job Role & Template select option */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-indigo-500" />
              Job Profile Template
            </label>
            <select
              id="job-template-select"
              value={selectedTemplateId}
              onChange={handleSelectTemplate}
              className="w-full text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-hidden focus:border-indigo-400 cursor-pointer"
            >
              <option value="">Custom Target Role</option>
              {jobTemplates.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.title}
                </option>
              ))}
            </select>
          </div>

          {/* Job Description editor area */}
          <div className="mb-6 flex-1 flex flex-col min-h-[160px]">
            <div className="flex justify-between items-center mb-2">
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest">
                Target Job Description
              </label>
              <button 
                onClick={() => setJobDescription("")}
                className="text-[10px] text-rose-500 hover:underline font-bold"
              >
                Clear
              </button>
            </div>
            <textarea
              id="job-desc-textarea"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste target Job Description requirements (skills, qualifications, expected stack, years of experience) to rank candidate resumes raw fit..."
              className="w-full flex-1 p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 font-medium leading-relaxed resize-none focus:outline-hidden focus:ring-1 focus:ring-indigo-100 focus:border-indigo-400 placeholder:text-slate-400 select-text"
              style={{ minHeight: '180px' }}
            />
          </div>

          {/* Real-time Dynamic Weights Sidebar visualizer */}
          <div className="border-t border-slate-150 pt-5 mt-auto">
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <BarChart className="w-3.5 h-3.5 text-indigo-500" />
              Ranking Priorities
            </label>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center text-xs text-slate-600 mb-1 font-medium">
                  <span>Technical Alignment</span>
                  <span className="text-indigo-600 font-bold">{technicalWeight}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="80" 
                  value={technicalWeight} 
                  onChange={(e) => handleWeightChange("tech", parseInt(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-600 mb-1 font-medium">
                  <span>Industry Experience</span>
                  <span className="text-indigo-600 font-bold">{experienceWeight}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="80" 
                  value={experienceWeight} 
                  onChange={(e) => handleWeightChange("exp", parseInt(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-slate-600 mb-1 font-medium">
                  <span>Qualitative Attributes</span>
                  <span className="text-indigo-600 font-bold">{softSkillsWeight}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="60" 
                  value={softSkillsWeight} 
                  onChange={(e) => handleWeightChange("soft", parseInt(e.target.value))}
                  className="w-full accent-indigo-500 cursor-pointer"
                />
              </div>
            </div>
            
            <p className="text-[10px] text-slate-400 mt-4 leading-relaxed italic text-center">
              Weights automatically maintain target balance for ranking candidates.
            </p>
          </div>

        </aside>

        {/* RIGHT WORKSPACE DISPLAY (DASHBOARD GRID) */}
        <section className="flex-1 flex flex-col p-8 gap-6 overflow-y-auto h-full">
          
          {/* INPUT METHOD SELECTION CONTROL */}
          <div className="flex bg-slate-200/60 p-1.5 rounded-xl self-start gap-1 shrink-0 border border-slate-200 shadow-2xs">
            <button
              type="button"
              onClick={() => setInputMode("pdf")}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                inputMode === "pdf"
                  ? "bg-white text-indigo-700 shadow-xs ring-1 ring-black/5"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <UploadCloud className="w-4 h-4 text-indigo-500" />
              Upload Multiple PDFs
            </button>
            <button
              type="button"
              onClick={() => setInputMode("text")}
              className={`px-4.5 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
                inputMode === "text"
                  ? "bg-white text-indigo-700 shadow-xs ring-1 ring-black/5"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              <FileCheck className="w-4 h-4 text-emerald-500" />
              Enter Resume Description
            </button>
          </div>

          {/* DYNAMIC ANALYSIS CONTROLS ZONE */}
          {inputMode === "pdf" ? (
            <div 
              id="drag-and-drop-gate"
              className={`bg-white rounded-2xl border-2 border-dashed p-6 transition duration-150 flex flex-col relative ${
                isDragging 
                  ? "border-indigo-400 bg-indigo-50/15" 
                  : "border-slate-200 hover:border-slate-300"
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              {/* Hidden Input field */}
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={(e) => handleFilesAdded(e.target.files)}
                multiple 
                accept=".pdf,application/pdf"
                className="hidden" 
              />

              <div className="flex flex-wrap md:flex-nowrap items-center gap-6 justify-between">
                
                {/* Promo graphics & callout */}
                <div 
                  className="flex items-center gap-4 cursor-pointer"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 shrink-0 border border-indigo-100">
                    <UploadCloud className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Upload Multiple Candidate Resumes</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Drag and drop PDF files here, or <span className="text-indigo-600 font-semibold underline">browse local directory</span>
                    </p>
                  </div>
                </div>

                {/* Action Toolbar */}
                <div className="flex items-center gap-2.5 ml-auto shrink-0">
                  {evaluations.length === 0 && (
                    <button 
                      type="button"
                      onClick={loadDemoData}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 transition"
                    >
                      Load Mock Candidates
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={queuedFiles.filter(f => f.status === "queued" || f.status === "failed").length === 0}
                    onClick={startScoringQueue}
                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs shadow-md transition ${
                      queuedFiles.filter(f => f.status === "queued" || f.status === "failed").length === 0
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                        : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-100/50"
                    }`}
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    Score Profiles ({queuedFiles.filter(f => f.status === "queued" || f.status === "failed").length})
                  </button>
                </div>

              </div>

              {/* Active Analysis Queue list */}
              {queuedFiles.length > 0 && (
                <div className="mt-5 border-t border-slate-100 pt-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Queue Monitor ({queuedFiles.length} file{queuedFiles.length > 1 ? "s" : ""})
                    </span>
                    <button 
                      onClick={clearCompletedQueue}
                      className="text-[10px] font-bold text-slate-500 hover:text-indigo-600"
                    >
                      Clean Processed Queue
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {queuedFiles.map((file) => (
                      <div 
                        key={file.id} 
                        className="bg-slate-50 border border-slate-150 rounded-xl p-3 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2 max-w-[80%]">
                            <FileText className="w-4 h-4 text-slate-400 shrink-0" />
                            <div className="truncate">
                              <p className="text-xs font-semibold text-slate-700 truncate" title={file.name}>
                                {file.name}
                              </p>
                              <p className="text-[10px] text-slate-400 font-medium">
                                {(file.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {file.status === "queued" && (
                              <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">Queued</span>
                            )}
                            {file.status === "analyzing" && (
                              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded animate-pulse">Analyzing</span>
                            )}
                            {file.status === "completed" && (
                              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded flex items-center gap-1">
                                <CheckCircle className="w-3 h-3 text-emerald-500" /> Done
                              </span>
                            )}
                            {file.status === "failed" && (
                              <span className="text-[10px] font-semibold text-rose-500 bg-rose-50 px-2 py-0.5 rounded" title={file.error}>Failed</span>
                            )}

                            <button 
                              onClick={() => removeQueuedFile(file.id)}
                              className="text-slate-400 hover:text-rose-500 p-1"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Micro Progress bar */}
                        {(file.status === "analyzing" || file.status === "completed") && (
                          <div className="w-full bg-slate-200 h-1 rounded-full overflow-hidden mt-2">
                            <div 
                              className="bg-indigo-500 h-full transition-all duration-300"
                              style={{ width: `${file.progress}%` }}
                            />
                          </div>
                        )}

                        {/* Error descriptive report view option */}
                        {file.status === "failed" && file.error && (
                          <p className="text-[10px] text-rose-500 font-medium mt-1.5 leading-normal max-h-12 overflow-y-auto">
                            Error: {file.error}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          ) : (
            /* MANUAL RESUME TEXT DESCRIPTION SCORER */
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col gap-4 shadow-sm text-left">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-500" /> Evaluate Specific Resume Text (One at a Time)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Enter applicant information and copy-paste their professional summary, career experience, or LinkedIn text to score details instantly.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Candidate Full Name
                  </label>
                  <input
                    type="text"
                    value={textCandidateName}
                    onChange={(e) => setTextCandidateName(e.target.value)}
                    placeholder="e.g. Jordan Michael"
                    className="w-full bg-slate-50/70 border border-slate-200 text-xs font-semibold rounded-xl py-2.5 px-3 focus:outline-hidden focus:border-indigo-400 placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Target Alignment Setting
                  </label>
                  <div className="h-10 flex items-center px-3 bg-slate-50 rounded-xl border border-dashed border-slate-250 text-[11px] text-slate-500">
                    Will compare details strictly against targets in the active sidebar.
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex justify-between items-center">
                  <span>Resume Content & Description Details (No files needed)</span>
                  <span className="text-[10px] text-slate-400 font-medium normal-case">Supports projects, skills, education listings</span>
                </label>
                <textarea
                  value={textResumeDetails}
                  onChange={(e) => setTextResumeDetails(e.target.value)}
                  placeholder="Paste candidate career record, projects catalog, or a description of their job skills here..."
                  className="w-full h-44 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-700 placeholder:text-slate-400 resize-none focus:outline-hidden focus:ring-1 focus:ring-indigo-100 focus:border-indigo-400 select-text"
                />
              </div>

              {textError && (
                <div className="bg-rose-50 text-rose-600 text-xs font-medium p-3 rounded-lg flex items-center gap-2 border border-rose-100">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {textError}
                </div>
              )}

              <div className="flex justify-end gap-3 items-center border-t border-slate-100 pt-4 mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTextCandidateName("");
                    setTextResumeDetails("");
                    setTextError("");
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Clear Fields
                </button>
                <button
                  type="button"
                  disabled={isTextAnalyzing || !textResumeDetails.trim()}
                  onClick={startScoringManualText}
                  className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold shadow-md transition ${
                    isTextAnalyzing || !textResumeDetails.trim()
                      ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed shadow-none"
                      : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-100/30"
                  }`}
                >
                  {isTextAnalyzing ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin shrink-0" />
                      Analyzing Resume Profile...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Perform AI Scoring
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* CRITICAL DATA SUMMARY & ADVANCED QUERY AND FILTERS TAB */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            
            {/* Filters dashboard */}
            <div className="flex flex-wrap items-center gap-2.5">
              
              {/* Search text filter container */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
                <input 
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search applicants, skills, school..."
                  className="bg-white border border-slate-200 text-xs font-semibold rounded-xl py-2 pl-9 pr-4 w-60 focus:outline-hidden focus:border-indigo-400 placeholder:text-slate-400 shadow-3xs"
                />
              </div>

              {/* Experience bracket filter selection */}
              <select
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
                className="bg-white border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-hidden focus:border-indigo-400 cursor-pointer shadow-3xs"
              >
                <option value="all">Experience (All)</option>
                <option value="senior">Senior (5+ Years)</option>
                <option value="mid">Mid-level (2-5 Years)</option>
                <option value="junior">Junior (0-2 Years)</option>
              </select>

              {/* Fit score range selection */}
              <select
                value={scoreFilter}
                onChange={(e) => setScoreFilter(e.target.value)}
                className="bg-white border border-slate-200 text-xs font-semibold rounded-xl py-2 px-3 focus:outline-hidden focus:border-indigo-400 cursor-pointer shadow-3xs"
              >
                <option value="all">Alignment (All)</option>
                <option value="top">Exceptional (85%+ score)</option>
                <option value="medium">Strong (65%-84% score)</option>
                <option value="low">Mismatch (&lt;65% score)</option>
              </select>

              {/* Quick clear resets */}
              {(searchQuery || experienceFilter !== "all" || scoreFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setExperienceFilter("all");
                    setScoreFilter("all");
                  }}
                  className="text-xs text-indigo-600 hover:underline font-bold"
                >
                  Reset filters
                </button>
              )}

            </div>

            {/* Quick side-by-side action launch triggers */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedCompareIds.length < 2}
                onClick={() => setIsCompareModalOpen(true)}
                className={`inline-flex items-center gap-1.5 px-4.5 py-2 rounded-xl text-xs font-bold shadow-3xs transition border ${
                  selectedCompareIds.length < 2
                    ? "bg-white text-slate-400 border-slate-250 cursor-not-allowed"
                    : "bg-indigo-600 text-white border-indigo-650 hover:bg-indigo-700"
                }`}
              >
                <span>Compare Side-by-Side</span>
                <span className="bg-indigo-900/40 text-indigo-100 rounded-full px-1.5 py-0.1 select-none text-[10px]">
                  {selectedCompareIds.length}
                </span>
              </button>
            </div>

          </div>

          {/* CANDIDATES GRID TABLE COMPONENT */}
          <CandidateTable 
            candidates={filteredCandidates}
            onSelectCandidate={handleSelectCandidate}
            selectedCompareIds={selectedCompareIds}
            onToggleCompare={handleToggleCompare}
          />

          {/* HELPFUL TIPS TOOLBAR */}
          <div className="bg-slate-100 rounded-xl p-4 flex items-center justify-between border border-slate-200/50">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-slate-500" />
              <p className="text-[11px] text-slate-500 font-medium">
                <strong>Tip for recruiters:</strong> Tick the compare checkboxes in rows to inspect candidates head-to-head on education, missing competencies, and experience parameters.
              </p>
            </div>
          </div>

        </section>

      </main>

      {/* CORE FOOTER BAR */}
      <footer className="h-8 bg-slate-100 border-t border-slate-200 flex items-center justify-between px-6 shrink-0">
        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
          Powered by Gemini 3.5 Flash Model
        </div>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Analysis Engine Online</span>
          </div>
        </div>
      </footer>

      {/* DETAILED ANALYSIS REPORT DRAWER */}
      <DetailDrawer 
        candidate={selectedCandidate}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedCandidate(null);
        }}
      />

      {/* RECRUITMENT ROW COMPARISON MATRIX OVERVIEW MODAL */}
      <ComparisonModal 
        candidates={selectedForCompare}
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onRemoveFromCompare={handleRemoveFromCompare}
      />

    </div>
  );
}
