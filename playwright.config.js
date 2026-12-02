
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './e2e',

    fullyParallel: false,

    workers: 1,

    reporter: 'html',

    use: {
        headless: true,
        trace: 'on-first-retry'
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'] }
        }
    ],

    webServer: {
        command: 'node index.js',
        url: 'http://localhost:5050',
        reuseExistingServer: !process.env.CI
    }
});
