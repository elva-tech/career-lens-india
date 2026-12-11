import { handleAuthSetup } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleAuthSetup(req, res)
}
