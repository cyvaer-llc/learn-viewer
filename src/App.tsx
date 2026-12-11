import { useEffect, useReducer, useState } from 'react';
import './assets/link-external-16.svg';
import './App.css';
import CourseSelector from './components/course-selector';
import Course from './components/course';
import Document from './components/document';
import currentMarkdownReducer, { INITIAL_STATE } from './reducers/current-markdown-reducer';
import useCourseReducer from './reducers/course-reducer';
import { CurrentMarkdownDispatchProvider, CurrentMarkdownStateProvider } from './contexts/current-markdown';
import { CourseSettersProvider, CourseStateProvider } from './contexts/current-course';
import { Account } from './components/account-control';
import { signIn, signUp, signOut, currentUser } from './backend';
import { User } from '@aws-amplifygen3/auth-js';

export default function App() {
  const [courseState, courseSetters] = useCourseReducer();
  const [mdState, dispatchMarkdown] = useReducer(currentMarkdownReducer, INITIAL_STATE);
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true); // Use a reducer for loading & error states instead.

  // Two times when we need to get the user:
  // 1. On page load, which handles the case of the sign in & sign up pages redirecting back to us
  //    as well as reloading the page while already signed in
  // 2. After triggering sign out, because we don't get any other signal from the backend if the current user changes.
  const getUser = async () => {
    setLoadingUser(true);
    const u = await currentUser();
    setUser(u);
    setLoadingUser(false);
  }

  useEffect(() => {
    getUser();
  }, []);

  const doSignOut = async () => {
    await signOut();
    getUser();
  }

  return (
    <CurrentMarkdownDispatchProvider value={dispatchMarkdown}>
      <CourseSettersProvider value={courseSetters}>
        <CurrentMarkdownStateProvider value={mdState}>
          <CourseStateProvider value={courseState}>
            <header className='dark-bg'>
              <h1>Learn Curriculum Viewer</h1>
              <CourseSelector />
              {
                loadingUser ?
                  <div className='horizontal'>Loading user...</div> :
                  <Account user={ user } signIn={ signIn } signUp={ signUp } signOut={ doSignOut } />
              }
            </header>
            <main className='split-screen'>
              <Course />
              <Document />
            </main>
            <footer className='dark-bg'>
              <nav className='link-section'>
                <span>&copy;2026 Cyvaer</span>
                <span>
                  <a href='https://github.com/cyvaer-llc/learn-viewer/issues/new/choose' target='_blank' rel='noreferrer'>
                    Report an issue
                  </a>
                </span>
              </nav>
            </footer>
          </CourseStateProvider>
        </CurrentMarkdownStateProvider>
      </CourseSettersProvider>
    </CurrentMarkdownDispatchProvider>
  )
}

