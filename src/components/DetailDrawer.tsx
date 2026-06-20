import React from "react";
import { ResumeEvaluation } from "../types";
import { X, Check, EyeOff, Award, Bookmark, Calendar, Sparkles, FolderSync, Mail, Phone, FileText, ArrowRightLeft, ThumbsUp, HelpCircle } from "lucide-react";

interface DetailDrawerProps {
  candidate: ResumeEvaluation | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DetailDrawer({ candidate, isOpen, onClose }: DetailDrawerProps) {
  if (!isOpen || !candidate) return null;

  const score = candidate.matchScore;
  const getScoreMeta = (val: number) => {
    if (val >= 90) return { title: "Outstanding Match", color: "text-emerald-600 bg-emerald-50", progress: "bg-emerald-500", desc: "This applicant aligns closely with the core requirements of this role and is strongly recommended for scheduling an interview." };
    if (val >= 70) return { title: "Strong Qualified", color: "text-amber-600 bg-amber-50", progress: "bg-amber-500", desc: "Solid experience and strong skill overlap. Suitable candidate; any secondary skill gaps can be covered through training." };
    return { title: "Potential/Mismatch", color: "text-rose-600 bg-rose-50", progress: "bg-rose-500", desc: "Contains significant requirement gaps. Recommended for secondary review or standard rejection depending on pipeline density." };
  };

  const meta = getScoreMeta(score);

  return (
    <div id="detail-drawer-overlay" className="fixed inset-0 z-50 overflow-hidden bg-slate-900/60 backdrop-blur-xs flex justify-end transition duration-300">
      <div 
        id="detail-drawer-content"
        className="w-full max-w-2xl bg-slate-50 h-full shadow-2xl flex flex-col overflow-hidden animate-slide-in relative"
      >
        {/* Header toolbar */}
        <div className="bg-white border-b border-slate-100 p-5 sticky top-0 z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-lg">
              {candidate.candidateName.charAt(0)}
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-lg">{candidate.candidateName}</h2>
              <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                {candidate.email && (
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" /> {candidate.email}
                  </span>
                )}
                {candidate.phone && (
                  <span className="flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {candidate.phone}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition text-slate-500 hover:text-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Report Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Performance scorecard */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 shadow-xs flex flex-wrap md:flex-nowrap items-center gap-6">
            <div className="text-center shrink-0">
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Fit Score</span>
              <div className="text-4xl font-extrabold text-slate-900 tracking-tight mt-1">
                {candidate.matchScore}<span className="text-xl text-slate-400">%</span>
              </div>
              <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full mt-2 ${meta.color}`}>
                {meta.title}
              </span>
            </div>
            
            <div className="border-l border-slate-100 md:pl-6 space-y-2">
              <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className={`h-full ${meta.progress}`} style={{ width: `${candidate.matchScore}%` }} />
              </div>
              <p className="text-xs text-slate-600 leading-relaxed font-medium">
                {meta.desc}
              </p>
            </div>
          </div>

          {/* Core Profile Metrics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Experience Level</span>
              <div className="text-lg font-bold text-slate-800 mt-1 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-indigo-500" />
                {candidate.experienceYears} Years Total
              </div>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Highest Education</span>
              <div className="text-lg font-bold text-slate-800 mt-1 flex items-center gap-1.5 truncate" title={candidate.education}>
                <Award className="w-4 h-4 text-indigo-500 shrink-0" />
                {candidate.education}
              </div>
            </div>
          </div>

          {/* Quick elevator pitch */}
          <div className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100/50">
            <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> High-Level Overview
            </h4>
            <p className="text-sm text-indigo-900 mt-1.5 leading-relaxed font-medium">
              "{candidate.summary}"
            </p>
          </div>

          {/* Skills Breakdown Grid */}
          <div className="bg-white border border-slate-100 rounded-xl p-5 space-y-4">
            {/* Matched skills */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                <Check className="w-4 h-4 text-emerald-500" /> Matched Requirements ({candidate.matchedSkills.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {candidate.matchedSkills.length > 0 ? (
                  candidate.matchedSkills.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-emerald-50 text-emerald-700 border border-emerald-100 text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1"
                    >
                      <Check className="w-3 h-3 text-emerald-500 shrink-0" />
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-slate-400 italic">No skills align with Job Description specifications</span>
                )}
              </div>
            </div>

            <hr className="border-slate-100" />

            {/* Missing skills */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5 mb-2.5">
                <FolderSync className="w-4 h-4 text-amber-500" /> Unresolved requirement gaps ({candidate.missingSkills.length})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {candidate.missingSkills.length > 0 ? (
                  candidate.missingSkills.map((skill, index) => (
                    <span 
                      key={index}
                      className="bg-amber-50 text-amber-700 border border-amber-100 text-xs font-semibold px-2.5 py-1 rounded-lg flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                      {skill}
                    </span>
                  ))
                ) : (
                  <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 border border-emerald-150 px-2 ml-1 rounded">No key gaps! Matches job specs fully.</span>
                )}
              </div>
            </div>
          </div>

          {/* Strengths and Weaknesses dashboard */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Strengths */}
            <div className="bg-white border border-slate-100 rounded-xl p-4">
              <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <ThumbsUp className="w-4 h-4" /> Noted Highlights
              </h4>
              <ul className="space-y-2">
                {candidate.keyStrengths.map((s, idx) => (
                  <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <span className="text-emerald-500 shrink-0 font-bold">•</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>

            {/* Improvement fields */}
            <div className="bg-white border border-slate-100 rounded-xl p-4">
              <h4 className="text-xs font-bold text-rose-700 uppercase tracking-wider flex items-center gap-1.5 mb-3">
                <HelpCircle className="w-4 h-4" /> Areas for Review
              </h4>
              <ul className="space-y-2">
                {candidate.areasForImprovement.map((w, idx) => (
                  <li key={idx} className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <span className="text-rose-400 shrink-0 font-bold">•</span>
                    {w}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Extracted Resume Text summary */}
          <div className="bg-white border border-slate-100 rounded-xl overflow-hidden shadow-xs">
            <div className="bg-slate-50 px-4 py-3 border-b border-slate-100 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-500" /> Extracted History & Details
              </span>
            </div>
            
            <div className="p-4 overflow-y-auto max-h-72 text-xs font-mono text-slate-700 whitespace-pre-wrap leading-relaxed select-text bg-slate-950 text-slate-200">
              {candidate.extractedResumeTextSummarized || "No extracted history text was generated."}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
