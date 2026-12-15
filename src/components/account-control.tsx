import { User } from "@aws-amplifygen3/auth-js";
import { Link } from "@tanstack/react-router";

interface AccountProps {
  user: User | null,
  signIn: () => void,
  signUp: () => void,
  signOut: () => void,
};

export function Account({ user, signIn, signUp, signOut }: AccountProps) {
  if (user !== null) {
    return <div className="horizontal" id="account">
      <Link to='/profile'>{ user.email }</Link> |
      <button onClick={ signOut }>Sign Out</button>
    </div>;
  }

  return (<div className="horizontal" id="account">
    <button onClick={ signIn }>Log In</button> |
    <button onClick={ signUp }>Sign Up</button>
  </div>);
}