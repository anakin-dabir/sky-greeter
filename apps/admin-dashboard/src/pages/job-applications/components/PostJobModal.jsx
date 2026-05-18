import { useState, useEffect } from "react";
import { Modal, ModalContent, ModalHeader, ModalBody, ModalFooter, Button, Input, Textarea, Select, SelectItem } from "@heroui/react";
import { X, ChevronRight } from "lucide-react";
import { useCreateJobMutation, useUpdateJobMutation } from "@ui/api";
import { callApi } from "@ui/utils";

const CATEGORIES = [
  { label: "Design Position", value: "Design Position" },
  { label: "Operational Management", value: "Operational Management" },
  { label: "Development", value: "Development" },
  { label: "Data Science", value: "Data Science" },
  { label: "Marketing Position", value: "Marketing Position" },
];

const LOCATIONS = [
  { label: "100% Remote", value: "100% Remote" },
  { label: "Onsite", value: "Onsite" },
  { label: "Hybrid", value: "Hybrid" },
];

const JOB_TYPES = [
  { label: "Full-Time", value: "Full-Time" },
  { label: "Part-Time", value: "Part-Time" },
  { label: "Contract", value: "Contract" },
];

const SALARY_TYPES = [
  { label: "Competitive Salary", value: "Competitive Salary" },
  { label: "Hourly Rate", value: "Hourly Rate" },
  { label: "Fixed Price", value: "Fixed Price" },
];

const INITIAL_FORM = {
  category: "",
  title: "",
  description: "",
  location: "",
  type: "",
  salaryType: "",
  jobDescription: "",
  responsibilities: "",
  requiredQualifications: "",
  preferredQualifications: "",
  welcomeMessage: "",
  aboutCompany: "",
};

const toFormString = (val) => Array.isArray(val) ? val.join("\n") : val || "";

function jobToForm(job) {
  return {
    category: job.category || "",
    title: job.title || "",
    description: job.description || "",
    location: job.location || "",
    type: job.type || "",
    salaryType: job.salaryType || "",
    jobDescription: job.jobDescription || "",
    responsibilities: toFormString(job.responsibilities),
    requiredQualifications: toFormString(job.requiredQualifications),
    preferredQualifications: toFormString(job.preferredQualifications),
    welcomeMessage: job.welcomeMessage || "",
    aboutCompany: job.aboutCompany || "",
  };
}

