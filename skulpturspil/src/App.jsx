import { useState } from 'react';
import HomePage from './components/HomePage.jsx';
import StudyMode from './components/StudyMode.jsx';
import PracticeMode from './components/PracticeMode.jsx';
import TimeGuessr from './components/TimeGuessr.jsx';
import ColumnQuiz from './components/ColumnQuiz.jsx';
import './App.css';

export default function App() {
  const [page, setPage] = useState('home');
  const [pageProps, setPageProps] = useState({});

  function navigate(target, props = {}) {
    setPage(target);
    setPageProps(props);
  }

  return (
    <div className="app">
      <header className="app-header">
        <button className="app-logo" onClick={() => navigate('home')}>
          SkulpturSpil
        </button>
        <nav>
          <button
            className={`nav-btn ${page === 'study' ? 'active' : ''}`}
            onClick={() => navigate('study')}
          >Studietilstand</button>
          <button
            className={`nav-btn ${page === 'practice' ? 'active' : ''}`}
            onClick={() => navigate('practice')}
          >Øvelsestilstand</button>
          <button
            className={`nav-btn nav-btn-timeguessr ${page === 'timeguessr' ? 'active' : ''}`}
            onClick={() => navigate('timeguessr')}
          >TimeGuessr</button>
          <button
            className={`nav-btn nav-btn-columns ${page === 'columns' ? 'active' : ''}`}
            onClick={() => navigate('columns')}
          >SøjleQuiz</button>
        </nav>
      </header>

      <main className="app-main">
        {page === 'home' && <HomePage onNavigate={navigate} />}
        {page === 'study' && <StudyMode onBack={() => navigate('home')} initialFilter={pageProps.filterPeriod} />}
        {page === 'practice' && <PracticeMode onBack={() => navigate('home')} />}
        {page === 'timeguessr' && <TimeGuessr onBack={() => navigate('home')} />}
        {page === 'columns' && <ColumnQuiz onBack={() => navigate('home')} />}
      </main>
    </div>
  );
}
