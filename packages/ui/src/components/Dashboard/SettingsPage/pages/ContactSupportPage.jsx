import { MainHeadingAndCTA, RootContainer, Container, Input, Select, ThemeButton } from "../../../../components";
import { useState } from "react";

export function ContactSupportPage() {
  const [formData, setFormData] = useState({
    email: "",
    category: "",
    subject: "",
    specialRequest: "",
  });

  const categories = [
    { label: "Booking Issues", value: "booking" },
    { label: "Payment Problems", value: "payment" },
    { label: "Account Access", value: "account" },
    { label: "Other", value: "other" },
  ];

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = e => {
    e.preventDefault();
    console.log("Form submitted:", formData);
  };
  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Contact Support" description="Need help? Reach out to our support team for assistance" backButton backButtonHref={-1} />

      <Container heading="Contact Support" description="We’re here to help! Send us a message and we’ll respond as soon as possible.">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Email Address" placeholder="your@email.com" value={formData.email} onChange={e => handleChange("email", e.target.value)} />
            <Select
              label="Category"
              placeholder="Select a category"
              selectItems={categories}
              labelKey="label"
              valueKey="value"
              value={formData.category}
              onChange={value => handleChange("category", value)}
            />
          </div>

          <Input label="Subject" placeholder="Heading of your issue" value={formData.subject} onChange={e => handleChange("subject", e.target.value)} />

          <Input
            textArea
            label="Special Request"
            placeholder="Please provide as much details as possible about your issue"
            value={formData.specialRequest}
            onChange={e => handleChange("specialRequest", e.target.value)}
          />

          <div className="flex justify-end mt-4">
            <ThemeButton type="submit" className="w-auto px-6">
              Send Message
            </ThemeButton>
          </div>
        </form>

        <div className="bg-[#E2E8F0] mt-8 rounded-xl p-4 text-left">
          <h3 className="font-semibold text-lg text-black-main mb-2">Expected Response Times</h3>
          <ul className="text-sm text-black-heading space-y-1">
            <li>• Urgent: Within 2 hours</li>
            <li>• High: Within 6 hours</li>
            <li>• Medium: Within 24 hours</li>
            <li>• Low: Within 48 hours</li>
          </ul>
        </div>
      </Container>
    </RootContainer>
  );
}