export function PostJobModal({ isOpen, onClose, editJob = null }) {
  const isEdit = !!editJob;
  const [form, setForm] = useState(INITIAL_FORM);
  const [createJob] = useCreateJobMutation();
  const [updateJob] = useUpdateJobMutation();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && editJob) setForm(jobToForm(editJob));
    else if (isOpen) setForm(INITIAL_FORM);
  }, [isOpen, editJob]);

  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: typeof e === "string" ? e : e?.target?.value ?? "" }));
  const setSelect = (field) => (keys) => setForm((prev) => ({ ...prev, [field]: Array.from(keys)[0] || "" }));

  const handleClose = () => {
    setForm(INITIAL_FORM);
    onClose();
  };

  const handleSubmit = async (status) => {
    setLoading(true);
    if (isEdit) {
      await callApi(updateJob, { jobCode: editJob.jobCode, body: { ...form, status } }, { success: "Job updated", serverError: true }, () => handleClose());
    } else {
      await callApi(createJob, { ...form, status }, { success: "Job created", serverError: true }, () => handleClose());
    }
    setLoading(false);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      hideCloseButton
      size="3xl"
      scrollBehavior="inside"
      classNames={{
        base: "bg-white rounded-[40px] max-h-[90vh]",
        header: "p-8 border-b border-gray-100",
        body: "p-8 scrollbar-hide",
        footer: "p-8 border-t border-gray-100"
      }}
    >
      <ModalContent>
        <ModalHeader className="flex justify-between items-center">
          <h2 className="text-3xl font-bold text-[#001C34]">{isEdit ? "Edit Job" : "Post New Job"}</h2>
          <button onClick={handleClose} className="text-[#001C34] hover:text-gray-600 transition-colors">
            <X size={28} strokeWidth={2.5} />
          </button>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-10">
            {/* Categories */}
            <FormSelect label="Job Categories" placeholder="Select a category" options={CATEGORIES} selectedKeys={form.category ? new Set([form.category]) : new Set()} onSelectionChange={setSelect("category")} />

            {/* Title */}
            <FormField label="Job Title">
              <Input
                placeholder="Enter job title"
                variant="bordered"
                value={form.title}
                onChange={set("title")}
                classNames={{ inputWrapper: "h-16 rounded-2xl border-gray-200 px-6", input: "text-lg font-medium" }}
              />
            </FormField>

            {/* Brief Description */}
            <SectionField label="Brief Description" placeholder="Enter a concise overview of the job responsibilities" limit={500} value={form.description} onChange={set("description")} />

            {/* Location & Type */}
            <div className="grid grid-cols-2 gap-8">
              <FormSelect label="Job Location" placeholder="Select a location" options={LOCATIONS} selectedKeys={form.location ? new Set([form.location]) : new Set()} onSelectionChange={setSelect("location")} />
              <FormSelect label="Job Type" placeholder="Select a job type" options={JOB_TYPES} selectedKeys={form.type ? new Set([form.type]) : new Set()} onSelectionChange={setSelect("type")} />
            </div>

            {/* Salary Type */}
            <FormSelect label="Salary Type" placeholder="Select a salary type" options={SALARY_TYPES} selectedKeys={form.salaryType ? new Set([form.salaryType]) : new Set()} onSelectionChange={setSelect("salaryType")} />

            <SectionField label="Job Description" placeholder="Please provide complete details of the job description" limit={2000} value={form.jobDescription} onChange={set("jobDescription")} />
            <SectionField label="Responsibilities" placeholder="Enter a concise overview of the job responsibilities" limit={2000} value={form.responsibilities} onChange={set("responsibilities")} />
            <SectionField label="Required Qualifications" placeholder="Provide a brief summary of the job requirements and necessary qualifications" limit={2000} value={form.requiredQualifications} onChange={set("requiredQualifications")} />
            <SectionField label="Preferred Qualifications" placeholder="Provide a brief summary of the desired qualifications for the job" limit={2000} value={form.preferredQualifications} onChange={set("preferredQualifications")} />
            <SectionField label="Welcome Message" placeholder="Craft a warm and inviting message for your candidate" limit={150} value={form.welcomeMessage} onChange={set("welcomeMessage")} />
            <SectionField label="About the Company" placeholder="Provide a brief summary of the company" limit={2000} value={form.aboutCompany} onChange={set("aboutCompany")} />
          </div>
        </ModalBody>
        <ModalFooter className="flex gap-6">
          <Button
            onPress={handleClose}
            variant="bordered"
            isDisabled={loading}
            className="flex-1 h-16 rounded-2xl border-gray-200 text-[#374758] font-bold text-lg"
          >
            Cancel
          </Button>
          <Button
            onPress={() => handleSubmit("Draft")}
            variant="bordered"
            isLoading={loading}
            className="flex-1 h-16 rounded-2xl border-gray-200 text-[#374758] font-bold text-lg"
          >
            Save to Draft
          </Button>
          <Button
            onPress={() => handleSubmit("Active")}
            isLoading={loading}
            className="flex-[1.5] h-16 rounded-2xl bg-[#001C34] text-white font-bold text-lg flex items-center justify-center gap-2"
          >
            Save & Publish <ChevronRight size={20} />
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}

function FormField({ label, children }) {
  return (
    <div className="space-y-4">
      <label className="text-lg font-bold text-[#374758]">
        {label} <span className="text-red-500">*</span>
      </label>
      {children}
    </div>
  );
}

function FormSelect({ label, placeholder, options, selectedKeys, onSelectionChange }) {
  return (
    <div className="space-y-4">
      <label className="text-lg font-bold text-[#374758]">
        {label} <span className="text-red-500">*</span>
      </label>
      <Select
        placeholder={placeholder}
        variant="bordered"
        selectedKeys={selectedKeys}
        onSelectionChange={onSelectionChange}
        classNames={{ trigger: "h-16 rounded-2xl border-gray-200 px-6", value: "text-lg font-medium" }}
      >
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
        ))}
      </Select>
    </div>
  );
}

function SectionField({ label, placeholder, limit, value, onChange }) {
  return (
    <div className="space-y-4">
      <label className="text-lg font-bold text-[#374758]">
        {label} <span className="text-red-500">*</span>
      </label>
      <Textarea
        placeholder={placeholder}
        variant="bordered"
        minRows={4}
        maxLength={limit}
        value={value}
        onChange={onChange}
        classNames={{ inputWrapper: "rounded-2xl border-gray-200 p-6", input: "text-lg font-medium" }}
      />
      <p className="text-sm text-gray-400 text-right">Please limit your response to a maximum of {limit} characters.</p>
    </div>
  );
}
