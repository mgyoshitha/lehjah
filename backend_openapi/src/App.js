import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Dashboard from './components/Dashboard';
import BankTransactions from './components/BankTransactions';
import Invoices from './components/Invoices';
import Bills from './components/Bills';
import Inventory from './components/Inventory';
import ItemRestocks from './components/ItemRestocks';
import ManualJournals from './components/ManualJournals';
import GeneralLedgers from './components/GeneralLedgers';
import GeneralEntries from './components/GeneralEntries';
import FinancialStatements from './components/FinancialStatements';
import AnnualReport from './components/AnnualReport';
import Navigation from './components/Navigation';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-darker">
        <Navigation />
        <div className="p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/bank-transactions" element={<BankTransactions />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/inventory" element={<Inventory />} />
            <Route path="/item-restocks" element={<ItemRestocks />} />
            <Route path="/manual-journals" element={<ManualJournals />} />
            <Route path="/general-ledgers" element={<GeneralLedgers />} />
            <Route path="/general-entries" element={<GeneralEntries />} />
            <Route path="/financial-statements" element={<FinancialStatements />} />
            <Route path="/annual-report" element={<AnnualReport />} />
          </Routes>
        </div>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#1a1a2e',
              color: '#ffffff',
              border: '1px solid #2d2d44',
            },
          }}
        />
      </div>
    </Router>
  );
}

export default App;
