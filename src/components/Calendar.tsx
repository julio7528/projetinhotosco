import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Calendar as CalendarIcon, Clock, AlertTriangle } from 'lucide-react';

export default function Calendar() {
  const { state, dispatch } = useApp();
  const [selectedDate, setSelectedDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const demandsWithDeadlines = state.demands.filter(d => d.deadline);
  
  const getDemandsForDate = (date: string) => {
    return demandsWithDeadlines.filter(d => {
      if (!d.deadline) return false;
      return d.deadline.toISOString().split('T')[0] === date;
    });
  };

  const getOverdueDemands = () => {
    const now = new Date();
    return demandsWithDeadlines.filter(d => 
      d.deadline && d.deadline < now && !['completed', 'archived'].includes(d.status)
    );
  };

  const getTodayDemands = () => {
    const today = new Date().toISOString().split('T')[0];
    return getDemandsForDate(today);
  };

  const getUpcomingDemands = () => {
    const now = new Date();
    const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    
    return demandsWithDeadlines.filter(d => {
      if (!d.deadline) return false;
      return d.deadline > now && d.deadline <= nextWeek && !['completed', 'archived'].includes(d.status);
    }).sort((a, b) => (a.deadline!.getTime() - b.deadline!.getTime()));
  };

  const formatDateTime = (date: Date): string => {
    return date.toLocaleString('pt-BR');
  };

  const getStatusColor = (status: string): string => {
    const colors = {
      'inbox': 'bg-gray-100 text-gray-800',
      'actionable': 'bg-blue-100 text-blue-800',
      'scheduled': 'bg-yellow-100 text-yellow-800',
      'executing': 'bg-green-100 text-green-800',
      'delegated': 'bg-purple-100 text-purple-800',
      'completed': 'bg-gray-100 text-gray-600'
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const isOverdue = (deadline: Date): boolean => {
    return deadline < new Date();
  };

  const overdueDemands = getOverdueDemands();
  const todayDemands = getTodayDemands();
  const upcomingDemands = getUpcomingDemands();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <AlertTriangle className="text-red-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Vencidas</h3>
          </div>
          <p className="text-3xl font-bold text-red-600">{overdueDemands.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <Clock className="text-orange-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Hoje</h3>
          </div>
          <p className="text-3xl font-bold text-orange-600">{todayDemands.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <CalendarIcon className="text-blue-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Esta Semana</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">{upcomingDemands.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Overdue Demands */}
        {overdueDemands.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-red-700 mb-4 flex items-center space-x-2">
              <AlertTriangle size={20} />
              <span>Demandas Vencidas</span>
            </h3>
            <div className="space-y-3">
              {overdueDemands.map((demand) => (
                <div key={demand.id} className="border-l-4 border-red-500 pl-4 py-2 bg-red-50 rounded-r-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{demand.title}</p>
                      <p className="text-sm text-red-600">
                        Venceu em: {formatDateTime(demand.deadline!)}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(demand.status)}`}>
                      {demand.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Today's Demands */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-orange-700 mb-4 flex items-center space-x-2">
            <Clock size={20} />
            <span>Para Hoje</span>
          </h3>
          {todayDemands.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Nenhuma demanda para hoje</p>
          ) : (
            <div className="space-y-3">
              {todayDemands.map((demand) => (
                <div key={demand.id} className="border-l-4 border-orange-500 pl-4 py-2 bg-orange-50 rounded-r-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-gray-900">{demand.title}</p>
                      <p className="text-sm text-orange-600">
                        {formatDateTime(demand.deadline!)}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(demand.status)}`}>
                      {demand.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Demands */}
        <div className="bg-white rounded-lg shadow-md p-6 lg:col-span-2">
          <h3 className="text-lg font-semibold text-blue-700 mb-4 flex items-center space-x-2">
            <CalendarIcon size={20} />
            <span>Próxima Semana</span>
          </h3>
          {upcomingDemands.length === 0 ? (
            <p className="text-gray-500 text-center py-4">Nenhuma demanda para a próxima semana</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {upcomingDemands.map((demand) => (
                <div key={demand.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <p className="font-medium text-gray-900">{demand.title}</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(demand.status)}`}>
                      {demand.status}
                    </span>
                  </div>
                  <p className="text-sm text-blue-600">
                    {formatDateTime(demand.deadline!)}
                  </p>
                  {demand.gravity && demand.urgency && demand.tendency && (
                    <div className="mt-2 text-xs text-gray-500">
                      Score: {(demand.gravity * demand.urgency * demand.tendency).toFixed(0)}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Date Filter */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-4 mb-4">
          <label htmlFor="date-select" className="text-sm font-medium text-gray-700">
            Ver demandas para data específica:
          </label>
          <input
            id="date-select"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="space-y-3">
          {getDemandsForDate(selectedDate).length === 0 ? (
            <p className="text-gray-500 text-center py-4">
              Nenhuma demanda para {new Date(selectedDate + 'T00:00:00').toLocaleDateString('pt-BR')}
            </p>
          ) : (
            getDemandsForDate(selectedDate).map((demand) => (
              <div key={demand.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-gray-900">{demand.title}</p>
                    <p className="text-sm text-gray-600">
                      {formatDateTime(demand.deadline!)}
                      {isOverdue(demand.deadline!) && (
                        <span className="ml-2 text-red-600 font-medium">(Vencida)</span>
                      )}
                    </p>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(demand.status)}`}>
                    {demand.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}