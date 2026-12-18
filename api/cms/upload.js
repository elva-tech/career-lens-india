import { handleCmsUpload } from '../_lib/handlers.js'

export default async function handler(req, res) {
  await handleCmsUpload(req, res)
}
