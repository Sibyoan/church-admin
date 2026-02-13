'use client';
import { useAdmin } from '@/lib/context/AdminContext';
import { useState } from 'react';

export default function SettingsPage() {
  const { settings, updateSettings } = useAdmin();
  const [localSettings, setLocalSettings] = useState(settings);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    updateSettings(localSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-4xl">
      {saved && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-lg flex items-center animate-fade-in">
          <span className="mr-2">✅</span>
          Settings saved successfully!
        </div>
      )}

      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-white">
          <h3 className="text-lg font-semibold text-gray-900">Church Information</h3>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Church Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Church Name</label>
            <input
              type="text"
              value={localSettings.churchName}
              onChange={(e) => setLocalSettings({...localSettings, churchName: e.target.value})}
              className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
            <input
              type="text"
              value={localSettings.address}
              onChange={(e) => setLocalSettings({...localSettings, address: e.target.value})}
              className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Contact Info */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone</label>
              <input
                type="text"
                value={localSettings.phone}
                onChange={(e) => setLocalSettings({...localSettings, phone: e.target.value})}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
              <input
                type="email"
                value={localSettings.email}
                onChange={(e) => setLocalSettings({...localSettings, email: e.target.value})}
                className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Donation Purposes */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">Donation Purposes</label>
            <div className="space-y-2">
              {localSettings.donationPurposes.map((purpose, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-sm">
                    {index + 1}
                  </span>
                  <input
                    type="text"
                    value={purpose}
                    onChange={(e) => {
                      const newPurposes = [...localSettings.donationPurposes];
                      newPurposes[index] = e.target.value;
                      setLocalSettings({...localSettings, donationPurposes: newPurposes});
                    }}
                    className="flex-1 border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Footer Content */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Footer Content</label>
            <textarea
              value={localSettings.footerContent}
              onChange={(e) => setLocalSettings({...localSettings, footerContent: e.target.value})}
              rows={3}
              className="w-full border border-gray-300 rounded-lg shadow-sm py-2 px-4 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Save Button */}
          <div className="pt-4 border-t border-gray-200">
            <button 
              onClick={handleSave}
              className="inline-flex items-center justify-center py-3 px-6 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <span className="mr-2">💾</span>
              Save Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
