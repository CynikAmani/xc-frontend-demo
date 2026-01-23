'use client';

import { useState } from 'react';
import SavingsApplicationsList from './displayApplications';
import SavingsForm from './applicationForm';
import { FilePlus } from 'lucide-react';

export default function SavingsApplicationsManager() {
  const [view, setView] = useState('list');
  const [editingApplication, setEditingApplication] = useState(null);

  const handleEdit = (application) => {
    setEditingApplication(application);
    setView('form');
  };

  const handleFormClose = () => {
    setView('list');
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {view === 'list' ? (
        <div>
          <div className="flex justify-end mb-4">
            <button
              onClick={() => setView('form')}
              className="px-4 py-2 bg-amber-600/20 dark:bg-amber-500/30 text-amber-700 dark:text-amber-400 rounded flex items-center gap-2"
            >
              <FilePlus className="w-5 h-5" />
              Apply to Save
            </button>
          </div>
          <SavingsApplicationsList onEdit={handleEdit} />
        </div>
      ) : (
        <SavingsForm 
          application={editingApplication} 
          onClose={handleFormClose} 
        />
      )}
    </div>
  );
}