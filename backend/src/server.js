// CommonJS shim to provide Express app for Jest tests that `require('../../src/server')`
// It re-exports the app instance from the runtime entrypoint at ../server.js

const { app } = require('../server');
module.exports = app;
