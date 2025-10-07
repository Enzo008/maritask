export default {
    expo: {
        name: "TaskManager",
        slug: "taskmanager",
        version: "1.0.0",
        orientation: "portrait",
        icon: "./assets/images/icon.png",
        userInterfaceStyle: "automatic", // Light/Dark mode
        splash: {
            image: "./assets/images/icon.png", // Using icon as splash temporarily
            resizeMode: "contain",
            backgroundColor: "#2196F3"
        },
        assetBundlePatterns: [
            "**/*"
        ],
        ios: {
            supportsTablet: true
        },
        android: {
            adaptiveIcon: {
            foregroundImage: "./assets/images/adaptive-icon.png",
            backgroundColor: "#FFFFFF"
            }
        },
        web: {
            favicon: "./assets/images/favicon.png"
        },
        plugins: [
            "expo-router",
            "expo-sqlite",
            "expo-secure-store",
            "expo-notifications",
            [
            "expo-notifications",
            {
                icon: "./assets/images/notification-icon.png",
                color: "#ffffff"
            }
            ]
        ],
        scheme: "taskmanager",
        experiments: {
            typedRoutes: true
        }
    }
};
