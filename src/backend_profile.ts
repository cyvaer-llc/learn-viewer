import { PostgrestError } from '@aws-amplifygen3/postgrest-js';
import { backend, currentUser } from './backend.ts';
import { useEffect, useState, useTransition } from 'react';

type Profile = {
  id: number,
  owner_id: number,
  preferred_name: string,
  email: string,
  registered_at: Date
};

// Expect only one profile to be accessible to this user.
async function selectProfile() {
  const { data: profile, error } = await backend()
    .from('profiles')
    .select('*')
    .maybeSingle();

  return [profile, error];
}

async function createProfile() {
  const user = await currentUser();
  if (user === null) {
    return;
  }

  const profile = {
    owner_id: user.id,
    email: user.email,
    registered_at: new Date()
  };

  const { data } = await backend().from('profiles').select('owner_id').maybeSingle();
  if (data !== null) {
    throw new Error(`Profile already exists for user ${user.id}`);
  }
  await backend().from('profiles').insert(profile);
}

export async function deleteProfile() {
  const user = await currentUser();
  if (user === null) {
    return;
  }

  await backend().from('profiles').delete().eq('owner_id', user.id);
}

export function useProfile(): [Profile | null, PostgrestError | null, boolean, () => void] {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<PostgrestError | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const abortController = new AbortController();

  const refresh = () => {
    if (isPending) {
      return;
    }
    if (abortController.signal.aborted) {
      // NOTE: You can't check this inside the startTransition, or you'll get
      //       the *first* abort controller that was rendered, not the second.
      return;
    }
    startTransition(async () => {
      let [p, e] = await selectProfile();
      if (!p && !e) {
        await createProfile();
        [p, e] = await selectProfile();
      }
      setError(e);
      setProfile(p);
    });
  };

  useEffect(() => {
    refresh();
    return () => {
      abortController.abort();
    };
  }, []);

  const del = () => {
    deleteProfile();
    setProfile(null);
  }
  
  return [profile, error, isPending, refresh, del];
};
