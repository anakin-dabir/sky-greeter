import { type ConfigPlugin, IOSConfig, withInfoPlist, withXcodeProject } from "expo/config-plugins";
import { XcodeProject } from "expo/config-plugins";

const withCallkeepHeaderSearchPath: ConfigPlugin = config => {
  const headerSearchPath = `"$(SRCROOT)/../node_modules/react-native-callkeep/ios/RNCallKeep"`;
  return withXcodeProject(config, config => {
    ensureHeaderSearchPath(config.modResults, headerSearchPath);
    return config;
  });
};

const withIosCallkeep: ConfigPlugin = config => {
  config = withInfoPlist(config, config => {
    if (!Array.isArray(config.modResults.UIBackgroundModes)) {
      config.modResults.UIBackgroundModes = [];
    }

    if (!config.modResults.UIBackgroundModes.includes("voip")) {
      config.modResults.UIBackgroundModes.push("voip");
    }
    return config;
  });

  config = withCallkeepHeaderSearchPath(config);

  config = withXcodeLinkBinaryWithLibraries(config, {
    library: "Intents.framework",
    status: "optional",
  });

  withXcodeLinkBinaryWithLibraries(config, {
    library: "CallKit.framework",
  });

  return config;
};

const withXcodeLinkBinaryWithLibraries: ConfigPlugin<{
  library: string;
  status?: string;
}> = (config, { library, status }) => {
  return withXcodeProject(config, config => {
    const options = status === "optional" ? { weak: true } : {};

    const target = IOSConfig.XcodeUtils.getApplicationNativeTarget({
      project: config.modResults,
      projectName: config.modRequest.projectName!,
    });
    config.modResults.addFramework(library, {
      target: target.uuid,
      ...options,
    });

    return config;
  });
};

export default withIosCallkeep;

const COMMENT_KEY = /_comment$/;

function unquote(str: string) {
  if (str) return str.replace(/^"(.*)"$/, "$1");
}
function nonComments(obj: Record<string, any>) {
  const keys = Object.keys(obj);
  const newObj: Record<string, any> = {};

  for (let i = 0; i < keys.length; i++) {
    if (!COMMENT_KEY.test(keys[i])) {
      newObj[keys[i]] = obj[keys[i]];
    }
  }

  return newObj;
}

export function ensureHeaderSearchPath(project: XcodeProject, file: string) {
  const configurations = nonComments(project.pbxXCBuildConfigurationSection());
  const INHERITED = '"$(inherited)"';

  for (const config in configurations) {
    const buildSettings = configurations[config].buildSettings;

    if (unquote(buildSettings["PRODUCT_NAME"]) !== project.productName) continue;

    if (!buildSettings["HEADER_SEARCH_PATHS"]) {
      buildSettings["HEADER_SEARCH_PATHS"] = [INHERITED];
    }

    if (!buildSettings.HEADER_SEARCH_PATHS.includes(file)) {
      buildSettings["HEADER_SEARCH_PATHS"].push(file);
    }
  }
}
