import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Layout from './components/Layout';
import GTDInbox from './components/GTDInbox';
import GUTPriorities from './components/GUTPriorities';
import PDCAExecution from './components/PDCAExecution';
import Calendar from './components/Calendar';
import Analytics from './components/Analytics';
import Archive from './components/Archive';
import Settings from './components/Settings';

function AppContent() {
  const [activeTab, setActiveTab] = useState('inbox');

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'inbox':
        return <GTDInbox />;
      case 'priorities':
        return <GUTPriorities />;
      case 'execution':
        return <PDCAExecution />;
      case 'calendar':
        return <Calendar />;
      case 'analytics':
        return <Analytics />;
      case 'archive':
        return <Archive />;
      case 'settings':
        return <Settings />;
      default:
        return <GTDInbox />;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={setActiveTab}>
      {renderActiveTab()}
    </Layout>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;