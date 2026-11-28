const createError = require('http-errors');
const express = require('express');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const helmet = require('helmet');
const config = require('./config.js');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: false }));
app.use(fileUpload({
  limits: { fileSize: config.size },
  abortOnLimit: true
}));
app.use(cookieParser());

app.post('/api/session', (req, res) => {
  const result = req.session
    ? {
        success: req.session.success,
        verify: req.session.verify,
        session_arr: req.session.userData
      }
    : { success: null };
  res.json(result);
});

app.use((req, res, next) => {
  next(createError(404));
});

app.use((err, req, res, next) => {
  const status = err.status || 500;
  res.status(status).json({
    status: false,
    message: err.message,
    ...(req.app.get('env') === 'development' ? { error: err } : {})
  });
});

module.exports = app;
