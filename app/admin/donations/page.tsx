'use client';
import { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Donation {
  id: string;
  donorName: string;
  amount: number;
  purpose: string;
  date: string;
  paymentId: string;
  isAnonymous: boolean;
}

export default function DonationsPage() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState({
    startDate: '',
    endDate: '',
    enabled: false
  });
  const [showDateModal, setShowDateModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  
  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (showDateModal && !target.closest('.relative')) {
        setShowDateModal(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showDateModal]);
  
  useEffect(() => {
    fetchDonations();
  }, []);

  const fetchDonations = async () => {
    try {
      const donationsQuery = query(collection(db, 'donations'), orderBy('date', 'desc'));
      const querySnapshot = await getDocs(donationsQuery);
      const donationsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Donation[];
      setDonations(donationsData);
    } catch (error) {
      console.error('Error fetching donations:', error);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Apply purpose filter
  let filtered = filter === 'all' ? donations : donations.filter(d => d.purpose === filter);
  
  // Apply date filter if enabled
  if (dateFilter.enabled && dateFilter.startDate && dateFilter.endDate) {
    filtered = filtered.filter(d => {
      const donationDate = new Date(d.date);
      const start = new Date(dateFilter.startDate);
      const end = new Date(dateFilter.endDate);
      return donationDate >= start && donationDate <= end;
    });
  }
  
  const totalAmount = filtered.reduce((sum, d) => sum + d.amount, 0);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">💰</div>
          <p className="text-gray-600">Loading donations...</p>
        </div>
      </div>
    );
  }

  const handleExport = () => {
    // Prepare CSV data
    const headers = ['Donor Name', 'Amount', 'Purpose', 'Date', 'Payment ID', 'Anonymous'];
    const csvData = filtered.map(donation => [
      donation.isAnonymous ? 'Anonymous' : donation.donorName,
      donation.amount,
      donation.purpose,
      donation.date,
      donation.paymentId,
      donation.isAnonymous ? 'Yes' : 'No'
    ]);

    // Create CSV content
    let csvContent = headers.join(',') + '\n';
    csvData.forEach(row => {
      csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
    });

    // Add summary at the end
    csvContent += '\n';
    csvContent += `Total Donations,${filtered.length}\n`;
    csvContent += `Total Amount,$${totalAmount}\n`;
    
    if (dateFilter.enabled) {
      csvContent += `Date Range,${dateFilter.startDate} to ${dateFilter.endDate}\n`;
    }
    if (filter !== 'all') {
      csvContent += `Purpose Filter,${filter}\n`;
    }

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    // Generate filename with timestamp
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `donations-report-${timestamp}.csv`;
    
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const applyDateFilter = (start: string, end: string) => {
    setDateFilter({
      startDate: start,
      endDate: end,
      enabled: true
    });
    setShowDateModal(false);
  };

  const clearDateFilter = () => {
    setDateFilter({
      startDate: '',
      endDate: '',
      enabled: false
    });
  };

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Total Amount */}
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-green-100 text-sm font-medium">Total Amount</p>
          <p className="text-3xl font-bold mt-2">${totalAmount.toLocaleString()}</p>
          {dateFilter.enabled && (
            <p className="text-xs text-green-100 mt-2">
              📅 {dateFilter.startDate} to {dateFilter.endDate}
            </p>
          )}
        </div>

        {/* Total Donations */}
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-blue-100 text-sm font-medium">Total Donations</p>
          <p className="text-3xl font-bold mt-2">{filtered.length}</p>
          <p className="text-xs text-blue-100 mt-2">Transactions</p>
        </div>

        {/* Average Donation */}
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-purple-100 text-sm font-medium">Average Donation</p>
          <p className="text-3xl font-bold mt-2">
            ${filtered.length > 0 ? Math.round(totalAmount / filtered.length).toLocaleString() : 0}
          </p>
          <p className="text-xs text-purple-100 mt-2">Per transaction</p>
        </div>

        {/* Anonymous Donations */}
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <p className="text-orange-100 text-sm font-medium">Anonymous</p>
          <p className="text-3xl font-bold mt-2">
            {filtered.filter(d => d.isAnonymous).length}
          </p>
          <p className="text-xs text-orange-100 mt-2">Donations</p>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
        <div className="flex items-center gap-3 flex-wrap">
          <label className="text-sm font-medium text-gray-700">Filter by Purpose:</label>
          <select 
            value={filter} 
            onChange={(e) => setFilter(e.target.value)}
            style={{ color: '#111827', backgroundColor: 'white' }}
            className="border-2 border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-gray-900 transition-smooth"
          >
            <option value="all">All Purposes</option>
            <option value="General Fund">General Fund</option>
            <option value="Building Fund">Building Fund</option>
            <option value="Missions">Missions</option>
            <option value="Youth Ministry">Youth Ministry</option>
          </select>
          
          {dateFilter.enabled && (
            <button
              onClick={clearDateFilter}
              className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-smooth"
            >
              <span className="mr-1">✕</span>
              Clear Date Filter
            </button>
          )}
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <button 
              onClick={() => setShowDateModal(!showDateModal)}
              className="inline-flex items-center px-4 py-2 border-2 border-blue-300 rounded-lg shadow-sm text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 transition-smooth"
            >
              <span className="mr-2">📅</span>
              Filter by Date
              {dateFilter.enabled && (
                <span className="ml-2 px-2 py-0.5 bg-blue-600 text-white rounded-full text-xs">
                  Active
                </span>
              )}
            </button>

            {/* Date Filter Dropdown */}
            {showDateModal && (
              <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border-2 border-gray-200 z-50">
                <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-3 rounded-t-xl">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">📅</span>
                      <h3 className="text-base font-bold">Date Filter</h3>
                    </div>
                    <button
                      onClick={() => setShowDateModal(false)}
                      className="text-white hover:bg-white hover:bg-opacity-20 rounded-full p-1 transition-smooth"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
                
                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const start = formData.get('startDate') as string;
                  const end = formData.get('endDate') as string;
                  if (start && end) {
                    applyDateFilter(start, end);
                  }
                }} className="p-4 space-y-3">
                  <div>
                    <label className="flex items-center text-xs font-bold text-gray-900 mb-1.5">
                      <span className="mr-1.5">📆</span>
                      Start Date
                    </label>
                    <input
                      type="date"
                      name="startDate"
                      required
                      defaultValue={dateFilter.startDate}
                      style={{ color: '#111827', backgroundColor: 'white' }}
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth"
                    />
                  </div>

                  <div>
                    <label className="flex items-center text-xs font-bold text-gray-900 mb-1.5">
                      <span className="mr-1.5">📆</span>
                      End Date
                    </label>
                    <input
                      type="date"
                      name="endDate"
                      required
                      defaultValue={dateFilter.endDate}
                      style={{ color: '#111827', backgroundColor: 'white' }}
                      className="w-full border-2 border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-smooth"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 font-semibold text-sm transition-smooth shadow-md hover:shadow-lg"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDateModal(false)}
                      className="flex-1 bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300 font-semibold text-sm transition-smooth"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>

          <button 
            onClick={handleExport}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 transition-smooth"
          >
            <span className="mr-2">📤</span>
            Export CSV
          </button>
        </div>
      </div>

      {/* Donations Table */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Donation Records</h2>
          <p className="text-sm text-gray-600 mt-1">{filtered.length} donations found</p>
        </div>
        
        {filtered.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">💰</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No donations found</h3>
            <p className="text-gray-500">
              {dateFilter.enabled || filter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Donations will appear here once received'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Donor</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Purpose</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Payment ID</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filtered.map(donation => (
                  <tr key={donation.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mr-3 shadow-md">
                          <span className="text-white font-bold text-sm">
                            {donation.isAnonymous ? '?' : donation.donorName.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {donation.isAnonymous ? 'Anonymous Donor' : donation.donorName}
                          </div>
                          {donation.isAnonymous && (
                            <div className="text-xs text-gray-500">Identity protected</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-lg font-bold text-green-600">${donation.amount.toLocaleString()}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {donation.purpose}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{donation.date}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-gray-500 font-mono bg-gray-100 px-2 py-1 rounded">
                        {donation.paymentId}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
