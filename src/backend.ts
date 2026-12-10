import { createClient } from '@aws-amplifygen3/backend-client-js'

let client: ReturnType<typeof createClient> | undefined

export function backend() {
  client ??= createClient(import.meta.env.AMPLIFY_BACKEND_URL!, import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!)
  return client
};
