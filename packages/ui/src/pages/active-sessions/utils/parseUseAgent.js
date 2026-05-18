import { UAParser } from "ua-parser-js";

export function parseUserAgent(uaString) {
  const parser = new UAParser(uaString);
  const result = parser.getResult();

  let data = {
    deviceType: result.device.type || "desktop",
    deviceModel: result.device.model || null,
    deviceVendor: result.device.vendor || null,
    browser: result.browser.name || "Unknown",
    browserVersion: result.browser.version || "",
    os: result.os.name || "Unknown",
    osVersion: result.os.version || "",
  };

  const customAppRegex = /^([a-zA-Z0-9\s]+)\/([\d\.]+)\s+\(([^;]+);\s+(.+)\)$/;
  const match = uaString.match(customAppRegex);

  if (match) {
    const [_, appName, appVersion, osString, modelString] = match;

    data.browser = appName;
    data.browserVersion = appVersion;

    const osParts = osString.split(" ");
    data.os = osParts[0];
    data.osVersion = osParts.slice(1).join(" ");

    data.deviceModel = modelString;
    data.deviceType = "mobile";

    if (modelString.includes("Infinix")) data.deviceVendor = "Infinix";
    if (modelString.includes("iPhone")) data.deviceVendor = "Apple";
    if (modelString.includes("Samsung")) data.deviceVendor = "Samsung";
  }

  return {
    deviceType: data.deviceType,
    deviceModel: data.deviceModel,
    deviceVendor: data.deviceVendor,
    browser: `${data.browser} ${data.browserVersion}`.trim(),
    os: `${data.os} ${data.osVersion}`.trim(),
  };
}
