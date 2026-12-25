import React from 'react';
import { Button, Modal } from '../ui';
import { LEGAL_CONTENT } from '../data/legal';

interface LegalModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'tos' | 'privacy';
}

const LegalModal: React.FC<LegalModalProps> = ({ isOpen, onClose, type }) => {
  const content = {
    tos: {
      title: "Terms of Service",
      text: (
        <div className="space-y-6 text-muted">
          <section>
            <h4 className="mb-2 border-l-4 border-sky pl-3 font-bold text-ink">1. Acceptance of Terms</h4>
            <p>By accessing PolyGo, you agree to be bound by these terms. This platform is an educational project by students of Istanbul Okan University. Use is permitted for learning and research purposes.</p>
          </section>
          <section>
            <h4 className="mb-2 border-l-4 border-sky pl-3 font-bold text-ink">2. User Accounts</h4>
            <p>Users are responsible for maintaining the security of their accounts. Since we leverage AI for learning, responses are generated in real-time and should be used with academic discretion.</p>
          </section>
          <section>
            <h4 className="mb-2 border-l-4 border-sky pl-3 font-bold text-ink">3. Intellectual Property</h4>
            <p>The PolyGo name, branding, and the Poly AI Companion mascot are intellectual property of the project team at Istanbul Okan University. AI-generated content during practice sessions is provided for personal learning use.</p>
          </section>
          <section>
            <h4 className="mb-2 border-l-4 border-sky pl-3 font-bold text-ink">4. Limitation of Liability</h4>
            <p>As an academic startup project, PolyGo is provided "as is". While we strive for excellence, we are not liable for any interruptions or AI inaccuracies during your learning journey.</p>
          </section>
        </div>
      )
    },
    privacy: {
      title: LEGAL_CONTENT.privacyPolicy.title,
      text: (
        <div className="space-y-6 text-muted">
          {LEGAL_CONTENT.privacyPolicy.sections.map((section, idx) => (
            <section key={idx}>
              <h4 className="mb-2 border-l-4 border-win pl-3 font-bold text-ink">{section.heading}</h4>
              <div className="whitespace-pre-line">{section.content}</div>
            </section>
          ))}
        </div>
      )
    }
  };

  const current = content[type];

  return (
    <Modal
      open={isOpen}
      title={current.title}
      onClose={onClose}
      size="lg"
      footer={<Button onClick={onClose}>Got it</Button>}
    >
      <p className="mb-6 text-sm text-muted">Last updated: {LEGAL_CONTENT.privacyPolicy.lastUpdated}</p>
      {current.text}
    </Modal>
  );
};

export default LegalModal;
