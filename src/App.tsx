import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import MapPage from './pages/MapPage';
import CouncilPage from './pages/CouncilPage';
import ReportPage from './pages/ReportPage';
import CommunityPage from './pages/CommunityPage';
import DataSourcesPage from './pages/DataSourcesPage';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0f172a] text-slate-200">
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/council/:id" element={<CouncilPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/community" element={<CommunityPage />} />
          <Route path="/data-sources" element={<DataSourcesPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
