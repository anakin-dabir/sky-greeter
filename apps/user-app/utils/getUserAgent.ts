import * as Device from "expo-device";
import * as Application from "expo-application";

export const getCustomUserAgent = (): string => {
  const appName = Application.applicationName || "Worldwide Greeter";
  const appVersion = Application.nativeApplicationVersion || "1.0.0";
  const buildVersion = Application.nativeBuildVersion || "1";

  const os = `${Device.osName} ${Device.osVersion}`;

  const model = Device.modelName || "Unknown Device";

  return `${appName}/${appVersion}.${buildVersion} (${os}; ${model})`;
};
