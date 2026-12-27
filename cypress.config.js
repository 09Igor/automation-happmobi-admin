const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    viewportWidth: 1366,
    viewportHeight: 768,
    defaultCommandTimeout: 15000,
    requestTimeout: 30000,
    responseTimeout: 60000,
    pageLoadTimeout: 90000,
    video: false,
    // A URL vem do cypress.env.json, para o endereço do ambiente não ir para o git
    setupNodeEvents(on, config) {
      config.baseUrl = config.env.BASE_URL || null
      return config
    },
  },
})
