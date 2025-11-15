import React, { useState } from 'react';

const PrivacyPolicyDialog: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-blue-600 underline"
      >
        Privacy Policy
      </button>
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4 text-black">Privacy Policy</h2>
            <div className="mb-4 text-black" style={{ maxHeight: 300, overflowY: 'auto' }}>
              <p>
                Gautam Buddha University (GBU) is committed to protecting the privacy of all students, faculty, staff, recruiters, alumni, and visitors who interact with our services. This Privacy Policy explains how we collect, use, store, and protect your information when you access our website, portals, or any other digital platforms managed by the University.
              </p>
              <br />
              <strong>1. Information We Collect</strong>
              <ul className="list-disc ml-6">
                <li><strong>Personal Information:</strong> Name, student ID, email address, phone number, date of birth, gender, and address.</li>
                <li><strong>Academic Information:</strong> Course details, grades, attendance records, achievements, and eligibility for placements.</li>
                <li><strong>Recruitment Information:</strong> Resumes, application details, and interview schedules.</li>
                <li><strong>Technical Information:</strong> IP address, browser type, device details, cookies, and usage data when accessing University portals.</li>
              </ul>
              <br />
              <strong>2. How We Use Your Information</strong>
              <ul className="list-disc ml-6">
                <li>Managing academic records and examinations.</li>
                <li>Providing placement and career-related opportunities.</li>
                <li>Sending important notifications via email, SMS, or university portals.</li>
                <li>Ensuring the security and proper functioning of University systems.</li>
                <li>Fulfilling legal and regulatory requirements.</li>
              </ul>
              <br />
              <strong>3. Information Sharing</strong>
              <ul className="list-disc ml-6">
                <li>GBU does not sell or rent your personal data. Information may be shared only with:</li>
                <li>Authorized University Staff for academic and administrative purposes.</li>
                <li>Recruiters/Companies (with student consent) for placement and internship processes.</li>
                <li>Government Authorities when required by law.</li>
              </ul>
              <br />
              <strong>4. Data Security</strong>
              <p>We implement strict technical and organizational measures to safeguard your information against unauthorized access, loss, misuse, or alteration. However, please note that no electronic storage or transmission method is 100% secure.</p>
              <br />
              <strong>5. Cookies & Tracking Technologies</strong>
              <p>Our website/portals may use cookies and similar tools to enhance user experience and analyze traffic. You can manage cookie preferences in your browser settings.</p>
              <br />
              <strong>6. Your Rights</strong>
              <ul className="list-disc ml-6">
                <li>Access, update, or correct your personal data.</li>
                <li>Request deletion of your personal information, subject to legal and academic obligations.</li>
                <li>Opt-out of non-essential communications.</li>
                <li>Requests can be submitted to the University’s IT/Administration Department.</li>
              </ul>
              <br />
              <strong>7. Third-Party Links</strong>
              <p>Our website may contain links to external websites. GBU is not responsible for the privacy practices or content of third-party sites.</p>
              <br />
              <strong>8. Changes to This Policy</strong>
              <p>GBU reserves the right to update this Privacy Policy from time to time. Changes will be posted on the official website with the updated effective date.</p>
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

export default PrivacyPolicyDialog;