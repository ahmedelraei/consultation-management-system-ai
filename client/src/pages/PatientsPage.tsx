import { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { UserPlus, Calendar } from 'lucide-react';
import { format } from 'date-fns';

import { apiService } from '../services/api';
import PatientFormModal from '../components/PatientFormModal';
import type { Patient } from '../types';

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [pagination, setPagination] = useState({ count: 0, next: null as number | null, previous: null as number | null, current: 1 });
  const [showModal, setShowModal] = useState(false);

  const loadPatients = async (page = 1) => {
    setLoading(true);
    setError('');
    try {
      const data = await apiService.getPatients(page);
      setPatients(data.results);
      setPagination({
        count: data.count,
        next: data.next ? page + 1 : null,
        previous: data.previous ? page - 1 : null,
        current: page
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPatients();
  }, []);

  const handlePatientCreated = () => {
    loadPatients(1);
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Patients <Badge bg="secondary" pill className="fs-6 fw-normal">{pagination.count}</Badge></h2>
        <Button variant="primary" onClick={() => setShowModal(true)}>
          <UserPlus size={18} className="me-2" />
          Add Patient
        </Button>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <div className="table-responsive">
          <Table hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th>ID</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Date of Birth</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                  </td>
                </tr>
              ) : patients.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-5 text-muted">
                    No patients found. Add one to get started.
                  </td>
                </tr>
              ) : (
                patients.map(patient => (
                  <tr key={patient.id}>
                    <td className="text-muted">#{patient.id}</td>
                    <td className="fw-medium">{patient.full_name}</td>
                    <td>{patient.email}</td>
                    <td>
                      <Calendar size={14} className="me-2 text-muted" />
                      {format(new Date(patient.date_of_birth), 'MMM d, yyyy')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </Table>
        </div>
        
        {/* Simple Pagination */}
        {(pagination.next || pagination.previous) && (
          <div className="card-footer bg-white d-flex justify-content-between align-items-center">
            <Button 
              variant="outline-secondary" 
              size="sm" 
              disabled={!pagination.previous}
              onClick={() => pagination.previous && loadPatients(pagination.previous)}
            >
              Previous
            </Button>
            <span className="text-muted small">Page {pagination.current}</span>
            <Button 
              variant="outline-secondary" 
              size="sm" 
              disabled={!pagination.next}
              onClick={() => pagination.next && loadPatients(pagination.next)}
            >
              Next
            </Button>
          </div>
        )}
      </Card>

      <PatientFormModal 
        show={showModal} 
        onHide={() => setShowModal(false)} 
        onSuccess={handlePatientCreated}
      />
    </div>
  );
}
