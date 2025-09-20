import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Inbox, 
  Calendar, 
  Target, 
  Play, 
  Archive, 
  Settings,
  BarChart3
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Layout({ children, activeTab, onTabChange }: LayoutProps) {
  const { state } = useApp();

  const tabs = [
    { id: 'inbox', label: 'Inbox GTD', icon: Inbox, count: state.demands.filter(d => d.status === 'inbox').length },
    { id: 'priorities', label: 'Prioridades GUT', icon: Target, count: state.demands.filter(d => ['actionable', 'scheduled'].includes(d.status)).length },
    { id: 'execution', label: 'Execução PDCA', icon: Play, count: state.demands.filter(d => d.status === 'executing').length },
    { id: 'calendar', label: 'Agenda', icon: Calendar, count: state.demands.filter(d => d.deadline && new Date(d.deadline) > new Date()).length },
    { id: 'analytics', label: 'Análises', icon: BarChart3, count: 0 },
    { id: 'archive', label: 'Arquivo', icon: Archive, count: state.demands.filter(d => ['completed', 'archived', 'reference'].includes(d.status)).length }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Sistema GTD-GUT-PDCA</h1>
              <p className="text-gray-600">Gestão Unificada de Demandas</p>
            </div>
            <button
              onClick={() => onTabChange('settings')}
              className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Settings size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon size={18} />
                  <span>{tab.label}</span>
                  {tab.count > 0 && (
                    <span className="bg-blue-100 text-blue-800 text-xs rounded-full px-2 py-0.5 min-w-[20px] text-center">
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}