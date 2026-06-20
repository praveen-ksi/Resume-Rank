export interface ResumeEvaluation {
  candidateName: string;
  email: string;
  phone: string;
  matchScore: number;
  summary: string;
  experienceYears: number;
  education: string;
  matchedSkills: string[];
  missingSkills: string[];
  keyStrengths: string[];
  areasForImprovement: string[];
  extractedResumeTextSummarized: string;
}

export interface QueuedFile {
  id: string;
  name: string;
  size: number;
  file?: File;
  status: "queued" | "analyzing" | "completed" | "failed";
  progress: number;
  error?: string;
  report?: ResumeEvaluation;
}

export interface JobTemplate {
  id: string;
  title: string;
  description: string;
}
