export function getEmailProviderLink(email) {
  const domain = email?.split("@")[1]?.toLowerCase();

  if (domain === "gmail.com") {
    return {
      label: "Open Gmail",
      url: "https://mail.google.com",
    };
  }

  if (["outlook.com", "hotmail.com", "live.com"].includes(domain)) {
    return {
      label: "Open Outlook",
      url: "https://outlook.live.com",
    };
  }

  if (domain === "yahoo.com") {
    return {
      label: "Open Yahoo Mail",
      url: "https://mail.yahoo.com",
    };
  }

  // For all corporate / unknown domains
  return {
    label: "Open Email App",
    url: "mailto:",
  };
}
