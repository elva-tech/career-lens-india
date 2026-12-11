import { handleCmsAdmin } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleCmsAdmin(req, res)
}
