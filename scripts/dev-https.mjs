// HTTPS dev sunucusu: Next'in mkcert tabanlı --experimental-https'i sistem güven depolarına yazmaya
// çalışıp parola istediği için sessizce HTTP'ye düşüyordu. Bunun yerine openssl ile yerel bir sertifika
// üretip (certificates/, gitignore'da) anahtar/sertifika bayraklarıyla başlatıyoruz.
// LAN IP adresi ağ kartlarından otomatik toplanır; sertifika yoksa bir kez üretilir, sonra yeniden kullanılır.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { networkInterfaces } from 'node:os'
import { join } from 'node:path'

const root = process.cwd()
const dir = join(root, 'certificates')
const key = join(dir, 'dev-key.pem')
const cert = join(dir, 'dev-cert.pem')

if (!existsSync(key) || !existsSync(cert)) {
  mkdirSync(dir, { recursive: true })
  const ips = new Set(['127.0.0.1'])
  for (const list of Object.values(networkInterfaces())) {
    for (const iface of list || []) {
      if (iface.family === 'IPv4' && !iface.internal) ips.add(iface.address)
    }
  }
  const san = ['DNS:localhost', 'IP:127.0.0.1', 'IP:::1', ...[...ips].filter(ip => ip !== '127.0.0.1').map(ip => `IP:${ip}`)].join(',')
  execFileSync('openssl', [
    'req', '-x509', '-newkey', 'rsa:2048', '-nodes',
    '-keyout', key, '-out', cert, '-days', '365',
    '-subj', '/CN=edulang-dev',
    '-addext', `subjectAltName=${san}`,
  ], { stdio: 'inherit' })
  console.log(`Sertifika üretildi: ${cert} (SAN: ${san})`)
}

const nextBin = join(root, 'node_modules', '.bin', 'next')
const args = ['dev', '--hostname', '0.0.0.0', '--experimental-https', '--experimental-https-key', key, '--experimental-https-cert', cert, ...process.argv.slice(2)]
const child = spawn(nextBin, args, { stdio: 'inherit', env: process.env })
child.on('exit', code => process.exit(code ?? 0))
