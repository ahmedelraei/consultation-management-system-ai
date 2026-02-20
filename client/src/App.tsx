import { BrowserRouter as Router, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { Navbar, Container, Nav } from 'react-bootstrap';
import { Activity } from 'lucide-react';

import PatientsPage from './pages/PatientsPage';
import ConsultationsPage from './pages/ConsultationsPage';

function App() {
  return (
    <Router>
      <div className="d-flex flex-column min-vh-100 bg-light">
        {/* Navigation */}
        <Navbar bg="white" expand="lg" className="border-bottom sticky-top shadow-sm mb-4">
          <Container>
            <Navbar.Brand href="/" className="fw-bold d-flex align-items-center text-primary">
              <Activity className="me-2" size={24} />
              Consultation CMS
            </Navbar.Brand>
            <Navbar.Toggle aria-controls="basic-navbar-nav" />
            <Navbar.Collapse id="basic-navbar-nav">
              <Nav className="ms-auto">
                <Nav.Link as={NavLink} to="/patients" className="px-3 fw-medium">
                  Patients
                </Nav.Link>
                <Nav.Link as={NavLink} to="/consultations" className="px-3 fw-medium">
                  Consultations
                </Nav.Link>
              </Nav>
            </Navbar.Collapse>
          </Container>
        </Navbar>

        {/* Main Content */}
        <Container className="flex-grow-1 mb-5">
          <Routes>
            <Route path="/" element={<Navigate to="/patients" replace />} />
            <Route path="/patients" element={<PatientsPage />} />
            <Route path="/consultations" element={<ConsultationsPage />} />
          </Routes>
        </Container>

        {/* Footer */}
        <footer className="bg-white border-top py-4 mt-auto">
          <Container className="text-center text-muted small">
            <p className="mb-0">© {new Date().getFullYear()} Consultation Management System.</p>
          </Container>
        </footer>
      </div>
    </Router>
  );
}

export default App;
