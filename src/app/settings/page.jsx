import Sidebar from '../../components/Sidebar';
import { getCurrentUser } from '../../lib/getCurrentUser';
import React from 'react';

export default async function Settings() {
  const user = await getCurrentUser();
 

  return (
    <div className='min-h-screen bg-gray-50'>
      <Sidebar currentPath="/settings" />

      <main className="ml-64 p-8">

         {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-gray-900">Settings</h2>
          <p className="text-sm text-gray-500">
            Manage your account settings and preferences
          </p>
        </div>

      <div className="max-w-6xl">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold mb-4">Account Settings</h2>

         
        </div>
      </div>
      </main>
    </div>
  );
}
