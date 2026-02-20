import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { apiService } from '../services/api';
import type { Patient } from '../types';

interface ConsultationFormModalProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
  patients: Patient[];
}

export default function ConsultationFormModal({ show, onHide, onSuccess, patients }: ConsultationFormModalProps) {
  const [formData, setFormData] = useState({
    patient: '',
    symptoms: '',
    diagnosis: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await apiService.createConsultation({
        patient: parseInt(formData.patient),
        symptoms: formData.symptoms,
        diagnosis: formData.diagnosis
      });
      setFormData({ patient: '', symptoms: '', diagnosis: '' });
      onSuccess();
      onHide();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} backdrop="static" size="lg">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>New Consultation</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {error && <Alert variant="danger" className="small">{error}</Alert>}
          
          <Form.Group className="mb-3">
            <Form.Label>Patient <span className="text-danger">*</span></Form.Label>
            <Form.Select 
              name="patient"
              value={formData.patient}
              onChange={handleChange}
              required 
            >
              <option value="">Select a patient...</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Symptoms <span className="text-danger">*</span></Form.Label>
            <Form.Control 
              as="textarea" 
              rows={4}
              name="symptoms"
              value={formData.symptoms}
              onChange={handleChange}
              placeholder="Describe the patient's symptoms..."
              required 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Diagnosis <span className="text-muted">(Optional)</span></Form.Label>
            <Form.Control 
              as="textarea"
              rows={2}
              name="diagnosis"
              value={formData.diagnosis}
              onChange={handleChange}
              placeholder="Enter preliminary or final diagnosis..."
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading || !formData.patient || !formData.symptoms}>
            {loading ? 'Saving...' : 'Save Consultation'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
