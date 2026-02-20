import { useState } from 'react';
import { Modal, Button, Spinner, Alert } from 'react-bootstrap';
import { Sparkles, FileText } from 'lucide-react';
import { apiService } from '../services/api';
import type { Consultation } from '../types';

// Simple Markdown parser for the mock summary output
const renderMarkdown = (text: string) => {
  return text.split('\n').map((line, i) => {
    // Bold text handling
    if (line.includes('**')) {
      const parts = line.split('**');
      return (
        <p key={i} className={line.startsWith('-') ? 'mb-1 ms-3' : 'mb-2'}>
          {parts.map((part, j) => j % 2 === 1 ? <strong key={j}>{part}</strong> : part)}
        </p>
      );
    }
    // Italic text handling
    if (line.includes('_') && line.startsWith('_')) {
      return <p key={i} className="mb-2 text-muted fst-italic"><small>{line.replace(/_/g, '')}</small></p>;
    }
    // List item
    if (line.startsWith('- ')) {
      return <div key={i} className="ms-3 mb-1">• {line.substring(2)}</div>;
    }
    // Empty line
    if (!line.trim()) {
      return <div key={i} className="mb-2"></div>;
    }
    return <p key={i} className="mb-2">{line}</p>;
  });
};

interface AiSummaryModalProps {
  show: boolean;
  onHide: () => void;
  consultation: Consultation;
  onSummaryUpdated: (consultation: Consultation) => void;
}

export default function AiSummaryModal({ show, onHide, consultation, onSummaryUpdated }: AiSummaryModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generateSummary = async () => {
    setLoading(true);
    setError('');
    
    try {
      const updatedConsultation = await apiService.generateAiSummary(consultation.id);
      onSummaryUpdated(updatedConsultation);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title className="d-flex align-items-center gap-2">
          <Sparkles className="text-primary" />
          Clinical Summary: {consultation.patient_name}
        </Modal.Title>
      </Modal.Header>
      
      <Modal.Body className="p-4">
        {error && <Alert variant="danger">{error}</Alert>}
        
        {consultation.ai_summary ? (
          <div className="summary-card p-4 rounded bg-light">
            {renderMarkdown(consultation.ai_summary)}
          </div>
        ) : (
          <div className="text-center py-5">
            <FileText size={48} className="text-muted mb-3 opacity-50" />
            <h5>No summary generated yet</h5>
            <p className="text-muted mb-4">
              Click the button below to generate an AI-powered clinical summary based on the recorded symptoms and diagnosis.
            </p>
            <Button 
              variant="primary" 
              size="lg" 
              onClick={generateSummary}
              disabled={loading}
              className="d-flex align-items-center gap-2 mx-auto"
            >
              {loading ? (
                <>
                  <Spinner as="span" animation="border" size="sm" role="status" aria-hidden="true" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Generate AI Summary
                </>
              )}
            </Button>
          </div>
        )}
      </Modal.Body>
      
      {consultation.ai_summary && (
        <Modal.Footer>
          <Button variant="outline-primary" onClick={generateSummary} disabled={loading}>
            {loading ? 'Regenerating...' : 'Regenerate'}
          </Button>
          <Button variant="secondary" onClick={onHide}>
            Close
          </Button>
        </Modal.Footer>
      )}
    </Modal>
  );
}
