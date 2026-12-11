import { handleCmsPublic } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleCmsPublic(req, res)
}
