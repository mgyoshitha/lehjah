import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import DocumentUpload from './DocumentUpload';
import DocumentTable from './DocumentTable';
import RecentActivity from './RecentActivity';

const Dashboard = () => {
  const [dashboardData, setDashboardData] = useState({
    cashBalance: 0,
    revenue: 0,
    expenses: 0,
    netBurn: 0
  });
  const [transactions, setTransactions] = useState([]); // Only current session documents

  const API_BASE_URL = 'http://financial-dashboard-env-env.eba-3ffzqmwy.ap-south-1.elasticbeanstalk.com';

  useEffect(() => {
    fetchDashboardData();
    // Don't fetch transactions on mount - start with empty list
    // fetchTransactions();
  }, []);

  // Debug: Monitor transactions state changes
  useEffect(() => {
    // Removed debug logging for cleaner code
  }, [transactions]);

  const fetchDashboardData = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/dashboard-summary/`);
      setDashboardData(response.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      toast.error('Failed to fetch dashboard data');
    }
  };

  const handleDocumentUploaded = (newDocument) => {
    // Add the new document to the current session instead of fetching from backend
    if (newDocument) {
      setTransactions(prev => [...prev, newDocument]);
    }
  };

  const handleDocumentDeleted = (transactionId) => {
    // Remove document from current session
    setTransactions(prev => prev.filter(doc => doc.id !== transactionId));
  };

  const handleResetData = async () => {
    try {
      await axios.post(`${API_BASE_URL}/reset-data/`);
      setTransactions([]); // Clear current session transactions
      setDashboardData({
        cashBalance: 0,
        revenue: 0,
        expenses: 0,
        netBurn: 0
      });
      toast.success('Data reset successfully');
    } catch (error) {
      console.error('Error resetting data:', error);
      toast.error('Failed to reset data');
    }
  };

  // Prepare chart data
  const cashFlowData = [
    {
      month: '2025-08',
      inflow: dashboardData.revenue,
      outflow: dashboardData.expenses,
      net: dashboardData.revenue - dashboardData.expenses
    }
  ];

  const monthlyComparisonData = [
    {
      month: '2025-08',
      inflow: dashboardData.revenue,
      outflow: dashboardData.expenses
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header with Reset Data button */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Dashboard</h1>
        <button
          onClick={handleResetData}
          className="btn btn-secondary"
        >
          Reset Data
        </button>
      </div>

      {/* Financial Metrics - Single Line Layout */}
      <div className="flex gap-4 w-full">
        <div className="card flex-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium">Cash Balance</h3>
              <p className="text-2xl font-bold text-white">${dashboardData.cashBalance.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="card flex-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-green rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium">Revenue</h3>
              <p className="text-2xl font-bold text-green">${dashboardData.revenue.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="card flex-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium">Expenses</h3>
              <p className="text-2xl font-bold text-red">${dashboardData.expenses.toLocaleString()}</p>
            </div>
          </div>
        </div>
        
        <div className="card flex-1">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-red rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </div>
            <div>
              <h3 className="text-gray-400 text-sm font-medium">Net Burn</h3>
              <p className="text-2xl font-bold text-blue">${dashboardData.netBurn.toLocaleString()}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Last Updated */}
      <div className="text-right">
        <p className="text-gray-400 text-sm">
          Last updated: {new Date().toLocaleDateString('en-GB')}
        </p>
      </div>

      {/* Main Content - Documents AI on left, Charts on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Documents AI Section - Takes 2/3 of the space */}
        <div className="lg:col-span-2 space-y-6">
          {/* Documents AI Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <span className="text-gray-400 text-sm">AI-Powered Document Analysis</span>
            </div>
          </div>

          {/* AI Accounting Assistant Card */}
          <div className="bg-gradient-to-b from-purple-600 to-purple-500 rounded-lg p-6 text-white">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold">AI Accounting Assistant</h3>
            </div>
            <p className="text-white/90 mb-6">
              Let our AI help you categorize transactions, reconcile accounts, and generate insights from your financial data.
            </p>
            <button className="bg-white/20 hover:bg-white/30 text-white px-6 py-3 rounded-lg font-medium transition-colors">
              Start AI Analysis
            </button>
          </div>

          {/* Upload Area - Two Panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Choose Files Panel */}
            <DocumentUpload onDocumentUploaded={handleDocumentUploaded} />

            {/* Import from Base Company Panel */}
            <div className="card">
              <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center">
                <svg className="w-12 h-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <p className="text-base font-medium text-white mb-2">
                  Load documents from your base company system
                </p>
                <button 
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 mx-auto"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <span>Import Documents</span>
                </button>
              </div>
            </div>
          </div>

          {/* Documents List */}
          <DocumentTable 
            transactions={transactions} 
            onDocumentDeleted={handleDocumentDeleted}
          />
        </div>

        {/* Charts Section - Takes 1/3 of the space */}
        <div className="space-y-6">
          {/* Cash Flow Chart */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Cash Flow Trend</h3>
            <div className="chart-container">
              <LineChart width={300} height={300} data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#3c335b',
                    border: '1px solid #4a416a',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{color: '#e2e8f0', fontSize: '10px'}}/>
                <Line type="monotone" dataKey="inflow" stroke="#4ade80" strokeWidth={2} name="Inflow" />
                <Line type="monotone" dataKey="outflow" stroke="#f87171" strokeWidth={2} name="Outflow" />
                <Line type="monotone" dataKey="net" stroke="#60a5fa" strokeWidth={2} name="Net" />
              </LineChart>
            </div>
          </div>

          {/* Monthly Comparison */}
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-white mb-3">Monthly Comparison</h3>
            <div className="chart-container">
              <BarChart width={300} height={300} data={cashFlowData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={10} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#3c335b',
                    border: '1px solid #4a416a',
                    borderRadius: '8px',
                    color: '#e2e8f0',
                    fontSize: '12px'
                  }}
                />
                <Legend wrapperStyle={{color: '#e2e8f0', fontSize: '10px'}}/>
                <Bar dataKey="inflow" fill="#4ade80" name="Inflow" radius={[2, 2, 0, 0]} />
                <Bar dataKey="outflow" fill="#f87171" name="Outflow" radius={[2, 2, 0, 0]} />
              </BarChart>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {transactions && transactions.length > 0 ? (
              transactions.slice(0, 5).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-4 bg-gray-700/50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-400" />
                    <div>
                      <p className="font-medium text-white">{transaction.name || 'Document'}</p>
                      <p className="text-sm text-gray-400">{new Date(transaction.uploadedAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="font-semibold text-blue-400"> 
                    ${transaction.amount?.toLocaleString() || '0'}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400">No recent activity</p>
                <p className="text-gray-500 text-sm mt-1">Upload documents to see activity</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
