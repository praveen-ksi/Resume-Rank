import React from "react";
import { ResumeEvaluation } from "../types";
import { X, Check, Award, Calendar, Sparkles, AlertCircle, ThumbsUp } from "lucide-react";

interface ComparisonModalProps {
  candidates: ResumeEvaluation[];
  isOpen: boolean;
  onClose: () => void;
  onRemoveFromCompare: (email: string) => void;
}

export default function ComparisonModal({
  candidates,
  isOpen,
  onClose,
  onRemoveFromCompare,
}: ComparisonModalProps) {
  if (!isOpen) return null;

  return (
    <div id="compare-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        id="compare-modal-box"
        className="bg-slate-50 w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Header bar */}
        <div className="bg-white border-b border-slate-100 p-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" />
              Side-by-Side Recruitment Comparison
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Review and compare key telemetry, competencies, and qualifications of candidate profiles.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100 transition text-slate-500"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Comparison grid */}
        <div className="flex-1 overflow-auto p-6">
          {candidates.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              No candidates selected. Go back and check the row compare boxes.
            </div>
          ) : (
            <div className="min-w-[800px] grid" style={{ gridTemplateColumns: `180px repeat(${candidates.length}, minmax(220px, 1fr))` }}>
              
              {/* --- ROW 1: CANDIDATE INFO --- */}
              <div className="bg-slate-100/50 p-4 font-semibold text-slate-700 rounded-tl-xl border border-slate-200 flex items-center">
                Candidate
              </div>
              {candidates.map((c, idx) => (
                <div 
                  key={c.email} 
                  className={`p-4 bg-white border border-slate-200 flex flex-col justify-between relative ${
                    idx === candidates.length - 1 ? "rounded-tr-xl" : ""
                  }`}
                >
                  <div>
                    <h3 className="font-bold text-slate-800 text-base">{c.candidateName}</h3>
                    <p className="text-xs text-slate-500 mt-0.5 max-w-[200px] truncate">{c.email}</p>
                  </div>
                  <button
                    onClick={() => onRemoveFromCompare(c.email)}
                    className="absolute top-3 right-3 text-xs font-semibold text-rose-500 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2 py-1 rounded"
                  >
                    Remove
                  </button>
                </div>
              ))}

              {/* --- ROW 2: OVERALL SCORE --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Job-Fit Match Score
              </div>
              {candidates.map((c) => {
                const isHigh = c.matchScore >= 85;
                const scoreColor = isHigh 
                  ? "text-emerald-600 bg-emerald-50 border-emerald-200" 
                  : c.matchScore >= 65 
                    ? "text-amber-600 bg-amber-50 border-amber-200"
                    : "text-rose-600 bg-rose-50 border-rose-200";

                return (
                  <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200 flex items-center gap-3">
                    <span className={`text-2xl font-black px-3 py-1 rounded-lg border ${scoreColor}`}>
                      {c.matchScore}%
                    </span>
                    <span className="text-xs font-semibold text-slate-600">
                      {isHigh ? "Exceptional Option" : c.matchScore >= 65 ? "Qualified Backfill" : "Low Alignment"}
                    </span>
                  </div>
                );
              })}

              {/* --- ROW 3: EXPERIENCE --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Total Experience
              </div>
              {candidates.map((c) => (
                <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200 font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-indigo-500" />
                  {c.experienceYears} Years
                </div>
              ))}

              {/* --- ROW 4: ACADEMICS --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Education
              </div>
              {candidates.map((c) => (
                <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200 text-sm text-slate-600 font-medium flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-500" />
                  {c.education}
                </div>
              ))}

              {/* --- ROW 5: MATCHED SKILLS --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Overlapping Skills
              </div>
              {candidates.map((c) => (
                <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200 space-y-1.5">
                  <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-full">
                    {c.matchedSkills.length} Verified skills
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-[140px] overflow-y-auto pt-1">
                    {c.matchedSkills.slice(0, 8).map((sk) => (
                      <span key={sk} className="text-[10px] bg-slate-100 text-slate-700 border border-slate-150 font-bold px-1.5 py-0.5 rounded">
                        {sk}
                      </span>
                    ))}
                    {c.matchedSkills.length > 8 && (
                      <span className="text-[10px] text-indigo-500 font-bold bg-indigo-50 px-1.5 rounded">
                        +{c.matchedSkills.length - 8} more
                      </span>
                    )}
                  </div>
                </div>
              ))}

              {/* --- ROW 6: MISSING SKILLS --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Missing Skills / Gaps
              </div>
              {candidates.map((c) => (
                <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200 space-y-1.5">
                  <span className="text-[10px] text-amber-600 font-bold bg-amber-50 px-2 py-0.5 rounded-full">
                    {c.missingSkills.length} Requirements Absent
                  </span>
                  <div className="flex flex-wrap gap-1 max-h-[140px] overflow-y-auto pt-1">
                    {c.missingSkills.slice(0, 6).map((sk) => (
                      <span key={sk} className="text-[10px] bg-amber-50 text-amber-800 border border-amber-100 font-semibold px-1.5 py-0.5 rounded">
                        {sk}
                      </span>
                    ))}
                    {c.missingSkills.length === 0 && (
                      <span className="text-xs text-emerald-600 font-medium">None, exact match</span>
                    )}
                  </div>
                </div>
              ))}

              {/* --- ROW 7: TOP HIGHLIGHTS --- */}
              <div className="bg-slate-50/70 p-4 font-semibold text-slate-700 border-x border-b border-slate-200 flex items-center">
                Competitive Strengths
              </div>
              {candidates.map((c) => (
                <div key={c.email} className="p-4 bg-white border-r border-b border-slate-200">
                  <ul className="space-y-1.5">
                    {c.keyStrengths.slice(0, 3).map((st, sidx) => (
                      <li key={sidx} className="text-xs text-slate-600 flex items-start gap-1">
                        <ThumbsUp className="w-3 h-3 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="line-clamp-3 leading-tight">{st}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer toolbar */}
        <div className="bg-white border-t border-slate-100 p-4 flex items-center justify-end">
          <button
            onClick={onClose}
            className="bg-slate-800 text-white hover:bg-slate-700 transition px-6 py-2 rounded-xl text-xs font-semibold"
          >
            Close Matrix Overview
          </button>
        </div>
      </div>
    </div>
  );
}
