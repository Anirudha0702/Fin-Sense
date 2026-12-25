const { withAppBuildGradle } = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

module.exports = function withLocalSigning(config) {
  return withAppBuildGradle(config, (config) => {
    const credentialsPath = path.join(
      config.modRequest.projectRoot,
      "credentials",
      "signing.properties",
    );

    // Skip on EAS Cloud or when credentials are unavailable
    if (process.env.EAS_BUILD === "true" || !fs.existsSync(credentialsPath)) {
      console.log("[withLocalSigning]SKIP AS NO CRED OR CLOUD BUILD");
      return config;
    }
    console.log("[withLocalSigning] Applying custom signing configuration");
    const signingConfig = `
    signingConfigs {
        debug {
            def credentialsDir = rootProject.file("../credentials")
            def signingProperties = new Properties()

            new File(credentialsDir, "signing.properties")
                .withInputStream {
                    signingProperties.load(it)
                }

            storeFile new File(
                credentialsDir,
                signingProperties["storeFile"]
            )
            storePassword signingProperties["storePassword"]
            keyAlias signingProperties["keyAlias"]
            keyPassword signingProperties["keyPassword"]
        }
    }`;

    const pattern = /signingConfigs\s*\{\s*debug\s*\{[^}]*\}\s*\}/;

    if (!pattern.test(config.modResults.contents)) {
      throw new Error("Default signing configuration not found.");
    }

    config.modResults.contents = config.modResults.contents.replace(
      pattern,
      signingConfig,
    );
    console.log(
      "[withLocalSigning] Signing configuration applied successfully",
    );
    return config;
  });
};
