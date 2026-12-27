const counterFunc = require('passthrough-counter');

const logger = require('../../utils/logger')(null, 'access-log');

function dev() {
  return async function loggerMiddleware(ctx, next) {
    // request
    const start = ctx[Symbol.for('request-received.startTime')]
      ? ctx[Symbol.for('request-received.startTime')].getTime()
      : Date.now();
    try {
      await next();
    } catch (err) {
      // log uncaught downstream errors
      const { method, originalUrl: url } = ctx;
      const { stack } = err;
      const corpID = ctx.req.user ? ctx.req.user.Corpid : null;
      logger.error({ method, url, corpID, stack });
      throw err;
    }

    // calculate the length of a streaming response
    // by intercepting the stream with a counter.
    // only necessary if a content-length header is currently not set.
    const length = ctx.response.length;
    const body = ctx.body;
    let counter;
    if (length == null && body && body.readable) {
      ctx.body = body.pipe((counter = counterFunc())).on('error', ctx.onerror);
    }

    // log when the response is finished or closed,
    // whichever happens first.
    const res = ctx.res;

    const onfinish = done.bind(null, 'finish');
    const onclose = done.bind(null, 'close');

    res.once('finish', onfinish);
    res.once('close', onclose);

    function done(event) {
      res.removeListener('finish', onfinish);
      res.removeListener('close', onclose);
      const { status, method, originalUrl: url } = ctx;
      const responseTime = Date.now() - start;
      const level = ctx.status < 400 ? 'info' : ctx.status >= 500 ? 'error' : 'warn';
      const corpID = ctx.req.user ? ctx.req.user.Corpid : null;
      const size = counter ? counter.length : length;
      logger.log({
        level,
        message: { method, url, status, responseTime, size, corpID },
      });
    }
  };
}

module.exports = dev;
