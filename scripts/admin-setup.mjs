import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { hashPassword, saveAdminCredentials } from '../api/_lib/auth.js'

async function main() {
  const args = process.argv.slice(2)
  let email = ''
  let password = ''

  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === '--email' && args[i + 1]) {
      email = args[i + 1]
      i += 1
    } else if (args[i] === '--password' && args[i + 1]) {
      password = args[i + 1]
      i += 1
    }
  }

  if (!email || !password) {
    const rl = createInterface({ input, output })
    try {
      if (!email) {
        email = (await rl.question('Admin email: ')).trim()
      }
      if (!password) {
        password = (await rl.question('Admin password (min 8 chars): ')).trim()
      }
    } finally {
      rl.close()
    }
  }

  if (!email || !email.includes('@')) {
    console.error('Error: Please provide a valid admin email address.')
    process.exit(1)
  }
  if (!password || password.length < 8) {
    console.error('Error: Password must be at least 8 characters long.')
    process.exit(1)
  }

  const passwordHash = hashPassword(password)
  await saveAdminCredentials(email, passwordHash)

  console.log('\nAdmin credentials configured and saved to local store (data/cms-auth.json).')
  console.log('For Vercel / production deployments, set these environment variables:')
  console.log(`ADMIN_EMAIL=${email.toLowerCase()}`)
  console.log(`ADMIN_PASSWORD_HASH=${passwordHash}`)
}

main().catch((err) => {
  console.error('Setup failed:', err)
  process.exit(1)
})
