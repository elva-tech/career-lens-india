import { handleAuthLogout } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleAuthLogout(req, res)
}
