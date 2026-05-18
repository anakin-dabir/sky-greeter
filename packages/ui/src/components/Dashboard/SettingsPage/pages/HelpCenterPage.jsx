import { MainHeadingAndCTA, RootContainer, Container, ThemeButton } from "../../../../components";
import { useState, useRef } from "react";
import { ChevronDown, Phone, Mail, MessageCircle } from "lucide-react";

// Support cards
const supportCards = [
  {
    icon: Phone,
    title: "Phone Support",
    subtitle: "+1-800-705-5518",
    desc: "Available 24/7",
    link: "tel:+18007055518",
  },
  {
    icon: Mail,
    title: "Email Support",
    subtitle: "info@worldwidegreeter.com",
    desc: "Response within 24 hours.",
    link: "mailto:info@worldwidegreeter.com",
  },
  {
    icon: MessageCircle,
    title: "Live Chat",
    subtitle: "Chat with an agent",
    desc: "Connect with a support specialist.",
    link: "#",
  },
];

// FAQs
const faqs = [
  {
    q: "What is WorldwideGreeter’s airport chauffeur service?",
    a: "WorldwideGreeter’s airport chauffeur service provides premium pick-up and drop-off experiences with professional drivers. We ensure comfort, punctuality, and assistance from terminal to vehicle, making your airport journey smooth and stress-free.",
  },
  {
    q: "How do I book a chauffeur service?",
    a: "You can book directly through the WorldwideGreeter website or mobile app. Simply choose your pick-up and drop-off locations, select the vehicle type, and confirm your booking. You’ll receive instant confirmation and driver details before your trip.",
  },
  {
    q: "Can I make changes to my booking?",
    a: "Yes, you can modify your reservation by logging into your account and selecting ‘My Bookings’. Changes such as time, location, or vehicle type can be made up to 12 hours before your scheduled ride, subject to availability.",
  },
  {
    q: "What if my flight is delayed?",
    a: "Our system tracks live flight updates. Your chauffeur will automatically adjust the pick-up time according to your flight’s actual arrival. There are no extra charges for reasonable delays within the waiting limit.",
  },
  {
    q: "Are your chauffeurs trained and licensed?",
    a: "Absolutely. All WorldwideGreeter chauffeurs are professionally trained, background-checked, and licensed by local transport authorities. They maintain high standards of safety, confidentiality, and courtesy.",
  },
  {
    q: "Do you offer child seats or special assistance?",
    a: "Yes. You can request child seats, wheelchair assistance, or other accessibility features during booking. Our team ensures your ride is comfortable and tailored to your specific needs.",
  },
  {
    q: "How can I contact support if I face an issue?",
    a: "You can reach our support team 24/7 via phone, email, or live chat through the Help Center. We’re always ready to assist with booking issues, payments, or any service concerns.",
  },
];

export function HelpCenterPage() {
  const [openIndex, setOpenIndex] = useState(null);
  const contentRefs = useRef([]);

  const toggleFAQ = index => {
    setOpenIndex(openIndex === index ? null : index);
  };
  return (
    <RootContainer>
      <MainHeadingAndCTA heading="Help Center" description="Find answers to frequently asked questions and common issues" backButton backButtonHref={-1} />

      <Container className="bg-white text-center">
        {/* Description */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-black-main">Help Center</h2>
          <p className="text-black-main text-sm  mb-2">Find answers to common questions or get in touch with our support team</p>
        </div>

        {/* Support Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-10">
          {supportCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <div key={idx} className="border border-gray-200 rounded-2xl p-6 text-center shadow-sm bg-white hover:shadow-md transition">
                <div className="mx-auto mb-4 w-12 h-12 rounded-full bg-primary-light flex items-center justify-center">
                  <Icon className="w-6 h-6 text-primary" />
                </div>
                <p className="text-lg font-bold text-black-main">{card.title}</p>
                <p className="text-sm font-semibold text-black-heading mt-1">{card.subtitle}</p>
                <p className="text-xs text-paragraph mt-2">{card.desc}</p>
              </div>
            );
          })}
        </div>

        {/* FAQ Section */}
        <div className="max-w-4xl mx-auto text-left space-y-4">
          {faqs.map((item, index) => (
            <div key={index} className="border-b border-gray-200">
              {/* Question */}
              <button onClick={() => toggleFAQ(index)} className="w-full flex justify-between items-center p-4 text-left">
                <span className="text-black-main text-lg font-semibold">{item.q}</span>
                <ChevronDown className={`w-5 h-5 transform transition-transform duration-300 ${openIndex === index ? "rotate-180" : "rotate-0"}`} />
              </button>

              {/* Answer */}
              <div
                ref={el => (contentRefs.current[index] = el)}
                style={{
                  maxHeight: openIndex === index ? contentRefs.current[index]?.scrollHeight + "px" : "0px",
                }}
                className="overflow-hidden transition-max-height duration-500 ease-in-out px-4"
              >
                <div className="text-paragraph py-2">{item.a}</div>
              </div>
            </div>
          ))}
        </div>
        {/* Can't find section */}
        <div className="text-center mt-6">
          <p className="text-paragraph mb-3 text-sm md:text-base">Can't find what you're looking for?</p>
          <ThemeButton size="sm" variant="secondary" className="px-6 py-5 text-sm font-medium w-auto" onClick={() => (window.location.href = "/contact")}>
            Contact Support
          </ThemeButton>
        </div>
      </Container>
    </RootContainer>
  );
}
