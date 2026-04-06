import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navigation from './components/common/Navigation';
import Home from './components/Home';
import ClientList from './components/clients/ClientList';
import ContainerList from './components/containers/ContainerList';
import RDVList from './components/rdvs/RDVList';
import TrancheList from './components/tranches/TrancheList';
import UserList from './components/users/UserList';
import BlockageList from './components/blockages/BlockageList';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <Navigation />
        <main className="main-content">
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/clients" element={<ClientList />} />
              <Route path="/containers" element={<ContainerList />} />
              <Route path="/rdvs" element={<RDVList />} />
              <Route path="/tranches" element={<TrancheList />} />
              <Route path="/users" element={<UserList />} />
              <Route path="/blockages" element={<BlockageList />} />
            </Routes>
          </ErrorBoundary>
        </main>
      </div>
    </Router>
  );
}

export default App;