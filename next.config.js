const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

// Production builds clean their output. Keep chunks used by live dev servers separate.
module.exports = phase => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
});
