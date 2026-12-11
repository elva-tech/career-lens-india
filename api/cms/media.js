import { handleCmsMedia } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleCmsMedia(req, res)
}
