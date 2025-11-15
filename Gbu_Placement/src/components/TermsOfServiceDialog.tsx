import React, { useState } from 'react';

const TermsOfServiceDialog: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-primary-foreground/80 hover:text-white text-sm transition-colors underline"
      >
        Terms of Service
      </button>
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4 text-black">Terms of Service</h2>
            <div className="mb-4 text-black" style={{ maxHeight: 300, overflowY: 'auto' }}>
              <p>These Terms of Service (“Terms”) govern the use of all digital platforms, websites, portals, and online services (“Services”) provided by Gautam Buddha University (GBU), Greater Noida, Uttar Pradesh, India. By accessing or using the Services, you acknowledge that you have read, understood, and agree to be bound by these Terms, as well as applicable laws and University regulations.</p>
              <br />
              <strong>1. Acceptance of Terms</strong>
              <p>Use of the Services constitutes acceptance of these Terms. If you do not agree to these Terms, you must refrain from accessing or using the Services.</p>
              <br />
              <strong>2. Eligibility and Access</strong>
              <ul className="list-disc ml-6">
                <li>Access to Services is restricted to GBU students, faculty, staff, alumni, authorized recruiters, and approved visitors.</li>
                <li>Users are required to provide accurate, complete, and up-to-date information during registration and usage.</li>
                <li>The University reserves the right to verify user credentials and deny access if eligibility conditions are not met.</li>
              </ul>
              <br />
              <strong>3. Permitted Use</strong>
              <p>Users shall utilize the Services solely for legitimate academic, administrative, or professional purposes. Prohibited actions include, but are not limited to:</p>
              <ul className="list-disc ml-6">
                <li>Unauthorized access, hacking, or interference with University systems.</li>
                <li>Transmission or posting of unlawful, offensive, or harmful content.</li>
                <li>Misrepresentation of identity or impersonation of another user.</li>
                <li>Commercial exploitation of Services without prior authorization.</li>
              </ul>
              <br />
              <strong>4. User Responsibilities</strong>
              <ul className="list-disc ml-6">
                <li>Users are responsible for maintaining the confidentiality of login credentials.</li>
                <li>Any activity carried out through an account shall be deemed the responsibility of the account holder.</li>
                <li>Users shall promptly notify the University in case of unauthorized access or misuse.</li>
                <li>Information submitted (personal, academic, or professional) must be truthful, accurate, and not misleading.</li>
              </ul>
              <br />
              <strong>5. University Rights</strong>
              <ul className="list-disc ml-6">
                <li>GBU reserves the right, at its sole discretion, to:</li>
                <li>Suspend, restrict, or terminate user access in case of violations.</li>
                <li>Monitor user activity to ensure compliance with University policies.</li>
                <li>Modify, update, or discontinue Services without prior notice.</li>
              </ul>
              <br />
              <strong>6. Placement and Recruiter Services</strong>
              <ul className="list-disc ml-6">
                <li>Students availing placement facilities must provide correct academic and personal information.</li>
                <li>Recruiters shall use student data strictly for recruitment-related purposes.</li>
                <li>GBU does not guarantee employment, internships, or recruitment outcomes, and bears no responsibility for third-party recruiter policies.</li>
              </ul>
              <br />
              <strong>7. Intellectual Property Rights</strong>
              <p>All content on University platforms, including but not limited to text, graphics, designs, software, and logos, is the property of GBU unless otherwise indicated. Unauthorized use, duplication, modification, or distribution is strictly prohibited.</p>
              <br />
              <strong>8. Limitation of Liability</strong>
              <ul className="list-disc ml-6">
                <li>GBU shall not be held liable for:</li>
                <li>Loss, damage, or disruption caused by technical failures or system unavailability.</li>
                <li>Accuracy, reliability, or outcomes of information provided by third parties.</li>
                <li>Recruitment results, offers, or external opportunities accessed via University platforms.</li>
              </ul>
              <br />
              <strong>9. Privacy and Data Protection</strong>
              <p>The collection and use of personal data are governed by the University’s Privacy Policy, which forms an integral part of these Terms.</p>
              <br />
              <strong>10. Amendments</strong>
              <p>GBU reserves the right to amend, update, or revise these Terms at any time. Revised Terms shall be published on the official University website and shall be effective from the date of publication.</p>
              <br />
              <strong>11. Governing Law and Jurisdiction</strong>
              <p>These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the competent courts at Gautam Buddha Nagar, Uttar Pradesh.</p>
              <br />
              <strong>12. Contact Information</strong>
              <p>For any queries or concerns regarding these Terms, please contact:</p>
              <p>Gautam Buddha University<br />
              Greater Noida, Uttar Pradesh, India<br />
              Email: info@gbu.ac.in <br />
              Phone: 0120-2344200</p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default TermsOfServiceDialog;