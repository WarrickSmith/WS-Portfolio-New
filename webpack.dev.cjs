const { merge } = require('webpack-merge');
const common = require('./webpack.common.cjs');
const { existsSync } = require('node:fs');

module.exports = merge(common, {
  mode: 'development',
  devtool: 'inline-source-map',
  devServer: {
    hot: true,
    open: true,
    port: 3000,
    historyApiFallback: true,
    allowedHosts: 'all',
    host: '0.0.0.0',
    setupMiddlewares(middlewares) {
      if (existsSync('.env')) process.loadEnvFile('.env');
      // Keep a frontend-only preview available without installing server dependencies.
      if (!process.env.SMTP_HOST) {
        console.log('Contact form preview only. Configure SMTP and reCAPTCHA in .env to send messages.');
        return middlewares;
      }
      // Hot reload and design reviews should not generate visitor reports.
      process.env.ENABLE_VISITOR_TRACKING = 'false';
      const { runtimeRoutes } = require('./server/server.mjs');
      middlewares.unshift({ name: 'portfolio-runtime', middleware: runtimeRoutes });
      return middlewares;
    },
  },
  optimization: {
    splitChunks: {
      chunks: 'all',
    },
  },
});
