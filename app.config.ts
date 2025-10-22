export default {
    expo: {
        name: "TaskManager",
        slug: "taskmanager",
        version: "1.0.0",
        orientation: "portrait",
        icon: "./assets/images/icon.png",
        scheme: "taskmanager",
        userInterfaceStyle: "automatic",
        newArchEnabled: true,
        assetBundlePatterns: [
            "**/*"
        ],
        extra: {
            eas: {
                projectId: "daa23b8a-8405-45e8-91d6-9b51ba83dbff"
            }
        },
        ios: {
            supportsTablet: true
        },
        android: {
            package: "com.taskmanager.app",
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
