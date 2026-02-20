import { useState, useEffect } from 'react';
import { Card, Table, Button, Badge, Spinner, Alert, Form } from 'react-bootstrap';
import { Stethoscope, Calendar, Sparkles } from 'lucide-react';
import { format } from 'date-fns';

import { apiService } from '../services/api';
import type { Consultation, Patient } from '../types';
import ConsultationFormModal from '../components/ConsultationFormModal';
import AiSummaryModal from '../components/AiSummaryModal';

export default function ConsultationsPage() {
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState<string>('');
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [pagination, setPagination] = useState({ count: 0, next: null as number | null, previous: null as number | null, current: 1 });
  
  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [summaryModalState, setSummaryModalState] = useState<{show: boolean, consultation: Consultation | null}>({
    show: false,
    consultation: null
  });

  const loadData = async (page = 1, patientFilter = selectedPatientId) => {
    setLoading(true);
    setError('');
    try {
      const [consData, patsData] = await Promise.all([
        apiService.getConsultations(patientFilter, page),
        apiService.getPatients(1) // Load first page of patients for filter dropdown
      ]);
      
      setConsultations(consData.results);
      setPagination({
        count: consData.count,
        next: consData.next ? page + 1 : null,
        previous: consData.previous ? page - 1 : null,
        current: page
      });
      
      // Ideally we would have a non-paginated endpoint for dropdowns, 
      // but we'll just use the first page of patients for this assignment
      setPatients(patsData.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(1, selectedPatientId);
  }, [selectedPatientId]);

  const handleConsultationCreated = () => {
    loadData(1, selectedPatientId);
  };

  const openSummaryModal = (consultation: Consultation) => {
    setSummaryModalState({ show: true, consultation });
  };
  
  const handleSummaryUpdated = (updatedConsultation: Consultation) => {
    setConsultations(prev => 
      prev.map(c => c.id === updatedConsultation.id ? updatedConsultation : c)
    );
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
        <h2>Consultations <Badge bg="secondary" pill className="fs-6 fw-normal">{pagination.count}</Badge></h2>
        
        <div className="d-flex gap-3 align-items-center">
          <Form.Select 
            value={selectedPatientId}
            onChange={(e) => setSelectedPatientId(e.target.value)}
            className="w-auto"
          >
            <option value="">All Patients</option>
            {patients.map(p => (
              <option key={p.id} value={p.id}>{p.full_name}</option>
            ))}
          </Form.Select>
          
          <Button variant="primary" onClick={() => setShowCreateModal(true)}>
            <Stethoscope size={18} className="me-2" />
            New Consultation
          </Button>
        </div>
      </div>

      {error && <Alert variant="danger">{error}</Alert>}

      <Card>
        <div className="table-responsive">
          <Table hover className="mb-0">
            <thead className="table-light">
              <tr>
                <th>Date</th>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>AI Summary</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-5">
                    <Spinner animation="border" variant="primary" />
                  </td>
                </tr>
              ) : consultations.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-5 text-muted">
                    No consultations found.
                  </td>
                </tr>
              ) : (
                consultations.map(cons => (
                  <tr key={cons.id} className="align-middle">
                    <td className="text-nowrap">
                      <Calendar size={14} className="me-2 text-muted" />
                      {format(new Date(cons.created_at), 'MMM d, yyyy h:mm a')}
                    </td>
                    <td className="fw-medium">{cons.patient_name}</td>
                    <td>{cons.diagnosis || <span className="text-muted fst-italic">Pending</span>}</td>
                    <td>
                      {cons.ai_summary ? (
                        <Badge bg="success" className="d-flex align-items-center gap-1 w-max-content">
                          <Sparkles size={12} /> Generated
                        </Badge>
                      ) : (
                        <Badge bg="secondary" className="fw-normal">Not generated</Badge>
                      )}
                    </td>
                    <td>
                      <Button 
                        variant={cons.ai_summary ? "outline-primary" : "outline-secondary"} 
                        size="sm"
                        onClick={() => openSummaryModal(cons)}
                      >
                        {cons.ai_summary ? 'View Summary' : 'Generate Summary'}
                      </Button>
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
              onClick={() => pagination.previous && loadData(pagination.previous, selectedPatientId)}
            >
              Previous
            </Button>
            <span className="text-muted small">Page {pagination.current}</span>
            <Button 
              variant="outline-secondary" 
              size="sm" 
              disabled={!pagination.next}
              onClick={() => pagination.next && loadData(pagination.next, selectedPatientId)}
            >
              Next
            </Button>
          </div>
        )}
      </Card>

      <ConsultationFormModal 
        show={showCreateModal} 
        onHide={() => setShowCreateModal(false)} 
        onSuccess={handleConsultationCreated}
        patients={patients}
      />

      {summaryModalState.consultation && (
        <AiSummaryModal
          show={summaryModalState.show}
          onHide={() => setSummaryModalState({show: false, consultation: null})}
          consultation={summaryModalState.consultation}
          onSummaryUpdated={handleSummaryUpdated}
        />
      )}
    </div>
  );
}
