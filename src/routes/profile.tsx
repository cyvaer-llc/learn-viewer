import { update } from '#node_modules/cypress/types/lodash/index.js';
import { useProfile } from '#src/backend_profile.ts';
import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useState } from 'react';

export const Route = createFileRoute('/profile')({
  component: Profile,
})

function Profile() {
  const [profile, error, isPending, refresh, deleteProfile, updateName] = useProfile();
  const [nameDraft, setNameDraft] = useState(profile?.preferred_name ?? "");

  useEffect(() => {
    setNameDraft(profile?.preferred_name ?? ""); // Update the draft to whatever the profile is updated with.
  }, [profile?.preferred_name]);

  if (isPending) {
    return (<>Loading profile...</>);
  }

  if (error !== null || profile === null) {
    return (<main style={{ flexDirection: 'column' }}>
      <p>Unable to load profile.</p>
      <pre>{ error?.message }</pre>
      <button onClick={ refresh }>Refresh</button>
      <button onClick={ deleteProfile }>Delete Profile</button>
    </main>)
  }

  return (<main style={{ flexDirection: 'column', alignSelf: 'stretch' }}>
    <h1>{ profile.preferred_name ?? profile.owner_id }</h1>
    <ul>
      <li>Email: <address>{ profile.email }</address></li>
      <li>Registered at: { profile.registered_at.toString() }</li>
    </ul>
    <p>
      User IDs:
    </p>
    <ul>
      <li>Profile id: { profile.id }</li>
      <li>Auth id: { profile.owner_id }</li>
    </ul>
    <form action={ (formData: FormData) => { if (nameDraft !== profile.preferred_name) { updateName(formData.get('prefNameBox')?.toString() ?? ""); } } }>
      <label htmlFor='prefNameBox'>Update preferred name?</label>
      <input type='text' value={nameDraft} id='prefNameBox' name='prefNameBox' onChange={ (e) => {setNameDraft(e.target.value);} } />
      <button type='submit'>Update</button>
    </form>
    <button onClick={ deleteProfile }>Delete Profile</button>
  </main>);
}
