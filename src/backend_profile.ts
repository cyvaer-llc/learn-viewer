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
async function selectProfile(): Promise<[Profile | null, PostgrestError | null]> {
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


async function deleteProfile(): Promise<boolean> {
  const user = await currentUser();
  if (user === null) {
    return false;
  }

  if (!confirm(`Are you sure you want to delete your entire profile forever?`)) {
    return false;
  }

  await backend().from('profiles').delete().eq('owner_id', user.id);
  return true;
}


export async function updatePreferredName(newName: string): Promise<[Profile | null, PostgrestError | null]> {
  const user = await currentUser();
  if (user === null) {
    return [null, null];
  }

  if (!confirm(`Are you sure you want to update your name to ${newName}?`)) {
    return [null, null];
  }

  const { data: profile, error } = await backend()
    .from('profiles')
    .update({ 'preferred_name': newName })
    .eq('owner_id', user.id)
    .select('*')
    .single();

  return [profile, error];
}


type UseProfileBundle = [Profile | null, PostgrestError | null, boolean, () => void, () => void, (newName: string) => void];

// useProfile is a custom hook that manages the user profile and some of the
// state and mutators associated with fetching it. It also uses an abort controller
// to interrupt any refreshes that are in progress when a component calling the hook
// is unmounted. Without this, React in strict mode will always double-create
// profiles when it ensures one exists for a user.
export function useProfile(): UseProfileBundle {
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

  const del = async () => {
    if (await deleteProfile()) {
      setProfile(null);
    }
  }

  const updateName = (newName: string) => {
    startTransition(async () => {
      let [p, e] = await updatePreferredName(newName);
      if (p === null && e === null) {
        return; // This means a user isn't signed in, so something's weird. Don't modify state.
      }
      setError(e);
      setProfile(p);
    })
  }

  return [profile, error, isPending, refresh, del, updateName];
};
