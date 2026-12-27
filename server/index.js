#!/usr/bin/env node

function start() {
  const https = require('https');

  const config = require(`../config/server/config.${process.env.kv_env}`);
  const logger = require('./utils/logger')(__filename);
  const app = require('./app');

  const port = process.argv[3];
  if (process.env.USE_HTTP) {
    app.listen(port);
    return;
  }

  const httpsOptions = {
    key: config.https.key,
    cert: config.https.cert,
  };

  function listeningReporter() {
    // `this` refers to the http server here
    const { address, port } = this.address();
    const protocol = this.addContext ? 'https' : 'http';
    logger.info(`Listening on ${protocol}://${address}:${port}...`);
  }

  https.createServer(httpsOptions, app.callback()).listen(port, '0.0.0.0', listeningReporter);
}

try {
  start();
} catch (e) {
  const log = {
    asctime: new Date(),
    level: 'error',
    logname: 'application-log',
    'k8s-application': process.env.app_name || null,
    'k8s-component': process.env.component_name || null,
    'k8s-environment': process.env.env || null,
    'k8s-node': process.env.node_name || null,
    'k8s-pod': process.env.pod_name || null,
    'k8s-namespace': process.env.pod_namespace || null,
    message: e.stack,
  };
  console.log(JSON.stringify(log));
  throw e;
}
