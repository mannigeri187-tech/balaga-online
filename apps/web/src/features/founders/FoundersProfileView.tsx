import React, { useState, useRef, useEffect } from "react";
import { useWorld } from "../../contexts/WorldContext";
import { useAuth } from "../../contexts/AuthContext";
import {
  MapPin,
  Briefcase,
  GraduationCap,
  Award,
  Edit3,
  Share2,
  Building2,
  Sparkles,
  Check,
  Plus,
  ChevronLeft,
  Camera,
  X,
} from "lucide-react";
import { PremiumCrown } from "../../components/ui/PremiumCrown";
import { BlueProjectIcon } from "../../components/ui/VerificationBadge";

interface FoundersProfileViewProps {
  onNavigateTab?: (tab: string) => void;
}

interface ExperienceItem {
  title: string;
  company: string;
  period: string;
}

interface EducationItem {
  school: string;
  degree: string;
  period: string;
}

const OPPORTUNITY_OPTIONS = [
  "Co-Founder Collaboration",
  "Early-Stage Angel Inquiries",
  "Technical Co-Founder",
  "Advisor",
  "Full-Time Role",
  "Contract / Consulting",
  "Enterprise Partnerships",
];

const LOCATION_SUGGESTIONS = [
  "Bengaluru, Karnataka, India",
  "Hyderabad, Telangana, India",
  "Mumbai, Maharashtra, India",
  "Delhi NCR, India",
  "Pune, Maharashtra, India",
  "Chennai, Tamil Nadu, India",
  "Kolkata, West Bengal, India",
  "Ahmedabad, Gujarat, India",
  "Jaipur, Rajasthan, India",
  "Kochi, Kerala, India",
  "San Francisco, CA, USA",
  "New York, NY, USA",
  "London, United Kingdom",
  "Singapore",
  "Dubai, UAE",
  "Toronto, Canada",
  "Berlin, Germany",
  "Remote / Global",
];

