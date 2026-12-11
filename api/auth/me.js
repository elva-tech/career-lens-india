import { handleAuthMe } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleAuthMe(req, res)
}
