import { useTranslation } from "react-i18next";
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";
import InfoSection from "@/components/InfoSection";
import SubHeading from "../components/SubHeading";
import { motion } from "framer-motion";
import { useState } from "react";
import { useRef, useEffect } from "react";

// assets
import ContactUsHero from "../assets/ContactUs.webp";
import carServiceForm from "../assets/carServiceForm.webp";
import GroundTransportation1 from "../assets/GroundTransportation/GroundTransportation1.webp";
import { SlCloudUpload } from "react-icons/sl";

// icons
import { FiCheckCircle, FiCheck } from "react-icons/fi";
import { BsFillTelephoneXFill } from "react-icons/bs";
import { MdEmail } from "react-icons/md";
import { IoLocation } from "react-icons/io5";
import { FaClock } from "react-icons/fa6";
import { IoIosArrowRoundForward } from "react-icons/io";
import { LuSend } from "react-icons/lu";
import { appendFormData } from "@ui/utils";
import { toast } from "@ui/components";
import { API_URL } from "@config";
import SuccessSvg from "@ui/assets/svg/success.svg";
import { Link, useNavigate } from "react-router";

const normalizePhone = (value = "") => value.replace(/[^\d]/g, "");

export default function CarServicePartner() {
  const { t } = useTranslation();
  const baseKey = "carServicePartnerForm";
  const formRef = useRef(null);
  const points = [
    { icon: FiCheckCircle, textKey: `${baseKey}.Info.point1`, descriptionKey: `${baseKey}.Info.pointdesc1` },
    { icon: FiCheckCircle, textKey: `${baseKey}.Info.point2`, descriptionKey: `${baseKey}.Info.pointdesc2` },
    { icon: FiCheckCircle, textKey: `${baseKey}.Info.point3`, descriptionKey: `${baseKey}.Info.pointdesc3` },
    { icon: FiCheckCircle, textKey: `${baseKey}.Info.point4`, descriptionKey: `${baseKey}.Info.pointdesc4` },
  ];

  const [step, setStep] = useState(1);
  const params = new URLSearchParams(window.location.search);
  const editToken = params.get("token");

  const [editingApplication, setEditingApplication] = useState(null);

  // Step 1
  const [formStep1, setFormStep1] = useState({
    companyName: "",
    email: "",
    phone: "",
    ein: "",
    address: "",
    country: "",
    website: "",
    description: "",
    logo: null,
  });

  // Step 2
  const [formStep2, setFormStep2] = useState({
    fullName: "",
    email: "",
    contactPhone: "",
  });

  // Step 3 service details
  const [formStep3, setFormStep3] = useState({
    serviceType: "",
    areasCovered: "",
    fleetDescription: "",
    numberOfDrivers: "",
  });

  // Step 4 additional info
  const [formStep4, setFormStep4] = useState({
    preferredCommunication: "",
    notes: "",
    yearsInOperation: "",
  });

  const [errors, setErrors] = useState({});

  const steps = [
    { id: 1, label: t("partner.step1") },
    { id: 2, label: t("partner.step2") },
    { id: 3, label: t("partner.step3") },
    { id: 4, label: t("partner.step4") },
  ];

  // Input handlers
  const handleChange = (stepNumber, e) => {
    const { name, value, files } = e.target;

    const fieldValue = files ? files[0] : value;

    if (stepNumber === 1) {
      setFormStep1(prev => ({ ...prev, [name]: fieldValue }));
    }

    if (stepNumber === 2) {
      setFormStep2(prev => ({ ...prev, [name]: fieldValue }));
    }

    if (stepNumber === 3) {
      setFormStep3(prev => ({ ...prev, [name]: fieldValue }));
    }

    if (stepNumber === 4) {
      setFormStep4(prev => ({ ...prev, [name]: fieldValue }));
    }

    setErrors(prev => ({ ...prev, [name]: "" }));
  };

  const validateStep = () => {
    const newErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    // const phoneRegex = /^[0-9]{7,15}$/;
    const numberRegex = /^[0-9]+$/;

    if (step === 1) {
      if (!formStep1.companyName.trim()) newErrors.companyName = t("partner.form.errors.companyName");
      if (!formStep1.email.trim()) newErrors.email = t("partner.form.errors.emailRequired");
      else if (!emailRegex.test(formStep1.email)) newErrors.email = t("partner.form.errors.emailInvalid");
      const normalizedCompanyPhone = normalizePhone(formStep1.phone);

      if (!normalizedCompanyPhone) newErrors.phone = t("partner.form.errors.phoneRequired");
      else if (normalizedCompanyPhone.length < 7 || normalizedCompanyPhone.length > 15) newErrors.phone = t("partner.form.errors.phoneInvalid");

      if (!String(formStep1.ein)?.trim()) newErrors.ein = t("partner.form.errors.ein");
      if (!formStep1.address.trim()) newErrors.address = t("partner.form.errors.address");
      if (!formStep1.country.trim()) newErrors.country = t("partner.form.errors.country");
      if (!formStep1.website.trim()) newErrors.website = t("partner.form.errors.website");
      if (!formStep1.description.trim()) newErrors.description = t("partner.form.errors.description");
      if (!formStep1.logo && !editingApplication?.company?.logoUrl) {
        newErrors.logo = t("partner.form.errors.logo");
      }
    }

    if (step === 2) {
      if (!formStep2.fullName.trim()) newErrors.fullName = t("partner.form.errors.fullName");
      if (!formStep2.email.trim()) newErrors.email = t("partner.form.errors.emailRequired");
      else if (!emailRegex.test(formStep2.email)) newErrors.email = t("partner.form.errors.emailInvalid");
      const normalizedOwnerPhone = normalizePhone(formStep2.contactPhone);

      if (!normalizedOwnerPhone) newErrors.contactPhone = t("partner.form.errors.phoneRequired");
      else if (normalizedOwnerPhone.length < 7 || normalizedOwnerPhone.length > 15) newErrors.contactPhone = t("partner.form.errors.phoneInvalid");
    }

    if (step === 3) {
      if (!formStep3.serviceType.trim()) newErrors.serviceType = t("partner.form.errors.serviceType");
      if (!formStep3.areasCovered.trim()) newErrors.areasCovered = t("partner.form.errors.areasCovered");
      if (!formStep3.fleetDescription.trim()) newErrors.fleetDescription = t("partner.form.errors.fleetDescription");
      if (!String(formStep3.numberOfDrivers)?.trim()) newErrors.numberOfDrivers = t("partner.form.errors.numberOfDriversRequired");
      else if (!numberRegex.test(formStep3.numberOfDrivers)) newErrors.numberOfDrivers = t("partner.form.errors.numberOfDriversInvalid");
    }

    if (step === 4) {
      if (!formStep4.preferredCommunication.trim()) newErrors.preferredCommunication = t("partner.form.errors.preferredCommunication");
      if (!String(formStep4.yearsInOperation)?.trim()) newErrors.yearsInOperation = t("partner.form.errors.yearsInOperationRequired");
      else if (!numberRegex.test(formStep4.yearsInOperation)) newErrors.yearsInOperation = t("partner.form.errors.yearsInOperationInvalid");
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  function buildPayload(logoUrl, editToken, editLogo) {
    return {
      company: {
        name: formStep1.companyName,
        email: formStep1.email,
        phone: normalizePhone(formStep1.phone),
        ein: formStep1.ein,
        address: formStep1.address,
        country: formStep1.country,
        website: formStep1.website,
        description: formStep1.description,
        ...(editLogo && { logoUrl: editLogo }),
      },
      owner: {
        fullName: formStep2.fullName,
        email: formStep2.email,
        phone: normalizePhone(formStep2.contactPhone),
      },
      service: {
        serviceType: formStep3.serviceType,
        areasCovered: formStep3.areasCovered,
        fleetDescription: formStep3.fleetDescription,
        numberOfDrivers: Number(formStep3.numberOfDrivers),
      },
      additional: {
        preferredCommunication: formStep4.preferredCommunication,
        yearsInOperation: Number(formStep4.yearsInOperation),
        notes: formStep4.notes,
      },
      token: editToken,
      ...(logoUrl && { logo: logoUrl }),
    };
  }
  const [loading, loadingSet] = useState(false);
  const [success, successSet] = useState(false);

  const nextStep = async () => {
    if (!validateStep()) return;

    // Normal step navigation
    if (step < 4) {
      setStep(prev => prev + 1);
      return;
    }

    // ===== STEP 4: SUBMIT =====
    try {
      // Safety check for modification flow
      if (editToken && !editingApplication) {
        throw new Error("Editing application not loaded");
      }

      const logoToSubmit = formStep1.logo || null;
      const payload = buildPayload(logoToSubmit, editToken, editingApplication?.company?.logoUrl);
      const formData = appendFormData(payload);

      const endpoint = editToken ? `${API_URL.BASE}/partner-applications/${editingApplication._id}/resubmit` : `${API_URL.BASE}/partner-applications`;

      loadingSet(true);
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Application submission failed");

      toast.success(editToken ? "Your application has been updated successfully!" : "Your application has been submitted successfully!");

      // Reset form
      successSet(true);
      setEditingApplication(null);

      setFormStep1({
        companyName: "",
        email: "",
        phone: "",
        ein: "",
        address: "",
        country: "",
        website: "",
        description: "",
        logo: null,
      });

      setFormStep2({ fullName: "", email: "", contactPhone: "" });
      setFormStep3({
        serviceType: "",
        areasCovered: "",
        fleetDescription: "",
        numberOfDrivers: "",
      });
      setFormStep4({
        preferredCommunication: "",
        notes: "",
        yearsInOperation: "",
      });

      setErrors({});
    } catch (err) {
      console.error(err);
      toast.error("Failed to submit application, Try again");
    } finally {
      loadingSet(false);
    }
  };

  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

  //to scroll up on next step
  useEffect(() => {
    if (step > 1 && formRef.current) {
      const offset = 100;
      const top = formRef.current.getBoundingClientRect().top + window.pageYOffset - offset;
      window.scrollTo({ top, behavior: "smooth" });
    }
  }, [step]);

  const navigate = useNavigate();

  useEffect(() => {
    if (!editToken) return;

    async function fetchApplication() {
      try {
        const res = await fetch(`${API_URL.BASE}/partner-applications/edit?token=${editToken}`);

        if (!res.ok) throw new Error("Invalid or expired edit link");

        const { data } = await res.json();

        setEditingApplication(data);

        // Prefill Step 1
        setFormStep1({
          companyName: data.company.name,
          email: data.company.email,
          phone: data.company.phone,
          ein: data.company.ein,
          address: data.company.address,
          country: data.company.country,
          website: data.company.website,
          description: data.company.description,
          logo: null, // user must re-upload if needed
        });

        // Step 2
        setFormStep2({
          fullName: data.owner.fullName,
          email: data.owner.email,
          contactPhone: data.owner.phone,
        });

        // Step 3
        setFormStep3({
          serviceType: data.service.serviceType,
          areasCovered: data.service.areasCovered,
          fleetDescription: data.service.fleetDescription,
          numberOfDrivers: data.service.numberOfDrivers,
        });

        // Step 4
        setFormStep4({
          preferredCommunication: data.additional.preferredCommunication,
          yearsInOperation: String(data.additional.yearsInOperation ?? ""),
          notes: data.additional.notes,
        });
      } catch (err) {
        toast.error("Invalid or expired link");
        navigate("/CarServicePartner");
      }
    }

    fetchApplication();
  }, [editToken]);

  return (
    <>
      <PageMeta title={t(`${baseKey}.pageTitle`)} description={t(`${baseKey}.pageDescription`)} />
      <main>
        <Hero2 titleKey={`${baseKey}.hero.title`} bgImage={ContactUsHero} />
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12   text-black-body">
          <div className="max-w-3xl">
            <SubHeading className="text-2xl md:text-3xl font-bold text-black-main mb-2">{t(`${baseKey}.title`)}</SubHeading>
            <p className="text-paragraph max-w-2xl">{t(`${baseKey}.subtitle`)}</p>
          </div>
        </div>

        <InfoSection
          titleKey={`${baseKey}.Info.title`}
          subtitleKey={`${baseKey}.Info.subtitle`}
          descriptionKey={`${baseKey}.Info.description`}
          bgColor="white"
          imageMain={GroundTransportation1}
          imageSmall={carServiceForm}
          points={points}
          reverse={true}
        />

        {/* Form */}
        <section id="partnerForm" className="max-w-7xl mx-auto px-6 lg:px-12 py-14  ">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* ================= LEFT — STEPPER ================= */}
            <div>
              <div className="bg-[#7090B01F] border border-gray-200 rounded-2xl p-8 shadow-sm mb-8">
                <div className="space-y-6">
                  {steps.map(s => (
                    <div key={s.id} className="relative flex items-center gap-4">
                      {/* Line */}
                      {s.id !== steps.length && (
                        <div
                          className={`absolute left-3.5 top-8 w-0.5 h-full border-l-2 border-dotted
                            ${step > s.id ? "border-green-500" : step === s.id ? "border-primary" : "border-gray-300"}`}
                        ></div>
                      )}
                      {/* Circle */}
                      <div
                        className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-semibold
                            ${
                              step === s.id
                                ? " text-white bg-primary"
                                : step > s.id
                                ? "bg-green-500 border-green-500 text-white"
                                : "bg-[#C5C8C9] text-black-heading"
                            }`}
                      >
                        {step > s.id ? <FiCheck /> : s.id}
                      </div>

                      <p className={`text-sm font-medium ${step > s.id ? "text-green-500" : step === s.id ? "text-primary" : "text-paragraph"}`}>{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white border border-gray-200 rounded-2xl p-8 shadow-sm">
                <h2 className="text-xl font-bold text-black-main mb-6">{t("partner.help.heading")}</h2>
                <div className="space-y-7">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i}>
                      <p className="font-semibold text-black-heading mb-1">{t(`partner.help.item${i}.title`)}</p>
                      <p className="text-sm text-paragraph leading-relaxed">{t(`partner.help.item${i}.desc`)}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ================= RIGHT —  FORM ================= */}
            {success ? (
              <div className="flex flex-col gap-4 items-center justify-center mb-10 text-center flex-1">
                <img src={SuccessSvg} className="size-32" />

                <div className="text-4xl font-bold text-gray-700">Submission Success</div>
                <div className="text-gray-600">Your application has been submitted successfully, We will review and get back to you via email</div>

                <Link
                  to={"/CarServicePartner"}
                  onClick={() => {
                    setStep(1);
                    successSet(false);
                  }}
                  className={`btn-secondary-dark font-medium flex items-center justify-center rounded-full px-6 py-3`}
                >
                  Back to Form
                </Link>
              </div>
            ) : (
              <form ref={formRef} className="p-8 space-y-6">
                {/* STEP 1 — Company Info */}
                {step === 1 && (
                  <>
                    {[
                      { labelKey: "partner.form.companyName", name: "companyName", type: "text", placeholderKey: "partner.form.placeholders.companyName" },
                      { labelKey: "partner.form.email", name: "email", type: "email", placeholderKey: "partner.form.placeholders.email" },
                      { labelKey: "partner.form.phone", name: "phone", type: "text", placeholderKey: "partner.form.placeholders.phone" },
                      { labelKey: "partner.form.ein", name: "ein", type: "text", placeholderKey: "partner.form.placeholders.ein" },
                      { labelKey: "partner.form.address", name: "address", type: "text", placeholderKey: "partner.form.placeholders.address" },
                      { labelKey: "partner.form.country", name: "country", type: "text", placeholderKey: "partner.form.placeholders.country" },
                    ].map(field => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-black-heading mb-1">{t(field.labelKey)}</label>
                        <input
                          type={field.type}
                          name={field.name}
                          value={formStep1[field.name]}
                          onChange={e => handleChange(1, e)}
                          className={`w-full px-4 py-3 rounded-lg border ${
                            errors[field.name] ? "border-red-500" : "border-gray-300"
                          } text-sm placeholder:text-gray-400`}
                          placeholder={t(field.placeholderKey)}
                        />
                        {errors[field.name] && <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>}
                      </div>
                    ))}

                    {/* Logo Upload */}
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.logo")}</label>

                      {/* Wrapper */}
                      <div
                        className={`w-full flex items-center justify-between border rounded-lg p-3 cursor-pointer
                        ${errors.logo ? "border-red-500" : "border-gray-300"} bg-white`}
                        onClick={() => document.getElementById("logoInput").click()}
                      >
                        <span className={`${formStep1.logo ? "text-black-heading" : "text-gray-400"}`}>
                          {formStep1.logo ? formStep1.logo.name : "Please upload your complete logo, maximum size 5 MB"}
                        </span>
                        <SlCloudUpload className="w-5 h-5 text-paragraph" />
                      </div>

                      <input id="logoInput" type="file" name="logo" accept="image/*" onChange={e => handleChange(1, e)} className="hidden" />

                      {errors.logo && <p className="text-red-500 text-xs mt-1">{errors.logo}</p>}
                    </div>

                    {/* Website */}
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.website")}</label>
                      <input
                        type="text"
                        name="website"
                        value={formStep1.website}
                        onChange={e => handleChange(1, e)}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.website ? "border-red-500" : "border-gray-300"} text-sm`}
                        placeholder={t("partner.form.placeholders.website")}
                      />
                      {errors.website && <p className="text-red-500 text-xs mt-1">{errors.website}</p>}
                    </div>

                    {/* Company Description */}
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.description")}</label>
                      <textarea
                        rows={4}
                        name="description"
                        value={formStep1.description}
                        onChange={e => handleChange(1, e)}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.description ? "border-red-500" : "border-gray-300"} text-sm`}
                        placeholder={t("partner.form.placeholders.description")}
                      />
                      {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                    </div>
                  </>
                )}

                {/* STEP 2 — Owner Info */}
                {step === 2 && (
                  <>
                    {[
                      { labelKey: "partner.form.fullName", name: "fullName", type: "text", placeholderKey: "partner.form.placeholders.fullName" },
                      { labelKey: "partner.form.email", name: "email", type: "email", placeholderKey: "partner.form.placeholders.email" },
                      { labelKey: "partner.form.contactPhone", name: "contactPhone", type: "text", placeholderKey: "partner.form.placeholders.contactPhone" },
                    ].map(field => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-black-heading mb-1">{t(field.labelKey)}</label>
                        <input
                          type={field.type}
                          name={field.name}
                          value={formStep2[field.name]}
                          onChange={e => handleChange(2, e)}
                          className={`w-full px-4 py-3 rounded-lg border ${
                            errors[field.name] ? "border-red-500" : "border-gray-300"
                          } text-sm placeholder:text-gray-400`}
                          placeholder={t(field.placeholderKey)}
                        />
                        {errors[field.name] && <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>}
                      </div>
                    ))}
                  </>
                )}

                {/* STEP 3 — Service Details */}
                {step === 3 && (
                  <>
                    {[
                      { labelKey: "partner.form.serviceType", name: "serviceType", placeholderKey: "partner.form.placeholders.serviceType" },
                      { labelKey: "partner.form.areasCovered", name: "areasCovered", placeholderKey: "partner.form.placeholders.areasCovered" },
                      { labelKey: "partner.form.fleetDescription", name: "fleetDescription", placeholderKey: "partner.form.placeholders.fleetDescription" },
                      {
                        labelKey: "partner.form.numberOfDrivers",
                        name: "numberOfDrivers",
                        type: "number",
                        placeholderKey: "partner.form.placeholders.numberOfDrivers",
                      },
                    ].map(field => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-black-heading mb-1">{t(field.labelKey)}</label>
                        <input
                          type={field.type || "text"}
                          name={field.name}
                          value={formStep3[field.name]}
                          onChange={e => handleChange(3, e)}
                          className={`w-full px-4 py-3 rounded-lg border ${errors[field.name] ? "border-red-500" : "border-gray-300"} text-sm`}
                          placeholder={t(field.placeholderKey)}
                        />
                        {errors[field.name] && <p className="text-red-500 text-xs mt-1">{errors[field.name]}</p>}
                      </div>
                    ))}
                  </>
                )}

                {/* STEP 4 — Additional Information */}
                {step === 4 && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.preferredCommunication")}</label>
                      <input
                        type="text"
                        name="preferredCommunication"
                        value={formStep4.preferredCommunication}
                        onChange={e => handleChange(4, e)}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.preferredCommunication ? "border-red-500" : "border-gray-300"} text-sm`}
                        placeholder={t("partner.form.placeholders.preferredCommunication")}
                      />
                      {errors.preferredCommunication && <p className="text-red-500 text-xs mt-1">{errors.preferredCommunication}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.yearsInOperation")}</label>
                      <input
                        type="number"
                        name="yearsInOperation"
                        value={formStep4.yearsInOperation}
                        onChange={e => handleChange(4, e)}
                        className={`w-full px-4 py-3 rounded-lg border ${errors.yearsInOperation ? "border-red-500" : "border-gray-300"} text-sm`}
                        placeholder={t("partner.form.placeholders.yearsInOperation")}
                      />
                      {errors.yearsInOperation && <p className="text-red-500 text-xs mt-1">{errors.yearsInOperation}</p>}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-black-heading mb-1">{t("partner.form.notes")}</label>
                      <textarea
                        rows={4}
                        name="notes"
                        value={formStep4.notes}
                        onChange={e => handleChange(4, e)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 text-sm"
                        placeholder={t("partner.form.placeholders.notes")}
                      />
                    </div>
                  </>
                )}

                {/* FORM BUTTONS */}
                <div className="flex items-center justify-between pt-4">
                  {step > 1 ? (
                    <button type="button" onClick={prevStep} className="px-6 py-3 rounded-full border border-gray-300 text-sm">
                      {t("partner.form.back")}
                    </button>
                  ) : (
                    <div />
                  )}

                  <button type="button" onClick={nextStep} className="bg-[#0E2E40] text-white px-7 py-3 rounded-full text-sm font-medium flex items-center">
                    {step === 4 ? (loading ? "Submitting application ..." : t("partner.form.submit")) : t("partner.form.continue")}
                    <span className="ml-2 flex items-center gap-1">{step === 4 ? <LuSend size={20} /> : <IoIosArrowRoundForward size={20} />}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </section>

        {/* Bottom Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12">
          {[
            {
              icon: BsFillTelephoneXFill,
              title: "phone.title",
              subtitle: "+1-800-705-5518",
              isSubtitleTranslated: false,
              desc: "phone.desc",
              link: "tel:+18007055518",
            },
            {
              icon: MdEmail,
              title: "email.title",
              subtitle: "info@worldwidegreeter.com",
              isSubtitleTranslated: false,
              desc: "email.desc",
              link: "mailto:info@worldwidegreeter.com",
            },
            {
              icon: IoLocation,
              title: "headquarters.title",
              subtitle: "7887 E Belleview Ave, Suite 1100, Denver CO 80111",
              isSubtitleTranslated: false,
              desc: "headquarters.desc",
              link: "https://www.google.com/maps/@39.6248685,-104.896925,3a,75y,135.89h,90t/data=!3m7!1e1!3m5!1sR__YGSFK3Lr3-3LFR3cmjQ!2e0!6shttps:%2F%2Fstreetviewpixels-pa.googleapis.com%2Fv1%2Fthumbnail%3Fcb_client%3Dmaps_sv.tactile%26w%3D900%26h%3D600%26pitch%3D0%26panoid%3DR__YGSFK3Lr3-3LFR3cmjQ%26yaw%3D135.89!7i16384!8i8192",
            },
            {
              icon: FaClock,
              title: "businessHours.title",
              subtitle: "businessHours.subtitle",
              isSubtitleTranslated: true,
              desc: "businessHours.desc",
              link: "",
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            const subtitle = card.isSubtitleTranslated ? t(`contactSupport.cards.${card.subtitle}`) : card.subtitle;
            const content = (
              <>
                <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <p className="text-lg font-bold text-black-heading">{t(`contactSupport.cards.${card.title}`)}</p>
                <p className="text-sm font-medium text-black-main mt-1">{subtitle}</p>
                <p className="text-xs text-paragraph mt-2">{t(`contactSupport.cards.${card.desc}`)}</p>
              </>
            );

            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.2 }}
                viewport={{ once: true }}
                className="border border-gray-200 rounded-2xl p-6 text-center shadow-sm bg-white hover:shadow-md transition"
              >
                {card.link ? (
                  <a href={card.link} target="_blank" rel="noopener noreferrer">
                    {content}
                  </a>
                ) : (
                  content
                )}
              </motion.div>
            );
          })}
        </div>
      </main>
    </>
  );
}
