import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const FinancialStatements = () => {
  const [financialData, setFinancialData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('balance-sheet');

  const API_BASE_URL = 'http://financial-dashboard-env-env.eba-3ffzqmwy.ap-south-1.elasticbeanstalk.com';

  useEffect(() => {
    fetchFinancialStatements();
  }, []);

  const fetchFinancialStatements = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/transactions/`);
      const transactions = response.data;
      
      const financialResponse = await axios.post(`${API_BASE_URL}/generate-financial-statements/`, {
        transactions: transactions
      });
      
      setFinancialData(financialResponse.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching financial statements:', error);
      toast.error('Failed to fetch financial statements');
      setLoading(false);
    }
  };

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#f59e0b'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-8 h-8 border-4 border-purple border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-300">Loading financial statements...</span>
      </div>
    );
  }

  if (!financialData) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No financial data available</p>
      </div>
    );
  }

  const tabs = [
    { id: 'balance-sheet', label: 'Balance Sheet' },
    { id: 'profit-loss', label: 'Profit & Loss' },
    { id: 'trial-balance', label: 'Trial Balance' },
    { id: 'cash-flow', label: 'Cash Flow' }
  ];

  const renderBalanceSheet = () => (
    <div className="space-y-6">
      {Object.entries(financialData.groupedBalanceSheet || {}).map(([group, accounts]) => (
        <div key={group} className="card">
          <h3 className="text-lg font-semibold text-white mb-4">{group}</h3>
          <div className="space-y-3">
            {accounts.map((account, index) => (
              <div key={index} className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
                <span className="text-white">{account.account}</span>
                <span className="text-green font-semibold">${account.amount?.toLocaleString() || '0'}</span>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );

  const renderProfitLoss = () => (
    <div className="space-y-6">
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Detailed Profit & Loss</h3>
        <div className="space-y-3">
          {financialData.detailedProfitLoss?.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
              <span className="text-white">{item.label}</span>
              <span className={`font-semibold ${item.amount >= 0 ? 'text-green' : 'text-red'}`}>
                ${Math.abs(item.amount).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderTrialBalance = () => (
    <div className="space-y-6">
      {Object.entries(financialData.groupedTrialBalance || {}).map(([group, accounts]) => (
        <div key={group} className="card">
          <h3 className="text-lg font-semibold text-white mb-4">{group}</h3>
          <div className="overflow-x-auto">
            <table className="table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Debit</th>
                  <th>Credit</th>
                </tr>
              </thead>
              <tbody>
                {accounts.map((account, index) => (
                  <tr key={index}>
                    <td className="text-white">{account.account}</td>
                    <td className="text-red">${account.debit?.toLocaleString() || '0'}</td>
                    <td className="text-green">${account.credit?.toLocaleString() || '0'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );

  const renderCashFlow = () => (
    <div className="space-y-6">
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Cash Flow Statement</h3>
        <div className="space-y-3">
          {financialData.cashFlow?.map((item, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-gray-800 rounded-lg">
              <div>
                <span className="text-white font-medium">{item.type}</span>
                <p className="text-gray-400 text-sm">{item.description}</p>
              </div>
              <span className={`font-semibold ${item.amount >= 0 ? 'text-green' : 'text-red'}`}>
                ${Math.abs(item.amount).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Cash Flow Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Cash Flow Visualization</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={financialData.cashFlow || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
              <XAxis dataKey="description" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1a1a2e', 
                  border: '1px solid #2d2d44',
                  color: '#ffffff'
                }}
              />
              <Bar dataKey="amount" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Financial Statements</h1>
      
      {/* Tab Navigation */}
      <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-purple text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="mt-6">
        {activeTab === 'balance-sheet' && renderBalanceSheet()}
        {activeTab === 'profit-loss' && renderProfitLoss()}
        {activeTab === 'trial-balance' && renderTrialBalance()}
        {activeTab === 'cash-flow' && renderCashFlow()}
      </div>
    </div>
  );
};

export default FinancialStatements;
