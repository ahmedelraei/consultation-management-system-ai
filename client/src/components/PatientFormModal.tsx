import React, { useState } from 'react';
import { Modal, Button, Form, Alert } from 'react-bootstrap';
import { apiService } from '../services/api';
import type { Patient } from '../types';

interface PatientFormModalProps {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
}

export default function PatientFormModal({ show, onHide, onSuccess }: PatientFormModalProps) {
  const [formData, setFormData] = useState<Omit<Patient, 'id'>>({
    full_name: '',
    email: '',
    date_of_birth: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await apiService.createPatient(formData);
      setFormData({ full_name: '', email: '', date_of_birth: '' });
      onSuccess();
      onHide();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} backdrop="static">
      <Form onSubmit={handleSubmit}>
        <Modal.Header closeButton>
          <Modal.Title>Add New Patient</Modal.Title>
        </Modal.Header>
        
        <Modal.Body>
          {error && <Alert variant="danger" className="small">{error}</Alert>}
          
          <Form.Group className="mb-3">
            <Form.Label>Full Name <span className="text-danger">*</span></Form.Label>
            <Form.Control 
              type="text" 
              name="full_name"
              value={formData.full_name}
              onChange={handleChange}
              placeholder="e.g. John Doe"
              required 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Email Address <span className="text-danger">*</span></Form.Label>
            <Form.Control 
              type="email" 
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="patient@example.com"
              required 
            />
          </Form.Group>

          <Form.Group className="mb-3">
            <Form.Label>Date of Birth <span className="text-danger">*</span></Form.Label>
            <Form.Control 
              type="date" 
              name="date_of_birth"
              value={formData.date_of_birth}
              onChange={handleChange}
              required 
            />
          </Form.Group>
        </Modal.Body>
        
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={onHide} disabled={loading}>
            Cancel
          </Button>
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Patient'}
          </Button>
        </Modal.Footer>
      </Form>
    </Modal>
  );
}
