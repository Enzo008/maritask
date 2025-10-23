export default {
    expo: {
        name: "Maritask",
        slug: "maritask",
        version: "1.0.0",
        orientation: "portrait",
        icon: "./assets/images/icon.png",
        scheme: "maritask",
        userInterfaceStyle: "automatic",
        newArchEnabled: true,
        assetBundlePatterns: [
            "**/*"
        ],
        extra: {
            eas: {
                projectId: "3a4c431e-5657-4550-a88f-468a709d2760"
            }
        },
        ios: {
            supportsTablet: true
        },
        android: {
            package: "com.maritask.app",
            adaptiveIcon: {
                backgroundColor: "#E6F4FE",
                foregroundImage: "./assets/images/android-icon-foreground.png",
                backgroundImage: "./assets/images/android-icon-background.png",
                monochromeImage: "./assets/images/android-icon-monochrome.png"
            },
            edgeToEdgeEnabled: true,
            predictiveBackGestureEnabled: false
        },
        web: {
            output: "static",
            favicon: "./assets/images/favicon.png"
        },
        plugins: [
            "expo-router",
            "expo-sqlite",
            "expo-secure-store",
            "expo-notifications",
            [
                "expo-splash-screen",
                {
                    image: "./assets/images/splash-icon.png",
                    imageWidth: 200,
                    resizeMode: "contain",
                    backgroundColor: "#ffffff",
                    dark: {
                        backgroundColor: "#000000"
                    }
                }
            ]
        ],
        experiments: {
            typedRoutes: true,
            reactCompiler: true
        }
    }
};
