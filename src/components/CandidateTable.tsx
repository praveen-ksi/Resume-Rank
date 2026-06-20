import React from "react";
import { ResumeEvaluation } from "../types";
import { Check, AlertCircle, Sparkles, Award, User, Mail, Phone, Calendar, ArrowUpRight, Scale } from "lucide-react";

interface CandidateTableProps {
  candidates: ResumeEvaluation[];
  onSelectCandidate: (candidate: ResumeEvaluation) => void;
  selectedCompareIds: string[];
  onToggleCompare: (candidate: ResumeEvaluation) => void;
}

export default function CandidateTable({
  candidates,
  onSelectCandidate,
  selectedCompareIds,
  onToggleCompare,
}: CandidateTableProps) {
  
  const getScoreColor = (score: number) => {
    if (score >= 85) return { bg: "bg-emerald-50 text-emerald-700 border-emerald-200", circular: "stroke-emerald-500 text-emerald-500", raw: "emerald" };
    if (score >= 65) return { bg: "bg-amber-50 text-amber-700 border-amber-200", circular: "stroke-amber-500 text-amber-500", raw: "amber" };
    return { bg: "bg-rose-50 text-rose-700 border-rose-200", circular: "stroke-rose-500 text-rose-500", raw: "rose" };
  };

  return (
    <div id="candidates-table-container" className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-slate-800 flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" />
            Ranked Evaluation Analysis ({candidates.length})
          </h3>
          <p className="text-sm text-slate-500 mt-0.5">
            Candidates sorted dynamically by job-fit relevancy score. Select row for deep overview.
          </p>
        </div>
        
        {selectedCompareIds.length > 0 && (
          <div className="flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-150">
            <span className="text-xs font-semibold text-indigo-600">
              {selectedCompareIds.length} candidate{selectedCompareIds.length > 1 ? "s" : ""} marked for comparison
            </span>
          </div>
        )}
      </div>

      <div className="overflow-x-auto">
        <table id="ranked-candidates-table" className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
              <th className="py-4 px-6 text-center w-16">Compare</th>
              <th className="py-4 px-6 w-24 text-center">Score</th>
              <th className="py-4 px-6">Candidate & Contact</th>
              <th className="py-4 px-6 hidden md:table-cell">Education & Experience</th>
              <th className="py-4 px-6 hidden lg:table-cell">Key Skill Highlights</th>
              <th className="py-4 px-6 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {candidates.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-slate-400 text-sm">
                  No evaluated candidates available. Paste a Job Description above, configure a few resume PDFs, and hit analyze!
                </td>
              </tr>
            ) : (
              candidates.map((c, i) => {
                const isSelectedForCompare = selectedCompareIds.includes(c.email);
                const colors = getScoreColor(c.matchScore);
                
                return (
                  <tr 
                    key={c.email || i} 
                    className="hover:bg-slate-50/50 transition duration-150 group cursor-pointer"
                    onClick={() => onSelectCandidate(c)}
                  >
                    {/* Compare Selection Checkbox */}
                    <td 
                      className="py-4 px-6 text-center"
                      onClick={(e) => {
                        e.stopPropagation(); // Avoid triggering full modal open
                        onToggleCompare(c);
                      }}
                    >
                      <button
                        type="button"
                        className={`w-5 h-5 rounded flex items-center justify-center transition border ${
                          isSelectedForCompare 
                            ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" 
                            : "border-slate-300 hover:border-indigo-400 bg-white"
                        }`}
                      >
                        {isSelectedForCompare && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </button>
                    </td>

                    {/* Circular Score Visualizer */}
                    <td className="py-4 px-6 text-center">
                      <div className="inline-flex items-center justify-center relative w-12 h-12">
                        {/* Circle background */}
                        <svg className="w-12 h-12 transform -rotate-90">
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            className="text-slate-100 stroke-current"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r="20"
                            className={`stroke-current ${colors.circular}`}
                            strokeWidth="3.5"
                            fill="transparent"
                            strokeDasharray={125.6}
                            strokeDashoffset={125.6 - (125.6 * c.matchScore) / 100}
                          />
                        </svg>
                        <span className="absolute text-xs font-bold text-slate-800">
                          {c.matchScore}%
                        </span>
                      </div>
                    </td>

                    {/* Name & Contact Info */}
                    <td className="py-4 px-6">
                      <div className="font-semibold text-slate-800 group-hover:text-indigo-600 transition flex items-center gap-1.5">
                        {c.candidateName}
                        {c.matchScore >= 85 && (
                          <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5 mt-1 text-xs text-slate-500 font-medium">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" /> {c.email || "No email stated"}
                        </span>
                        {c.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3 h-3 text-slate-400" /> {c.phone}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Education & Experience Years */}
                    <td className="py-4 px-6 hidden md:table-cell">
                      <div className="text-sm font-medium text-slate-700">
                        {c.experienceYears} Year{c.experienceYears !== 1 ? "s" : ""} Exp.
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex items-center gap-1 max-w-[200px] truncate" title={c.education}>
                        <Award className="w-3 h-3 text-indigo-400 shrink-0" />
                        {c.education}
                      </div>
                    </td>

                    {/* Key Skill Highlights (First 3 skills) */}
                    <td className="py-4 px-6 hidden lg:table-cell">
                      <div className="flex flex-wrap gap-1 max-w-[280px]">
                        {c.matchedSkills.slice(0, 3).map((skill, sIdx) => (
                          <span 
                            key={sIdx} 
                            className="bg-slate-100 text-slate-700 text-[10px] font-semibold px-2 py-0.5 rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                        {c.matchedSkills.length > 3 && (
                          <span className="bg-indigo-50 text-indigo-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                            +{c.matchedSkills.length - 3} more
                          </span>
                        )}
                        {c.matchedSkills.length === 0 && (
                          <span className="text-xs text-slate-400 italic">No direct matches</span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-1 max-w-[280px] line-clamp-1 italic">
                        {c.summary}
                      </div>
                    </td>

                    {/* View Report Trigger */}
                    <td className="py-4 px-6 text-right">
                      <button 
                        type="button"
                        className="inline-flex items-center gap-1 bg-slate-50 text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-2xs border border-slate-200 hover:border-indigo-200 transition"
                      >
                        Report <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
