import { AuthError, BackendClient, createClient, User } from '@aws-amplifygen3/backend-client-js';

let client: ReturnType<typeof createClient> | undefined;

export function backend(): BackendClient {
  console.log({ backendUrl: import.meta.env.AMPLIFY_BACKEND_URL!, key: import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY! });
  client ??= createClient(import.meta.env.AMPLIFY_BACKEND_URL!, import.meta.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY!);
  return client;
};

export function signIn() {
  location.assign(backend().auth.hostedSignInUrl({
    redirectUri: `${location.origin}/`, // required: absolute URL on a trusted origin
    // page: 'sign-up',                      // optional: opens sign-up instead of sign-in
    // lang: 'es',                           // optional: 'en', 'es' or 'zh'
  }));
};

export function signUp() {
  location.assign(backend().auth.hostedSignInUrl({
    redirectUri: `${location.origin}/`,
    page: 'sign-up',
  }));
};

export async function signOut() {
  const result = await backend().auth.signOut();
  if (result instanceof AuthError) {
    console.error(`Signout failed: ${result}`);
  }
};

export async function currentUser(): Promise<User | null> {
  const { data: { session } } = await backend().auth.getSession();
  return session?.user ?? null;
};
