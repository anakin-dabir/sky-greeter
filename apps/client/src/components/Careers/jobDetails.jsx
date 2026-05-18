import React, { useEffect, useState } from "react";
import { FaMapMarkerAlt, FaClock } from "react-icons/fa";
import { BsCoin } from "react-icons/bs";
import { RxCalendar } from "react-icons/rx";
import { IoBriefcaseOutline } from "react-icons/io5";
import { IoIosCloseCircleOutline } from "react-icons/io";
import { BiCheckDouble } from "react-icons/bi";
import { IoCloudUploadOutline } from "react-icons/io5";
import { appendFormData } from "@ui/utils";
import { toast } from "@ui/components";
import { API_URL } from "@config";
import { Link } from "react-router";
import SuccessSvg from "@ui/assets/svg/success.svg";

function formatPostedTime(isoDate) {
  if (!isoDate) return "Posted";

  const posted = new Date(isoDate);
  const now = new Date();
  const diffMs = now - posted;

  const minutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 60) return `Posted ${minutes}m ago`;
  if (hours < 24) return `Posted ${hours}h ago`;
  return `Posted ${days}d ago`;
}

// ───────────────────────────────────────────────
// FORM STEP INDICATOR
// ───────────────────────────────────────────────
const StepIndicator = ({ step }) => {
  const steps = [
    { id: 1, label: "Personal Information" },
    { id: 2, label: "Professional Information" },
    { id: 3, label: "Upload Documents" },
  ];

  return (
    <div className="w-full mb-6">
      {/* DESKTOP — horizontal layout */}
      <div className="hidden sm:flex items-center justify-between w-full">
        {steps.map((s, i) => {
          const isCompleted = step > s.id;
          const isActive = step === s.id;

          return (
            <React.Fragment key={s.id}>
              {/* Step block */}
              <div className="flex items-center gap-3 flex-shrink-0">
                {/* Circle */}
                <div
                  className={`
                    w-8 h-8 flex items-center justify-center rounded-full text-white text-sm
                    ${isCompleted ? "bg-green-500" : ""}
                    ${isActive ? "bg-[#409EDB]" : ""}
                    ${!isCompleted && !isActive ? "bg-gray-300" : ""}
                  `}
                >
                  {isCompleted ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    s.id
                  )}
                </div>

                {/* Label */}
                <span
                  className={`
                    text-sm font-medium whitespace-nowrap
                    ${isCompleted ? "text-green-600" : ""}
                    ${isActive ? "text-[#409EDB]" : ""}
                    ${!isCompleted && !isActive ? "text-gray-400" : ""}
                  `}
                >
                  {s.label}
                </span>
              </div>

              {/* Horizontal Separator */}
              {i < steps.length - 1 && (
                <div
                  className={`
                    flex-1 h-[2px] mx-4 
                    ${isCompleted ? "bg-green-400" : ""}
                    ${isActive ? "bg-[#409EDB]" : ""}
                    ${!isCompleted && !isActive ? "bg-gray-200" : ""}
                  `}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* MOBILE — stacked layout */}
      <div className="flex flex-col gap-3 sm:hidden">
        {steps.map(s => {
          const isCompleted = step > s.id;
          const isActive = step === s.id;

          return (
            <div key={s.id} className="flex items-center gap-2">
              {/* Circle */}
              <div
                className={`
                  w-7 h-7 flex items-center justify-center rounded-full text-white text-sm
                  ${isCompleted ? "bg-green-500" : ""}
                  ${isActive ? "bg-[#409EDB]" : ""}
                  ${!isCompleted && !isActive ? "bg-gray-300" : ""}
                `}
              >
                {isCompleted ? "✓" : s.id}
              </div>

              {/* Label */}
              <span
                className={`
                  text-sm font-medium
                  ${isCompleted ? "text-green-600" : ""}
                  ${isActive ? "text-[#409EDB]" : ""}
                  ${!isCompleted && !isActive ? "text-gray-400" : ""}
                `}
              >
                {s.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ───────────────────────────────────────────────
// STEP 1
// ───────────────────────────────────────────────
const Step1 = ({ application, setApplication, setStep, step }) => (
  <form
    onSubmit={e => {
      e.preventDefault();
      setStep(2);
    }}
  >
    <StepIndicator step={step} />

    <div className="space-y-4">
      {/* Full Name */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Full Name <span className="text-red-500">*</span>
        </label>
        <input
          required
          minLength={3}
          value={application.name}
          onChange={e => setApplication(prev => ({ ...prev, name: e.target.value }))}
          placeholder="Enter Your Full Name"
          className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]
                     focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
        />
      </div>

      {/* Email */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Email Address <span className="text-red-500">*</span>
        </label>
        <input
          type="email"
          required
          value={application.email}
          onChange={e => setApplication(prev => ({ ...prev, email: e.target.value }))}
          pattern="^[^\s@]+@[^\s@]+\.[^\s@]+$"
          placeholder="example@email.com"
          className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]
                     focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
        />
      </div>

      {/* Phone */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Phone Number <span className="text-red-500">*</span>
        </label>
        <input
          required
          value={application.phone}
          onChange={e => setApplication(prev => ({ ...prev, phone: e.target.value }))}
          pattern="^\+\d{7,15}$"
          placeholder="+1XXXXXXXXXX (include country code)"
          title="Please include country code. Example: +14155552671"
          className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]
                     focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
        />
      </div>

      {/* Address */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Residential Address
          <span className="text-red-500">*</span>
        </label>
        <input
          required
          value={application.residentialAddress}
          onChange={e => setApplication(prev => ({ ...prev, residentialAddress: e.target.value }))}
          placeholder="Enter Your Residential Address"
          className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]"
        />
      </div>

      {/* Location */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* State */}
        <div>
          <label className="block text-sm font-medium mb-1 text-black">
            State <span className="text-red-500">*</span>{" "}
          </label>
          <input
            required
            value={application.state}
            onChange={e => setApplication(prev => ({ ...prev, state: e.target.value }))}
            placeholder="Enter Your State"
            className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]"
          />
        </div>

        {/* City (required) */}
        <div>
          <label className="block text-sm font-medium mb-1 text-black">
            City <span className="text-red-500">*</span>
          </label>
          <input
            required
            value={application.city}
            onChange={e => setApplication(prev => ({ ...prev, city: e.target.value }))}
            placeholder="Enter Your City"
            className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]
                       focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
          />
        </div>

        {/* Country (required) */}
        <div>
          <label className="block text-sm font-medium mb-1 text-black">
            Country <span className="text-red-500">*</span>
          </label>
          <input
            required
            value={application.country}
            onChange={e => setApplication(prev => ({ ...prev, country: e.target.value }))}
            placeholder="Enter Your Country Name"
            className="w-full rounded-xl px-4 py-3 text-sm bg-[#F9FAFB] border border-[#E5E7EB]
                       focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition"
          />
        </div>
      </div>
    </div>

    <div className="mt-8 flex justify-end">
      <button type="submit" className="btn-secondary-dark px-6 py-3 rounded-full font-semibold flex items-center gap-2">
        Continue →
      </button>
    </div>
  </form>
);

// ───────────────────────────────────────────────
// STEP 2
// ───────────────────────────────────────────────
const Step2 = ({ application, setApplication, setStep, step }) => (
  <form onSubmit={e => { e.preventDefault(); setStep(3); }}>
    <StepIndicator step={step} />

    <div className="space-y-4">
      {/* Work Experience — REQUIRED */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Work Experience <span className="text-red-500">*</span>
        </label>
        <textarea
          required
          minLength={20}
          value={application.workExperienceText}
          onChange={e =>
            setApplication(prev => ({
              ...prev,
              workExperienceText: e.target.value,
            }))
          }
          className="
            w-full rounded-xl px-4 py-3 text-sm min-h-[120px]
            bg-[#F9FAFB]
            border border-[#E5E7EB]
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            transition
          "
          placeholder="Briefly describe your work experience, background, or relevant projects"
        />
      </div>

      {/* Languages Spoken — OPTIONAL */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">Languages Spoken</label>
        <input
          value={application.languagesSpoken}
          onChange={e =>
            setApplication(prev => ({
              ...prev,
              languagesSpoken: e.target.value,
            }))
          }
          className="
            w-full rounded-xl px-4 py-3 text-sm
            bg-[#F9FAFB]
            border border-[#E5E7EB]
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            transition
          "
          placeholder="e.g. English, Spanish, Arabic"
        />
      </div>

      {/* Work Authorization */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">Work Authorization Status</label>

        <select
          className="
      w-full rounded-xl px-4 py-3 text-sm
      bg-[#F9FAFB]
      border border-[#E5E7EB]
      text-gray-700
      focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
      transition
    "
          value={application.workAuthorizationStatus}
          onChange={e => setApplication(prev => ({ ...prev, workAuthorizationStatus: e.target.value }))}
          required
        >
          <option value="" disabled>
            Select an option
          </option>
          <option value="AUTHORIZED">Yes, I am authorized to work</option>
          <option value="SPONSORSHIP_REQUIRED">I require sponsorship</option>
          <option value="NOT_AUTHORIZED">No, I am not authorized</option>
        </select>

        <p className="text-xs text-gray-500 mt-1">This helps us understand your eligibility. Documentation is only requested after approval.</p>
      </div>

      {/* Optional Details */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">Additional Details (Optional)</label>

        <input
          type="text"
          className="
      w-full rounded-xl px-4 py-3 text-sm
      bg-[#F9FAFB]
      border border-[#E5E7EB]
      placeholder:text-gray-400
      focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
      transition
    "
          placeholder="e.g. Citizen, Permanent Resident, OPT, Work Permit"
        />
      </div>

      {/* Availability to Start — TEXT INPUT */}
      <div>
        <label className="block text-sm font-medium mb-1 text-black">
          Availability to Start
          <span className="text-red-500">*</span>
        </label>
        <input
          required={true}
          value={application.availability}
          onChange={e =>
            setApplication(prev => ({
              ...prev,
              availability: e.target.value,
            }))
          }
          className="
            w-full rounded-xl px-4 py-3 text-sm
            bg-[#F9FAFB]
            border border-[#E5E7EB]
            placeholder:text-gray-400
            focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
            transition
          "
          placeholder="e.g. Immediately, Within 2 weeks, After June 2026"
        />
      </div>
    </div>

    <div className="mt-8 flex justify-between">
      <button onClick={() => setStep(1)} className="text-sm text-gray-500 hover:underline">
        ← Back
      </button>

      <button type="submit" className="btn-secondary-dark px-6 py-3 rounded-full font-semibold flex items-center gap-2">
        Continue →
      </button>
    </div>
  </form>
);
// ───────────────────────────────────────────────
// STEP 3
// ───────────────────────────────────────────────
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

const Step3 = ({ application, job, setStep, step, resetApplication }) => {
  const [resume, setResume] = useState(null);
  const [photo, setPhoto] = useState(null);
  const [errors, setErrors] = useState({});
  const [success, successSet] = useState(false);
  const [loading, loadingSet] = useState(false);

  const validateFile = (file, type) => {
    if (!file) return null;

    if (file.size > MAX_FILE_SIZE) {
      return "File size must be less than 5 MB";
    }

    if (type === "resume") {
      const allowed = [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document", // DOCX
      ];
      if (!allowed.includes(file.type)) {
        return "Resume must be a PDF or DOCX file";
      }
    }

    if (type === "photo") {
      const allowed = ["image/jpeg", "image/png"];
      if (!allowed.includes(file.type)) {
        return "Photo must be a JPG or PNG image";
      }
    }

    return null;
  };

  const handleFileChange = (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    const error = validateFile(file, type);

    setErrors(prev => ({ ...prev, [type]: error }));

    if (!error) {
      if (type === "resume") setResume(file);
      if (type === "photo") setPhoto(file);
    }
  };

  const handleSubmit = async () => {
    if (!resume) {
      setErrors(prev => ({ ...prev, resume: "Resume is required" }));
      return;
    }

    try {
      const applicationData = {
        jobCode: job.jobCode,
        // personal
        name: application.name,
        email: application.email,
        phone: application.phone,
        residentialAddress: application.residentialAddress,
        city: application.city,
        state: application.state,
        country: application.country,

        // Nested array for work experience
        workExperience: application.workExperienceText?.trim()
          ? [
              {
                title: "General Experience",
                company: "Not specified",
                duration: "Not specified",
                details: [application.workExperienceText.trim()],
              },
            ]
          : [],

        languagesSpoken: application.languagesSpoken ? application.languagesSpoken.split(",").map(l => l.trim()) : [],
        availability: application.availability,
        workAuthorizationStatus: application.workAuthorizationStatus,
        // Files (The actual File objects from your state)
        resume: resume,
        photo: photo || null,
      };
      const formData = appendFormData(applicationData);
      loadingSet(true);

      const res = await fetch(`${API_URL.BASE}/job-applications`, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        toast.success("Application submitted successfully!");
        successSet(true);
      } else {
        const body = await res.json().catch(() => null);
        const message = body?.message || body?.errors?.[0]?.message || "Failed to submit application";
        throw new Error(message);
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit application, Try again.");
    } finally {
      loadingSet(false);
    }
  };

  return (
    <div className="h-full flex flex-col">
      <StepIndicator step={step} />

      {success ? (
        <div className="flex flex-col gap-4 items-center justify-center mb-10 text-center flex-1">
          <img src={SuccessSvg} className="size-32" />

          <div className="text-4xl font-bold text-gray-700">Submission Success</div>
          <div className="text-gray-600">Your application has been submitted successfully, We will review and get back to you via email</div>

          <Link to={"/careers"} onClick={resetApplication} className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}>
            Back to Careers Page
          </Link>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {/* Resume / CV — REQUIRED */}
            <div>
              <label className="block text-sm font-medium mb-1 text-black">
                Resume / CV <span className="text-red-500">*</span>
              </label>

              <label
                className="
              flex items-center justify-between
              w-full rounded-xl px-4 py-3 text-sm
              bg-[#F9FAFB]
              border border-[#E5E7EB]
              cursor-pointer
              hover:bg-[#F3F4F6]
            "
              >
                <span className="truncate text-gray-600">{resume ? resume.name : "Upload your Resume / CV (PDF or DOCX — max 5 MB)"}</span>
                <IoCloudUploadOutline size={20} className="text-gray-600" />
                <input type="file" className="hidden" accept=".pdf,.docx" onChange={e => handleFileChange(e, "resume")} />
              </label>

              {errors.resume && <p className="text-xs text-red-500 mt-1">{errors.resume}</p>}
            </div>

            {/* Professional Photo — OPTIONAL */}
            <div>
              <label className="block text-sm font-medium mb-1 text-black">Professional Photo (optional)</label>

              <label
                className="
              flex items-center justify-between
              w-full rounded-xl px-4 py-3 text-sm
              bg-[#F9FAFB]
              border border-[#E5E7EB]
              cursor-pointer
              hover:bg-[#F3F4F6]
            "
              >
                <span className="truncate text-gray-600">{photo ? photo.name : "Upload a professional photo (JPG or PNG — max 5 MB)"}</span>
                <IoCloudUploadOutline size={20} className="text-gray-600" />
                <input type="file" className="hidden" accept="image/jpeg,image/png" onChange={e => handleFileChange(e, "photo")} />
              </label>

              {errors.photo && <p className="text-xs text-red-500 mt-1">{errors.photo}</p>}
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <button onClick={() => setStep(2)} className="text-sm text-gray-500 hover:underline">
              ← Back
            </button>

            <button disabled={loading} onClick={handleSubmit} className="btn-secondary-dark px-6 py-3 rounded-full font-semibold flex items-center gap-2">
              {(loading ? "Submitting Application..." : "Submit Your Application") + " ✈"}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default function JobDetails({ job, onBack }) {
  const [mode, setMode] = useState("details"); // "details" or "form"
  const [step, setStep] = useState(1); // 1 → 2 → 3

  const initialValues = {
    name: "",
    email: "",
    phone: "",
    residentialAddress: "",
    city: "",
    state: "",
    country: "",

    workExperienceText: "",
    languagesSpoken: "",
    availability: "",
    workAuthorizationStatus: "",

    // files (Step 3)
    resume: null,
    photo: null,
  };
  const [application, setApplication] = useState(initialValues);
  const resetApplication = () => {
    setApplication(initialValues);
    onBack();
  };

  useEffect(() => {
    window.scrollTo({ top: 620, behavior: "smooth" });
  }, []);

  // ───────────────────────────────────────────────
  // LEFT PANEL — DEFAULT VIEW
  // ───────────────────────────────────────────────
  const LeftDetailsCard = () => (
    <div className="mb-6">
      <h3 className="flex flex-wrap items-start gap-3 text-black-main-heading font-semibold text-lg mb-6">
        {job.title}
        <span className="font-light flex items-center gap-1 text-green-600 bg-[#E9FFEA] px-3 py-1 rounded-full text-xs">
          <IoBriefcaseOutline size={16} />
          Regular: {job.jobCode}
        </span>
      </h3>

      {/* HORIZONTAL SEPARATOR */}
      <div className="border-b border-[#E5E7EB] my-2 mb-4"></div>

      <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
        <span className="flex items-center gap-1 px-3 py-1 bg-primary-light text-primary rounded-full">
          <FaMapMarkerAlt className="text-xs" /> {job.location}
        </span>
        <span className="flex items-center gap-1 px-3 py-1 bg-secondary-light text-black-body rounded-full">
          <FaClock className="text-xs" /> {job.type}
        </span>
        <span className="flex items-center gap-1 px-3 py-1 text-[#C4320A] bg-[#FFF6ED] rounded-full">
          <BsCoin className="text-xs" /> {job.salaryType}
        </span>
        <span className="flex items-center gap-1 px-3 py-1 bg-[#FFF6E9] text-[#BE7B19] rounded-full">
          <RxCalendar className="text-xs" /> {formatPostedTime(job.postedAt)}
        </span>
      </div>
    </div>
  );

  // ───────────────────────────────────────────────
  // LEFT PANEL — EXPANDED (WHEN APPLYING)
  // ───────────────────────────────────────────────
  const LeftApplyCard = () => (
    <div className="space-y-6">
      {/* PROCESS STEPS */}
      <div className="p-5 rounded-2xl bg-gray-50 border border-[#EDEFF2]">
        <h4 className="font-semibold text-base mb-4">How the Process Works</h4>

        <ol className="list-none pl-5 space-y-5 text-gray-700">
          <li>
            <p className="font-semibold text-md">1. Submit Your Application</p>
            <p className="text-sm mt-1">Fill out the form with your details and upload required documents.</p>
          </li>

          <li>
            <p className="font-semibold text-md">2. Application Review</p>
            <p className="text-sm mt-1">Our admin team will review your profile for eligibility.</p>
          </li>

          <li>
            <p className="font-semibold text-md">3. Status Notification</p>

            <ul className="list-disc pl-5 mt-1 space-y-1 text-sm text-gray-600">
              <li>
                <span className="font-semibold text-gray-800">Approved</span> — proceed to onboarding
              </li>
              <li>
                <span className="font-semibold text-gray-800">Modification Required</span> — update your information
              </li>
              <li>
                <span className="font-semibold text-gray-800">Not Approved</span> — politely informed with reason
              </li>
            </ul>
          </li>

          <li>
            <p className="font-semibold text-md">4. Onboarding (Approved Applicants Only)</p>
            <p className="text-sm mt-1">Receive training, guidelines, and activation into the system.</p>
          </li>
        </ol>
      </div>

      {/* ABOUT US */}
      <div className="space-y-2">
        <h4 className="font-semibold text-md">About Us</h4>
        <p className="text-sm text-gray-700 leading-relaxed">
          <b>Worldwide Greeter</b> is a premium airport meet-and-greet service dedicated to providing a seamless, stress-free travel experience for passengers
          worldwide. We combine elite hospitality with smart technology—real-time flight tracking, instant communication, curbside coordination, and
          professional concierge support—to elevate the travel experience from arrival to pickup. Our mission is to redefine airport hospitality through safety,
          efficiency, and world-class guest care.
        </p>
      </div>
    </div>
  );
  // ───────────────────────────────────────────────
  // DETAILS VIEW (RIGHT SIDE)
  // ───────────────────────────────────────────────
  const DetailsView = () => (
    <>
      <div className="mb-6">
        <div className="flex justify-end mb-4">
          <button onClick={onBack}>
            <IoIosCloseCircleOutline size={22} className="text-black" />
          </button>
        </div>

        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 mb-4">
          <h3 className="text-black-main font-semibold text-lg">{job.title}</h3>
          <span className="whitespace-nowrap self-start sm:self-center flex items-center gap-1 text-green-600 bg-[#E9FFEA] px-3 py-1 rounded-full text-xs">
            <IoBriefcaseOutline size={16} />
            Regular: {job.jobCode}
          </span>
        </div>

        <button
          onClick={() => {
            setMode("form");
            setStep(1);
          }}
          className="w-full sm:max-w-[120px] btn-secondary-dark p-2 rounded-full font-semibold mb-4 flex gap-2 justify-center"
        >
          Apply <BiCheckDouble size={20} />
        </button>
        <div className="border-b border-[#E5E7EB] my-2 mb-4"></div>

        <div className="flex flex-wrap gap-2 text-xs sm:text-sm">
          <span className="flex items-center gap-1 px-3 py-1 bg-primary-light text-primary rounded-full">
            <FaMapMarkerAlt className="text-xs" /> {job.location}
          </span>
          <span className="flex items-center gap-1 px-3 py-1 bg-secondary-light text-black-body rounded-full">
            <FaClock className="text-xs" /> {job.type}
          </span>
          <span className="flex items-center gap-1 px-3 py-1 text-[#C4320A] bg-[#FFF6ED] rounded-full">
            <BsCoin className="text-xs" /> {job.salaryType}
          </span>
          <span className="flex items-center gap-1 px-3 py-1 bg-[#FFF6E9] text-[#BE7B19] rounded-full">
            <RxCalendar className="text-xs" /> {formatPostedTime(job.postedAt)}
          </span>
        </div>
      </div>

      <div className="space-y-6 text-black-heading font-medium text-sm leading-relaxed">
        <section>
          <h3 className="font-bold mb-2 underline">Job Description:</h3>
          <p>{job.description}</p>
        </section>

        {job.responsibilities?.length > 0 && (
          <section>
            <h3 className="font-bold mb-2">Responsibilities:</h3>
            <ul className="list-disc pl-5 space-y-2">
              {job.responsibilities.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {job.requiredQualifications?.length > 0 && (
          <section>
            <h3 className="font-bold mb-2">Required Qualifications:</h3>
            <ul className="list-disc pl-5 space-y-2">
              {job.requiredQualifications.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {job.preferredQualifications?.length > 0 && (
          <section>
            <h3 className="font-bold mb-2">Preferred Qualifications:</h3>
            <ul className="list-disc pl-5 space-y-2">
              {job.preferredQualifications.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );

  // ───────────────────────────────────────────────
  // MAIN RENDER
  // ───────────────────────────────────────────────

  return (
    <section className="py-12 max-w-8xl px-4 sm:px-0">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT PANEL — ANIMATED EXPANDING HEIGHT */}
        <div
          className={`
          col-span-1 lg:col-span-5 bg-white rounded-3xl p-6 sm:p-8 shadow-xl 
          transition-all duration-500 ease-in-out overflow-hidden 
          ${mode === "form" ? "max-h-[1200px]" : "max-h-[190px]"}
        `}
        >
          {/* Always visible section */}
          <LeftDetailsCard />

          {/* Only visible when applying */}
          {mode === "form" && (
            <div className="mt-6 animate-fade-in">
              <LeftApplyCard />
            </div>
          )}
        </div>

        {/* RIGHT PANEL */}
        <div className="col-span-1 lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 shadow-xl">
          {mode === "details" && <DetailsView />}
          {mode === "form" && step === 1 && <Step1 application={application} setApplication={setApplication} setStep={setStep} step={step} />}

          {mode === "form" && step === 2 && <Step2 application={application} setApplication={setApplication} setStep={setStep} step={step} />}

          {mode === "form" && step === 3 && <Step3 application={application} job={job} setStep={setStep} step={step} resetApplication={resetApplication} />}
        </div>
      </div>
    </section>
  );
}
