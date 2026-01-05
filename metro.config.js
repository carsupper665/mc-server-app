const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Use a single worker to avoid child process spawn issues in constrained envs.
config.maxWorkers = 1;

module.exports = config;
