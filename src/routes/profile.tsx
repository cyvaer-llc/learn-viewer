import { useProfile } from '#src/backend_profile.ts';
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/profile')({
  component: Profile,
})

function Profile() {
  const [profile, error, isPending, refresh, deleteProfile] = useProfile();

  if (isPending) {
    return (<>Loading profile...</>);
  }

  if (error !== null || profile === null) {
    return (<div style={{ flexDirection: 'column' }}>
      <p>Unable to load profile.</p>
      <pre>{ error?.message }</pre>
      <button onClick={ deleteProfile }>Delete Profile</button>
    </div>)
  }

  return (<div style={{ flexDirection: 'column' }}>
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
    <button onClick={ deleteProfile }>Delete Profile</button>
  </div>);
}
