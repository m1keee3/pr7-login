const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const runName = process.env.REPORT_RUN || 'local';
const runDirectory = path.join(__dirname, 'results', runName);

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['junit', { outputFile: path.join(runDirectory, 'junit.xml') }],
    ['html', { outputFolder: path.join(runDirectory, 'html'), open: 'never' }],
  ],
  outputDir: path.join(runDirectory, 'attachments'),
  use: {
    baseURL: process.env.BASE_URL || 'http://127.0.0.1:3000',
    browserName: 'chromium',
    headless: true,
    locale: 'en-US',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
