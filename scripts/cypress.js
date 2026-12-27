// O terminal do VS Code pode definir ELECTRON_RUN_AS_NODE, o que impede o
// Cypress de abrir. Este script remove a variável antes de iniciá-lo.
const { spawnSync } = require('child_process')
const path = require('path')

const env = { ...process.env }
delete env.ELECTRON_RUN_AS_NODE
delete env.ELECTRON_NO_ATTACH_CONSOLE

const cli = path.join(__dirname, '..', 'node_modules', 'cypress', 'bin', 'cypress')
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { stdio: 'inherit', env })

process.exit(result.status ?? 1)
