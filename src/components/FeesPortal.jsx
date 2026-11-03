import React from 'react';
import '../assets/styles/fees-portal.css';
import UnderDevelopment from './UnderDevelopment.jsx';

const MOCK_HISTORY = [
  { id: 'TXN-901', date: '2026-05-10', item: 'Tuition Fee (Final)', amount: 50000, status: 'Completed' },
  { id: 'TXN-882', date: '2026-04-15', item: 'Library Subscription', amount: 5000, status: 'Completed' },
  { id: 'TXN-765', date: '2026-02-12', item: 'Tuition Fee (Part)', amount: 100000, status: 'Completed' },
  { id: 'TXN-654', date: '2026-01-05', item: 'Lab Equipment Fee', amount: 15000, status: 'Completed' },
  { id: 'TXN-543', date: '2025-12-20', item: 'Sports Levy', amount: 2500, status: 'Completed' },
];

export default function FeesPortal({ onGoBack }) {
  void MOCK_HISTORY;

  return <UnderDevelopment section="Fees" onGoBack={onGoBack} />;
}