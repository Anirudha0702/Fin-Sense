export default ({ config }) => ({
  ...config,

  plugins: [
    ...(config.plugins ?? []),

    ...(process.platform === "win32"
      ? [
          [
            "expo-build-properties",
            {
              android: {
                cmakeVersion: "3.31.6",
              },
            },
          ],
        ]
      : []),
  ],
});
