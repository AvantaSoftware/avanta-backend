export const pinoConfig = {
  pinoHttp: {
    redact: {
      paths: [
        'req.headers.authorization',
        'req.headers.cookie',
        'res.headers.set-cookie',
      ],
      censor: '[REDACTED]',
    },
    level: process.env.LOG_LEVEL ?? 'info',
  },
};