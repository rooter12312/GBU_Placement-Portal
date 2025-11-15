import React, { useState } from 'react';

const ContactSupportDialog: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-primary-foreground/80 hover:text-white text-sm transition-colors underline"
      >
        Contact Support
      </button>
      {open && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg max-w-lg w-full">
            <h2 className="text-xl font-bold mb-4 text-black">Contact Support</h2>
            <div className="mb-4 text-black" style={{ maxHeight: 300, overflowY: 'auto' }}>
              <p>Gautam Buddha University<br />
              Opp.Yamuna Expressway<br />
              Greater NOIDA<br />
              Gautam Budh Nagar<br />
              Uttar Pradesh-201312 (INDIA)<br />
              <br />
              Phone No.: 0120-2344200<br />
              <span className="text-xs">(During office hours 9.30 am-5.30 pm)</span>
              </p>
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

export default ContactSupportDialog;