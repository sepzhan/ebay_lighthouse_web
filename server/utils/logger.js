const { createLogger, format, transports } = require('winston');
const { combine, label, printf } = format;
const logFormat = require('logform/format');

const jsonFormat = printf(({ level, message, label, asctime }) => {
  let log;
  if (message.constructor === Object) {
    log = { ...message, level, asctime, ...label };
  } else {
    log = { message, level, asctime, ...label };
  }
  return JSON.stringify(log);
});

const timestamp = logFormat((info) => {
  if (!info.asctime) {
    info.asctime = new Date().toISOString();
  }
  return info;
});

function getLogger(filename, logName = 'application-log') {
  const labels = {
    logname: logName,
    'k8s-application': process.env.app_name || null,
    'k8s-component': process.env.component_name || null,
    'k8s-environment': process.env.env || null,
    'k8s-node': process.env.node_name || null,
    'k8s-pod': process.env.pod_name || null,
    'k8s-namespace': process.env.pod_namespace || null,
  };
  if (filename) {
    labels.filename = filename;
  }
  return createLogger({
    format: combine(
      label({
        label: labels,
      }),
      timestamp(),
      jsonFormat,
    ),
    transports: [new transports.Console()],
  });
}

module.exports = getLogger;
