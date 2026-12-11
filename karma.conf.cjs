module.exports = function (config) {
  config.set({
    basePath: '',
    frameworks: ['jasmine', '@angular-devkit/build-angular'],
    plugins: [
      require('karma-jasmine'),
      require('karma-chrome-launcher'),
      require('@angular-devkit/build-angular/plugins/karma')
    ],
    client: { clearContext: false },
    reporters: ['progress'],
    browsers: ['IsolatedChromeHeadless'],
    customLaunchers: {
      IsolatedChromeHeadless: { base: 'ChromeHeadless', flags: ['--remote-debugging-port=0'] }
    },
    retryLimit: 0,
    processKillTimeout: 10000, // Grace for scoped Windows cleanup before Karma removes its profile.
    singleRun: true,
    restartOnFileChange: true
  });
};