export const FoundersProfileView: React.FC<FoundersProfileViewProps> = ({ onNavigateTab }) => {
  const { founderProfile } = useWorld();
  const { account, isEmailVerified } = useAuth();
  const storageKey = `chill2build_founder_profile_${account?.id || "guest"}`;

  const saved = (() => {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || "{}");
    } catch {
      return {};
    }
  })();

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>(saved.avatarUrl || "");
  const [bannerUrl, setBannerUrl] = useState<string>(saved.bannerUrl || "");
  const [headline, setHeadline] = useState<string>(saved.headline ?? founderProfile?.headline ?? "");
  const [aboutText, setAboutText] = useState<string>(saved.aboutText ?? founderProfile?.bio ?? "");
  const [location, setLocation] = useState<string>(saved.location ?? founderProfile?.broadLocation ?? "");
  const [opportunities, setOpportunities] = useState<string[]>(saved.opportunities || []);
  const [experiences, setExperiences] = useState<ExperienceItem[]>(saved.experiences || []);
  const [educations, setEducations] = useState<EducationItem[]>(saved.educations || []);
  const [skills, setSkills] = useState<string[]>(saved.skills || founderProfile?.skills || []);
  const [connectionsCount] = useState<number>(saved.connectionsCount || 0);
  const [followersCount] = useState<number>(saved.followersCount || 0);

  const [isEditingAbout, setIsEditingAbout] = useState(false);
  const [tempAbout, setTempAbout] = useState(aboutText);
  const [showOppModal, setShowOppModal] = useState(false);
  const [showSectionModal, setShowSectionModal] = useState(false);

  // Add Profile Section form states
  const [newHeadline, setNewHeadline] = useState(headline);
  const [newLocation, setNewLocation] = useState(location);
  const [newExpTitle, setNewExpTitle] = useState("");
  const [newExpCompany, setNewExpCompany] = useState("");
  const [newExpPeriod, setNewExpPeriod] = useState("");
  const [newEduSchool, setNewEduSchool] = useState("");
  const [newEduDegree, setNewEduDegree] = useState("");
  const [newSkill, setNewSkill] = useState("");

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem(
      storageKey,
      JSON.stringify({
        avatarUrl,
        bannerUrl,
        headline,
        aboutText,
        location,
        opportunities,
        experiences,
        educations,
        skills,
        connectionsCount,
        followersCount,
      })
    );
  }, [storageKey, avatarUrl, bannerUrl, headline, aboutText, location, opportunities, experiences, educations, skills, connectionsCount, followersCount]);

  const notify = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setter: (v: string) => void, label: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
        notify(`${label} updated!`);
      }
    };
    reader.readAsDataURL(file);
  };

  const toggleOpportunity = (opt: string) => {
    setOpportunities((prev) => (prev.includes(opt) ? prev.filter((x) => x !== opt) : [...prev, opt]));
  };

  const handleSaveSections = () => {
    setHeadline(newHeadline.trim());
    setLocation(newLocation.trim());
    if (newExpTitle.trim() && newExpCompany.trim()) {
      setExperiences((prev) => [{ title: newExpTitle.trim(), company: newExpCompany.trim(), period: newExpPeriod.trim() || "Present" }, ...prev]);
      setNewExpTitle("");
      setNewExpCompany("");
      setNewExpPeriod("");
    }
    if (newEduSchool.trim() && newEduDegree.trim()) {
      setEducations((prev) => [{ school: newEduSchool.trim(), degree: newEduDegree.trim(), period: "" }, ...prev]);
      setNewEduSchool("");
      setNewEduDegree("");
    }
    if (newSkill.trim()) {
      const added = newSkill.split(",").map((s) => s.trim()).filter(Boolean);
      setSkills((prev) => Array.from(new Set([...prev, ...added])));
      setNewSkill("");
    }
    setShowSectionModal(false);
    notify("Profile saved!");
  };

  const isVerifiedFounder = Boolean(isEmailVerified && account?.is18PlusVerified);
  const isPremium = account?.subscriptionTier === "premium";
  const displayName = founderProfile?.displayName || account?.email?.split("@")[0] || "Founder";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6 animate-in fade-in duration-300">
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-600 text-white text-xs font-bold shadow-2xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          {toastMessage}
        </div>
      )}

      {onNavigateTab && (
        <button
          onClick={() => onNavigateTab("dashboard")}
          className="flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ChevronLeft className="w-4 h-4" /> Back to Founders Command Center
        </button>
      )}

      {/* Hidden File Inputs */}
      <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setAvatarUrl, "Profile photo")} />
      <input ref={bannerInputRef} type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setBannerUrl, "Banner photo")} />

      {/* HERO PROFILE CARD */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 overflow-hidden shadow-2xl">
        {/* Banner (Click to Upload) */}
        <div
          onClick={() => bannerInputRef.current?.click()}
          className="h-44 sm:h-52 relative cursor-pointer group bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 overflow-hidden"
          title="Click to upload banner photo"
        >
          {bannerUrl && <img src={bannerUrl} alt="Profile Banner" className="w-full h-full object-cover" />}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition flex items-center justify-center opacity-0 group-hover:opacity-100">
            <span className="px-3 py-1.5 rounded-xl bg-slate-950/90 border border-slate-700 text-xs font-semibold text-white flex items-center gap-1.5">
              <Camera className="w-3.5 h-3.5" /> Upload Banner Photo
            </span>
          </div>
          {isVerifiedFounder && (
            <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full bg-slate-950/80 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Verified Account
            </div>
          )}
        </div>

        {/* Profile Details */}
        <div className="px-6 sm:px-8 pb-8 relative">
          {/* Avatar (Click to Upload) */}
          <div
            onClick={() => avatarInputRef.current?.click()}
            className="-mt-16 mb-4 relative inline-block cursor-pointer group"
            title="Click to upload profile photo"
          >
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full border-4 border-slate-950 bg-slate-800 flex items-center justify-center text-4xl font-black text-emerald-400 shadow-2xl overflow-hidden relative">
              {avatarUrl ? <img src={avatarUrl} alt={displayName} className="w-full h-full object-cover" /> : initial}
              {opportunities.length > 0 && (
                <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full pointer-events-none">
                  <defs>
                    <path id="openToArc" d="M 16,74 A 46,46 0 0,0 104,74" />
                  </defs>
                  <path d="M 10,72 A 52,52 0 0,0 110,72" fill="none" stroke="#15803d" strokeWidth="18" strokeLinecap="round" opacity="0.92" />
                  <text fill="#ffffff" fontSize="8.5" fontWeight="800" letterSpacing="1">
                    <textPath href="#openToArc" startOffset="50%" textAnchor="middle">
                      {`#OPENTO${opportunities[0].toUpperCase().replace(/[^A-Z]/g, "").slice(0, 10)}`}
                    </textPath>
                  </text>
                </svg>
              )}
            </div>
            <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
              <Camera className="w-6 h-6 text-white" />
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{displayName}</h1>
                {isPremium && <PremiumCrown size="sm" />}
                {isVerifiedFounder && (
                  <span title="Verified Account">
                    <BlueProjectIcon size={16} />
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-300 font-medium leading-relaxed">
                {headline || <span className="text-slate-500 italic">No headline added yet — click &ldquo;Add Profile Section&rdquo; to add yours.</span>}
              </p>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-400">
                <span className="flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" />
                  {location || "Location not set"}
                </span>
                <span>•</span>
                <span className="font-bold text-emerald-400">{connectionsCount} connections</span>
                <span>•</span>
                <span>{followersCount} followers</span>
              </div>
            </div>

            {(experiences[0] || educations[0]) && (
              <div className="space-y-2 text-xs text-slate-300 shrink-0">
                {experiences[0] && (
                  <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-2 rounded-xl">
                    <Building2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="font-semibold">{experiences[0].company} ({experiences[0].title})</span>
                  </div>
                )}
                {educations[0] && (
                  <div className="flex items-center gap-2 bg-slate-950/60 border border-slate-800 px-3 py-2 rounded-xl">
                    <GraduationCap className="w-4 h-4 text-indigo-400 shrink-0" />
                    <span className="font-semibold">{educations[0].school}</span>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 mt-6">
            <button
              onClick={() => setShowOppModal(true)}
              className="px-4 py-2 rounded-xl font-bold text-xs bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-900/30 transition"
            >
              Open to Opportunities
            </button>
            <button
              onClick={() => setShowSectionModal(true)}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition"
            >
              Add Profile Section
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
                notify("Profile link copied!");
              }}
              className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 font-semibold text-xs flex items-center gap-1.5 transition"
            >
              <Share2 className="w-3.5 h-3.5" /> Share
            </button>
          </div>

          {/* Publicly Visible Opportunities Banner */}
          {opportunities.length > 0 && (
            <div className="mt-5 p-4 rounded-2xl bg-emerald-950/30 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-emerald-400">
                  Open to {opportunities.slice(0, 2).join(" & ")}
                </div>
                <div className="text-xs text-slate-300 mt-0.5">
                  {opportunities.join(", ")} {location ? `• ${location}` : ""}
                </div>
              </div>
              <button onClick={() => setShowOppModal(true)} className="text-[11px] text-emerald-400 underline self-start sm:self-center">
                Edit
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ABOUT SECTION */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 sm:p-8 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">About</h2>
          <button
            onClick={() => {
              setTempAbout(aboutText);
              setIsEditingAbout(!isEditingAbout);
            }}
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 transition"
          >
            <Edit3 className="w-4 h-4" />
          </button>
        </div>
        {isEditingAbout ? (
          <div className="space-y-3">
            <textarea
              value={tempAbout}
              onChange={(e) => setTempAbout(e.target.value)}
              rows={4}
              placeholder="Write your bio..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-3 text-sm text-slate-200 focus:outline-none focus:border-emerald-500"
            />
            <div className="flex justify-end gap-2">
              <button onClick={() => setIsEditingAbout(false)} className="px-4 py-1.5 rounded-lg bg-slate-800 text-xs text-slate-300">Cancel</button>
              <button
                onClick={() => {
                  setAboutText(tempAbout);
                  setIsEditingAbout(false);
                  notify("About section updated!");
                }}
                className="px-4 py-1.5 rounded-lg bg-emerald-600 text-xs font-bold text-white"
              >
                Save
              </button>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
            {aboutText || <span className="text-slate-500 italic">No bio added yet.</span>}
          </p>
        )}
      </div>

      {/* EXPERIENCE & EDUCATION */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-emerald-400" /> Experience
            </h2>
            <button onClick={() => setShowSectionModal(true)} className="text-xs text-emerald-400 hover:underline flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {experiences.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No experience added yet.</p>
          ) : (
            <div className="space-y-3">
              {experiences.map((exp, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="text-sm font-bold text-white">{exp.title}</div>
                  <div className="text-xs text-slate-300">{exp.company} • {exp.period}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-indigo-400" /> Education
            </h2>
            <button onClick={() => setShowSectionModal(true)} className="text-xs text-indigo-400 hover:underline flex items-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          {educations.length === 0 ? (
            <p className="text-xs text-slate-500 italic">No education added yet.</p>
          ) : (
            <div className="space-y-3">
              {educations.map((edu, i) => (
                <div key={i} className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                  <div className="text-sm font-bold text-white">{edu.school}</div>
                  <div className="text-xs text-slate-300">{edu.degree}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* SKILLS */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/50 p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-400" /> Skills
          </h2>
          <button onClick={() => setShowSectionModal(true)} className="text-xs text-amber-400 hover:underline flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
        {skills.length === 0 ? (
          <p className="text-xs text-slate-500 italic">No skills added yet.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {skills.map((s) => (
              <span key={s} className="px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold text-slate-200 border border-slate-700">
                {s}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* OPEN TO OPPORTUNITIES MODAL */}
      {showOppModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Open to Opportunities</h3>
              <button onClick={() => setShowOppModal(false)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <p className="text-xs text-slate-400">Select what you&rsquo;re open to. This will be visible on your profile to all visitors.</p>
            <div className="space-y-2">
              {OPPORTUNITY_OPTIONS.map((opt) => {
                const active = opportunities.includes(opt);
                return (
                  <button
                    key={opt}
                    onClick={() => toggleOpportunity(opt)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between transition ${
                      active ? "bg-emerald-950/60 border-emerald-500 text-emerald-300" : "bg-slate-950 border-slate-800 text-slate-300"
                    }`}
                  >
                    <span>{opt}</span>
                    {active && <Check className="w-4 h-4 text-emerald-400" />}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => {
                setShowOppModal(false);
                notify("Opportunities updated!");
              }}
              className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
            >
              Save &amp; Display on Profile
            </button>
          </div>
        </div>
      )}

      {/* ADD PROFILE SECTION MODAL */}
      {showSectionModal && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Edit / Add Profile Section</h3>
              <button onClick={() => setShowSectionModal(false)} className="text-slate-400 hover:text-white"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Headline</label>
                <input value={newHeadline} onChange={(e) => setNewHeadline(e.target.value)} placeholder="e.g., Founder & Full-Stack Engineer" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>

              <div>
                <label className="text-slate-400 block mb-1">Location (Search City, State, Country)</label>
                <input list="chill2build-locations" value={newLocation} onChange={(e) => setNewLocation(e.target.value)} placeholder="Type city, state, or country..." className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <datalist id="chill2build-locations">
                  {LOCATION_SUGGESTIONS.map((loc) => <option key={loc} value={loc} />)}
                </datalist>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">Add Experience</div>
                <input value={newExpTitle} onChange={(e) => setNewExpTitle(e.target.value)} placeholder="Role / Title (e.g., Founder)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <input value={newExpCompany} onChange={(e) => setNewExpCompany(e.target.value)} placeholder="Company / Startup" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <input value={newExpPeriod} onChange={(e) => setNewExpPeriod(e.target.value)} placeholder="Period (e.g., 2024 - Present)" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">Add Education</div>
                <input value={newEduSchool} onChange={(e) => setNewEduSchool(e.target.value)} placeholder="University / College" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
                <input value={newEduDegree} onChange={(e) => setNewEduDegree(e.target.value)} placeholder="Degree / Field" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-2">
                <div className="font-bold text-slate-200">Add Skills (comma separated)</div>
                <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} placeholder="e.g., React, Node.js, AI, Product" className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-white" />
              </div>
            </div>

            <button onClick={handleSaveSections} className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold">
              Save Profile Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
