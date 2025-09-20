import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart3, TrendingUp, Clock, CheckCircle, Archive } from 'lucide-react';

export default function Analytics() {
  const { state } = useApp();

  const getStatusCounts = () => {
    const counts: Record<string, number> = {};
    state.demands.forEach(demand => {
      counts[demand.status] = (counts[demand.status] || 0) + 1;
    });
    return counts;
  };

  const getCompletedDemands = () => {
    return state.demands.filter(d => d.status === 'completed');
  };

  const getAverageCompletionTime = () => {
    const completed = getCompletedDemands();
    if (completed.length === 0) return 0;

    const totalTime = completed.reduce((sum, demand) => {
      const start = demand.createdAt.getTime();
      const end = demand.updatedAt.getTime();
      return sum + (end - start);
    }, 0);

    return totalTime / completed.length;
  };

  const getScoreDistribution = () => {
    const demandsByScore = state.demands.filter(d => 
      d.gravity && d.urgency && d.tendency && ['actionable', 'scheduled', 'executing'].includes(d.status)
    );

    const high = demandsByScore.filter(d => (d.gravity! * d.urgency! * d.tendency!) > 500).length;
    const medium = demandsByScore.filter(d => {
      const score = d.gravity! * d.urgency! * d.tendency!;
      return score > 100 && score <= 500;
    }).length;
    const low = demandsByScore.filter(d => (d.gravity! * d.urgency! * d.tendency!) <= 100).length;

    return { high, medium, low };
  };

  const getLearnings = () => {
    return state.demands
      .filter(d => d.pdcaData?.learnings)
      .map(d => ({
        title: d.title,
        learning: d.pdcaData!.learnings!,
        completedAt: d.updatedAt
      }))
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime());
  };

  const statusCounts = getStatusCounts();
  const completedDemands = getCompletedDemands();
  const avgCompletionTime = getAverageCompletionTime();
  const scoreDistribution = getScoreDistribution();
  const learnings = getLearnings();

  const formatDuration = (ms: number): string => {
    const days = Math.floor(ms / (1000 * 60 * 60 * 24));
    const hours = Math.floor((ms % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    
    if (days > 0) return `${days} dias`;
    return `${hours} horas`;
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      'inbox': 'Inbox',
      'actionable': 'Acionáveis',
      'scheduled': 'Agendadas',
      'executing': 'Em Execução',
      'delegated': 'Delegadas',
      'completed': 'Concluídas',
      'archived': 'Arquivadas',
      'reference': 'Referências',
      'future': 'Futuras'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      'inbox': 'bg-gray-500',
      'actionable': 'bg-blue-500',
      'scheduled': 'bg-yellow-500',
      'executing': 'bg-green-500',
      'delegated': 'bg-purple-500',
      'completed': 'bg-gray-600',
      'archived': 'bg-gray-400',
      'reference': 'bg-indigo-500',
      'future': 'bg-teal-500'
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <BarChart3 className="text-blue-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Total</h3>
          </div>
          <p className="text-3xl font-bold text-blue-600">{state.demands.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <CheckCircle className="text-green-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Concluídas</h3>
          </div>
          <p className="text-3xl font-bold text-green-600">{completedDemands.length}</p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <Clock className="text-orange-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Tempo Médio</h3>
          </div>
          <p className="text-2xl font-bold text-orange-600">
            {avgCompletionTime > 0 ? formatDuration(avgCompletionTime) : '-'}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center space-x-3 mb-2">
            <TrendingUp className="text-purple-500" size={24} />
            <h3 className="text-lg font-semibold text-gray-900">Taxa Conclusão</h3>
          </div>
          <p className="text-3xl font-bold text-purple-600">
            {state.demands.length > 0 
              ? Math.round((completedDemands.length / state.demands.length) * 100)
              : 0}%
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Status</h3>
          <div className="space-y-3">
            {Object.entries(statusCounts)
              .sort(([,a], [,b]) => b - a)
              .map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(status)}`}></div>
                    <span className="text-gray-700">{getStatusLabel(status)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-900 font-medium">{count}</span>
                    <div className="w-16 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getStatusColor(status)}`}
                        style={{ width: `${(count / state.demands.length) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Distribuição por Prioridade (GUT)</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-gray-700">Alta (&gt;500)</span>
              </div>
              <span className="text-red-600 font-medium">{scoreDistribution.high}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span className="text-gray-700">Média (100-500)</span>
              </div>
              <span className="text-yellow-600 font-medium">{scoreDistribution.medium}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-gray-700">Baixa (&lt;100)</span>
              </div>
              <span className="text-green-600 font-medium">{scoreDistribution.low}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Learnings */}
      {learnings.length > 0 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
            <Archive size={20} />
            <span>Lições Aprendidas Recentes</span>
          </h3>
          <div className="space-y-4">
            {learnings.slice(0, 5).map((item, index) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4 py-2 bg-blue-50 rounded-r-lg">
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-gray-900">{item.title}</h4>
                  <span className="text-sm text-gray-500">
                    {item.completedAt.toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="text-gray-700 text-sm">{item.learning}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}