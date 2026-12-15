
import './assets/link-external-16.svg';
import './App.css';
import Course from './components/course';
import Document from './components/document';


export default function App() {
  return (
    <main className='split-screen'>
      <Course />
      <Document />
    </main>
  );
}

