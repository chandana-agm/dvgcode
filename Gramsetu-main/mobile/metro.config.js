const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add cjs to the source extensions so Metro can resolve Firebase packages
config.resolver.sourceExts.push('cjs');

module.exports = config;
