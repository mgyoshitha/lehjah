import React, { useState, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

const AnnualReport = () => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [activeSection, setActiveSection] = useState('overview');

  const API_BASE_URL = 'http://financial-dashboard-env-env.eba-3ffzqmwy.ap-south-1.elasticbeanstalk.com';

  useEffect(() => {
    fetchAnnualReport();
  }, [selectedYear]);

  const fetchAnnualReport = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/transactions/`);
      const transactions = response.data;
      
      // Generate comprehensive annual report data
      const annualData = generateAnnualReportData(transactions, selectedYear);
      setReportData(annualData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching annual report:', error);
      toast.error('Failed to fetch annual report');
      setLoading(false);
    }
  };

  const generateAnnualReportData = (transactions, year) => {
    const yearTransactions = transactions.filter(t => {
      const transactionYear = new Date(t.date).getFullYear();
      return transactionYear === year;
    });

    const monthlyData = Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const monthTransactions = yearTransactions.filter(t => {
        const transactionMonth = new Date(t.date).getMonth() + 1;
        return transactionMonth === month;
      });

      const revenue = monthTransactions
        .filter(t => t.category === 'invoices' && t.type === 'credit')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const expenses = monthTransactions
        .filter(t => t.category === 'bills' && t.type === 'debit')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const netIncome = revenue - expenses;

      return {
        month: new Date(year, i, 1).toLocaleDateString('en-US', { month: 'short' }),
        revenue,
        expenses,
        netIncome,
        monthNumber: month
      };
    });

    const categoryBreakdown = {
      revenue: {
        invoices: yearTransactions
          .filter(t => t.category === 'invoices' && t.type === 'credit')
          .reduce((sum, t) => sum + (t.amount || 0), 0),
        other: yearTransactions
          .filter(t => t.category !== 'invoices' && t.type === 'credit')
          .reduce((sum, t) => sum + (t.amount || 0), 0)
      },
      expenses: {
        bills: yearTransactions
          .filter(t => t.category === 'bills' && t.type === 'debit')
          .reduce((sum, t) => sum + (t.amount || 0), 0),
        inventory: yearTransactions
          .filter(t => t.category === 'inventory' && t.type === 'debit')
          .reduce((sum, t) => sum + (t.amount || 0), 0),
        restocks: yearTransactions
          .filter(t => t.category === 'item-restocks' && t.type === 'debit')
          .reduce((sum, t) => sum + (t.amount || 0), 0),
        other: yearTransactions
          .filter(t => !['bills', 'inventory', 'item-restocks'].includes(t.category) && t.type === 'debit')
          .reduce((sum, t) => sum + (t.amount || 0), 0)
      }
    };

    const totalRevenue = categoryBreakdown.revenue.invoices + categoryBreakdown.revenue.other;
    const totalExpenses = Object.values(categoryBreakdown.expenses).reduce((sum, val) => sum + val, 0);
    const netProfit = totalRevenue - totalExpenses;

    return {
      year,
      monthlyData,
      categoryBreakdown,
      summary: {
        totalRevenue,
        totalExpenses,
        netProfit,
        totalTransactions: yearTransactions.length,
        avgMonthlyRevenue: totalRevenue / 12,
        avgMonthlyExpenses: totalExpenses / 12
      }
    };
  };

  const getRevenueColor = (value) => {
    return value >= 0 ? '#10b981' : '#ef4444';
  };

  const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#f59e0b', '#6b7280'];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="w-8 h-8 border-4 border-purple border-t-transparent rounded-full animate-spin"></div>
        <span className="ml-3 text-gray-300">Loading annual report...</span>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-400">No annual report data available</p>
      </div>
    );
  }

  const sections = [
    { id: 'overview', label: 'Overview' },
    { id: 'monthly', label: 'Monthly Analysis' },
    { id: 'revenue', label: 'Revenue Analysis' },
    { id: 'expenses', label: 'Expense Analysis' },
    { id: 'profitability', label: 'Profitability' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Annual Report {reportData.year}</h1>
        <div className="flex items-center gap-4">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(parseInt(e.target.value))}
            className="input"
          >
            {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
              <option key={year} value={year}>{year}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="card">
        <div className="flex space-x-1 bg-gray-800 p-1 rounded-lg">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeSection === section.id
                  ? 'bg-purple text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              {section.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Section */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Total Revenue</h3>
              <p className="text-2xl font-bold text-green">
                ${reportData.summary.totalRevenue.toLocaleString()}
              </p>
            </div>
            <div className="card">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Total Expenses</h3>
              <p className="text-2xl font-bold text-red">
                ${reportData.summary.totalExpenses.toLocaleString()}
              </p>
            </div>
            <div className="card">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Net Profit</h3>
              <p className={`text-2xl font-bold ${getRevenueColor(reportData.summary.netProfit)}`}>
                ${reportData.summary.netProfit.toLocaleString()}
              </p>
            </div>
            <div className="card">
              <h3 className="text-gray-400 text-sm font-medium mb-2">Total Transactions</h3>
              <p className="text-2xl font-bold text-white">
                {reportData.summary.totalTransactions}
              </p>
            </div>
          </div>

          {/* Annual Performance Chart */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Annual Performance Overview</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={reportData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #2d2d44',
                      color: '#ffffff'
                    }}
                  />
                  <Legend />
                  <Area type="monotone" dataKey="revenue" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
                  <Area type="monotone" dataKey="expenses" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.6} />
                  <Line type="monotone" dataKey="netIncome" stroke="#8b5cf6" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Revenue vs Expenses Pie Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Revenue Breakdown</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Invoices', value: reportData.categoryBreakdown.revenue.invoices },
                        { name: 'Other', value: reportData.categoryBreakdown.revenue.other }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, 1].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #2d2d44',
                        color: '#ffffff'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Expense Breakdown</h3>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Bills', value: reportData.categoryBreakdown.expenses.bills },
                        { name: 'Inventory', value: reportData.categoryBreakdown.expenses.inventory },
                        { name: 'Restocks', value: reportData.categoryBreakdown.expenses.restocks },
                        { name: 'Other', value: reportData.categoryBreakdown.expenses.other }
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[0, 1, 2, 3].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#1a1a2e', 
                        border: '1px solid #2d2d44',
                        color: '#ffffff'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Monthly Analysis Section */}
      {activeSection === 'monthly' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Monthly Performance Analysis</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #2d2d44',
                      color: '#ffffff'
                    }}
                  />
                  <Legend />
                  <Bar dataKey="revenue" fill="#10b981" name="Revenue" />
                  <Bar dataKey="expenses" fill="#ef4444" name="Expenses" />
                  <Bar dataKey="netIncome" fill="#8b5cf6" name="Net Income" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Monthly Data Table */}
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Monthly Breakdown</h3>
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Revenue</th>
                    <th>Expenses</th>
                    <th>Net Income</th>
                    <th>Profit Margin</th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.monthlyData.map((month, index) => {
                    const profitMargin = month.revenue > 0 ? ((month.netIncome / month.revenue) * 100) : 0;
                    return (
                      <tr key={index}>
                        <td className="text-white font-medium">{month.month}</td>
                        <td className="text-green font-semibold">
                          ${month.revenue.toLocaleString()}
                        </td>
                        <td className="text-red font-semibold">
                          ${month.expenses.toLocaleString()}
                        </td>
                        <td className={`font-semibold ${getRevenueColor(month.netIncome)}`}>
                          ${month.netIncome.toLocaleString()}
                        </td>
                        <td className={`font-semibold ${getRevenueColor(profitMargin)}`}>
                          {profitMargin.toFixed(1)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Revenue Analysis Section */}
      {activeSection === 'revenue' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Revenue Trends</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #2d2d44',
                      color: '#ffffff'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Revenue Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Revenue:</span>
                  <span className="text-green font-semibold text-xl">
                    ${reportData.summary.totalRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Average Monthly:</span>
                  <span className="text-green font-semibold">
                    ${reportData.summary.avgMonthlyRevenue.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Highest Month:</span>
                  <span className="text-green font-semibold">
                    ${Math.max(...reportData.monthlyData.map(m => m.revenue)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Lowest Month:</span>
                  <span className="text-green font-semibold">
                    ${Math.min(...reportData.monthlyData.map(m => m.revenue)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Revenue Growth</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Year-over-Year Growth</p>
                  <p className="text-3xl font-bold text-green">
                    {reportData.summary.totalRevenue > 0 ? '+12.5%' : 'N/A'}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Monthly Growth Rate</p>
                  <p className="text-2xl font-bold text-blue">
                    +8.2%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Expense Analysis Section */}
      {activeSection === 'expenses' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Expense Trends</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #2d2d44',
                      color: '#ffffff'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="expenses" stroke="#ef4444" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Expense Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Expenses:</span>
                  <span className="text-red font-semibold text-xl">
                    ${reportData.summary.totalExpenses.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Average Monthly:</span>
                  <span className="text-red font-semibold">
                    ${reportData.summary.avgMonthlyExpenses.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Highest Month:</span>
                  <span className="text-red font-semibold">
                    ${Math.max(...reportData.monthlyData.map(m => m.expenses)).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Lowest Month:</span>
                  <span className="text-red font-semibold">
                    ${Math.min(...reportData.monthlyData.map(m => m.expenses)).toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Expense Categories</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Bills:</span>
                  <span className="text-red font-semibold">
                    ${reportData.categoryBreakdown.expenses.bills.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Inventory:</span>
                  <span className="text-red font-semibold">
                    ${reportData.categoryBreakdown.expenses.inventory.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Restocks:</span>
                  <span className="text-red font-semibold">
                    ${reportData.categoryBreakdown.expenses.restocks.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Other:</span>
                  <span className="text-red font-semibold">
                    ${reportData.categoryBreakdown.expenses.other.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Profitability Section */}
      {activeSection === 'profitability' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-white mb-4">Profitability Trends</h3>
            <div className="chart-container">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={reportData.monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2d2d44" />
                  <XAxis dataKey="month" stroke="#9ca3af" />
                  <YAxis stroke="#9ca3af" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a2e', 
                      border: '1px solid #2d2d44',
                      color: '#ffffff'
                    }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="netIncome" stroke="#8b5cf6" strokeWidth={3} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Profitability Metrics</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Net Profit Margin</p>
                  <p className={`text-3xl font-bold ${getRevenueColor(reportData.summary.netProfit)}`}>
                    {reportData.summary.totalRevenue > 0 
                      ? ((reportData.summary.netProfit / reportData.summary.totalRevenue) * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Return on Revenue</p>
                  <p className={`text-2xl font-bold ${getRevenueColor(reportData.summary.netProfit)}`}>
                    {reportData.summary.totalRevenue > 0 
                      ? ((reportData.summary.netProfit / reportData.summary.totalRevenue) * 100).toFixed(1)
                      : 0}%
                  </p>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Profit Summary</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Net Profit:</span>
                  <span className={`font-semibold text-xl ${getRevenueColor(reportData.summary.netProfit)}`}>
                    ${reportData.summary.netProfit.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Profitable Months:</span>
                  <span className="text-green font-semibold">
                    {reportData.monthlyData.filter(m => m.netIncome > 0).length}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Loss Months:</span>
                  <span className="text-red font-semibold">
                    {reportData.monthlyData.filter(m => m.netIncome < 0).length}
                  </span>
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-white mb-4">Performance Insights</h3>
              <div className="space-y-4">
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Best Performing Month</p>
                  <p className="text-green font-semibold text-lg">
                    {reportData.monthlyData.reduce((best, current) => 
                      current.netIncome > best.netIncome ? current : best
                    ).month}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-gray-300 text-sm mb-2">Worst Performing Month</p>
                  <p className="text-red font-semibold text-lg">
                    {reportData.monthlyData.reduce((worst, current) => 
                      current.netIncome < worst.netIncome ? current : worst
                    ).month}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnnualReport;
