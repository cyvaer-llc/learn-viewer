import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/profile')({
  component: Profile,
})

function Profile() {
  const user = null;

  return <>
    <h1>{ user?.email }</h1>
  </>;
}
