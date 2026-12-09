import { POST } from '../../api/memory.js'

export default async function handler(request) {
  return POST(request)
}
