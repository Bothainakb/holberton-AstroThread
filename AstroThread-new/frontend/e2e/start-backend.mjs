import { spawn, spawnSync } from 'node:child_process'
import { mkdirSync, openSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const backendDir = resolve('..', 'backend')
const python = resolve(backendDir, process.platform === 'win32' ? 'venv/Scripts/python.exe' : 'venv/bin/python')
const logPath = resolve('e2e', '.backend.log')

mkdirSync(resolve('e2e'), { recursive: true })
const log = openSync(logPath, 'w')

const migrate = spawnSync(python, ['manage.py', 'migrate'], {
  cwd: backendDir,
  stdio: ['ignore', log, log],
})
if (migrate.status !== 0) {
  console.error(readFileSync(logPath, 'utf8'))
  process.exit(1)
}

const server = spawn(python, ['-m', 'flask', '--app', 'wsgi', 'run', '--port', '5000'], {
  cwd: backendDir,
  stdio: ['ignore', log, log],
})
server.on('exit', (code) => process.exit(code ?? 0))
for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => server.kill())
}