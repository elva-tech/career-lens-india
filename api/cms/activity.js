import { handleCmsActivity } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleCmsActivity(req, res)
}
