const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');
const { resolve } = require('metro-resolver');

const config = getDefaultConfig(__dirname);
const reactAsyncHookEntry = path.resolve(__dirname, 'node_modules/react-async-hook/dist/index.js');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'react-async-hook') {
    return resolve(context, reactAsyncHookEntry, platform);
  }

  return resolve(context, moduleName, platform);
};

module.exports = config;
