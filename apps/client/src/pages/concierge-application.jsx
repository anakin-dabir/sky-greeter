import { useState } from "react";
import { useNavigate } from "react-router";

// Reuse components
import PageMeta from "../components/PageMeta";
import Hero2 from "../components/Hero2";

// Reuse same image from Contact page
import ContactUsHero from "../assets/ContactUs.webp";

export default function ConciergeApplication() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phoneNo: "",
        ssn: "",
        city: "",
        experience: "",
        notes: "",
    });

    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        try {
            const res = await fetch("/api/v1/concierge-applications/apply", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            if (!res.ok) throw new Error("Request failed");
            setSubmitted(true);
            setLoading(false);

            setTimeout(() => navigate("/"), 2500);
        } catch (err) {
            setErrorMsg("Something went wrong. Please try again.");
            setLoading(false);
        }
    };

    return (
        <>
            {/* SEO Meta */}
            <PageMeta
                title="Register as a Concierge"
                description="Join Worldwide Greeter’s growing network of concierge partners"
            />

            <main>
                {/* HERO SECTION — same component as Contact Page */}
                <Hero2
                    titleKey="conciergeApplication.hero.title"
                    bgImage={ContactUsHero}
                />


                {/* FORM SECTION */}
                <div className="min-h-screen bg-gray-50 py-16 px-4  ">
                    <div className="max-w-2xl mx-auto bg-white p-10 rounded-xl shadow-sm">

                        {/* Subtitle */}
                        <p className="text-gray-600 mb-8 text-center">
                            Join Worldwide Greeter’s growing network of airport concierge partners.
                        </p>

                        {/* Success State */}
                        {submitted ? (
                            <div className="p-6 bg-green-50 border border-green-300 rounded-lg text-green-800 text-center">
                                <h2 className="text-xl font-semibold mb-2">Application Submitted!</h2>
                                <p>Our team will review your application and contact you soon.</p>
                            </div>
                        ) : (
                            <form className="space-y-6" onSubmit={handleSubmit}>

                                {/* Name Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block mb-1 font-medium text-gray-700">
                                            First Name
                                        </label>
                                        <input
                                            name="firstName"
                                            value={form.firstName}
                                            onChange={handleChange}
                                            required
                                            className="w-full border rounded-lg px-4 py-2"
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-medium text-gray-700">
                                            Last Name
                                        </label>
                                        <input
                                            name="lastName"
                                            value={form.lastName}
                                            onChange={handleChange}
                                            required
                                            className="w-full border rounded-lg px-4 py-2"
                                        />
                                    </div>
                                </div>

                                {/* Email */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* Phone */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">
                                        Phone Number
                                    </label>
                                    <input
                                        name="phoneNo"
                                        value={form.phoneNo}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* SSN */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">
                                        SSN
                                    </label>
                                    <input
                                        name="ssn"
                                        value={form.ssn}
                                        onChange={(e) => {
                                            const cleaned = e.target.value.replace(/[^0-9-]/g, ""); // only digits + dash
                                            if (cleaned.replace(/-/g, "").length <= 9) {
                                                setForm({ ...form, ssn: cleaned });
                                            }
                                        }}
                                        required
                                        placeholder="123-45-6789"
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* City */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">
                                        City
                                    </label>
                                    <input
                                        name="city"
                                        value={form.city}
                                        onChange={handleChange}
                                        required
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* Experience */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">
                                        Experience (Optional)
                                    </label>
                                    <textarea
                                        name="experience"
                                        rows="3"
                                        value={form.experience}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* Notes */}
                                <div>
                                    <label className="block mb-1 font-medium text-gray-700">
                                        Additional Notes (Optional)
                                    </label>
                                    <textarea
                                        name="notes"
                                        rows="3"
                                        value={form.notes}
                                        onChange={handleChange}
                                        className="w-full border rounded-lg px-4 py-2"
                                    />
                                </div>

                                {/* Error Message */}
                                {errorMsg && <p className="text-red-600 text-sm">{errorMsg}</p>}

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-lg font-medium transition active:scale-[.98]"
                                >
                                    {loading ? "Submitting..." : "Submit Application"}
                                </button>

                            </form>
                        )}
                    </div>
                </div>
            </main>
        </>
    );
}
