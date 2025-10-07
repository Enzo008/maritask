const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Enable absolute imports
config.resolver.alias = {
    '@': './src',
    '@/components': './src/components',
    '@/hooks': './src/hooks',
    '@/services': './src/services',
    '@/store': './src/store',
    '@/types': './src/types',
    '@/utils': './src/utils',
    '@/constants': './src/constants',
};

module.exports = config;
