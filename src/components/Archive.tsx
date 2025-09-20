import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Demand } from '../types';
import { Archive as ArchiveIcon, Search, Eye, Trash2, FileText } from 'lucide-react';

export default function Archive() {
  const { state, dispatch } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedDemand, setSelectedDemand] = useState<Demand | null>(null);

  const archivedStatuses = ['completed', 'archived', 'reference'];
  const archivedDemands = state.demands.filter(d => archivedStatuses.includes(d.status));

  const filteredDemands = archivedDemands.filter(demand => {
    const matchesSearch = demand.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         demand.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || demand.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const deleteDemand = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir permanentemente esta demanda?')) {
      dispatch({ type: 'DELETE_DEMAND', payload: id });
      if (selectedDemand?.id === id) {
        setSelectedDemand(null);
      }
    }
  };

  const getStatusLabel = (status: string): string => {
    const labels: Record<string, string> = {
      'completed': 'Concluída',
      'archived': 'Arquivada',
      'reference': 'Referência'
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string): string => {
    const colors: Record<string, string> = {
      'completed': 'bg-green-100 text-green-800',
      'archived': 'bg-gray-100 text-gray-800',
      'reference': 'bg-blue-100 text-blue-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR');
  };

  if (selectedDemand) {
    return (
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setSelectedDemand(null)}
              className="text-blue-600 hover:text-blue-800 font-medium"
            >
              ← Voltar ao arquivo
            </button>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(selectedDemand.status)}`}>
              {getStatusLabel(selectedDemand.status)}
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">{selectedDemand.title}</h2>
              <p className="text-gray-600">{selectedDemand.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Informações Gerais</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Criado em:</span> {formatDate(selectedDemand.createdAt)}</p>
                  <p><span className="font-medium">Atualizado em:</span> {formatDate(selectedDemand.updatedAt)}</p>
                  {selectedDemand.deadline && (
                    <p><span className="font-medium">Prazo:</span> {formatDate(selectedDemand.deadline)}</p>
                  )}
                  <p><span className="font-medium">Executável:</span> {selectedDemand.isExecutable ? 'Sim' : 'Não'}</p>
                  <p><span className="font-medium">Múltiplos passos:</span> {selectedDemand.isMultipleSteps ? 'Sim' : 'Não'}</p>
                  <p><span className="font-medium">Menos de 2 min:</span> {selectedDemand.canDoIn2Minutes ? 'Sim' : 'Não'}</p>
                </div>
              </div>

              {(selectedDemand.gravity || selectedDemand.urgency || selectedDemand.tendency) && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-2">Matriz GUT</h3>
                  <div className="space-y-2 text-sm">
                    {selectedDemand.gravity && <p><span className="font-medium">Gravidade:</span> {selectedDemand.gravity}/10</p>}
                    {selectedDemand.urgency && <p><span className="font-medium">Urgência:</span> {selectedDemand.urgency}/10</p>}
                    {selectedDemand.tendency && <p><span className="font-medium">Tendência:</span> {selectedDemand.tendency}/10</p>}
                    {selectedDemand.priorityScore && (
                      <p><span className="font-medium">Score Final:</span> {selectedDemand.priorityScore.toFixed(2)}</p>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* PDCA Data */}
            {selectedDemand.pdcaData && (
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Execução PDCA/MASP</h3>
                <div className="space-y-6">
                  {selectedDemand.pdcaData.problemIdentification && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Identificação do Problema</h4>
                      <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedDemand.pdcaData.problemIdentification}
                      </p>
                    </div>
                  )}

                  {selectedDemand.pdcaData.observation && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Observação</h4>
                      <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedDemand.pdcaData.observation}
                      </p>
                    </div>
                  )}

                  {selectedDemand.pdcaData.causeAnalysis && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Análise de Causas</h4>
                      <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedDemand.pdcaData.causeAnalysis}
                      </p>
                    </div>
                  )}

                  {selectedDemand.pdcaData.actionPlan && selectedDemand.pdcaData.actionPlan.length > 0 && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Plano de Ação</h4>
                      <div className="space-y-2">
                        {selectedDemand.pdcaData.actionPlan.map((action) => (
                          <div key={action.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                            <p className="font-medium">{action.what}</p>
                            <p className="text-gray-600">{action.how}</p>
                            <p className="text-gray-500">
                              {action.who} - {formatDate(action.when)} 
                              {action.completed && <span className="text-green-600 ml-2">✓ Concluído</span>}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedDemand.pdcaData.results && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Resultados</h4>
                      <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedDemand.pdcaData.results}
                      </p>
                    </div>
                  )}

                  {selectedDemand.pdcaData.learnings && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Lições Aprendidas</h4>
                      <p className="text-gray-600 text-sm bg-blue-50 p-3 rounded-lg border-l-4 border-blue-500">
                        {selectedDemand.pdcaData.learnings}
                      </p>
                    </div>
                  )}

                  {selectedDemand.pdcaData.conclusion && (
                    <div>
                      <h4 className="font-medium text-gray-700 mb-2">Conclusão</h4>
                      <p className="text-gray-600 text-sm bg-gray-50 p-3 rounded-lg">
                        {selectedDemand.pdcaData.conclusion}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="mt-8 pt-6 border-t">
            <button
              onClick={() => deleteDemand(selectedDemand.id)}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              <Trash2 size={16} />
              <span>Excluir Permanentemente</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Arquivo</h2>
            <p className="text-gray-600">Demandas concluídas, arquivadas e referências</p>
          </div>
          <div className="flex items-center space-x-2 text-gray-500">
            <ArchiveIcon size={24} />
            <span>{archivedDemands.length} itens</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4 mb-6">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar demandas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
          
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos os status</option>
            <option value="completed">Concluídas</option>
            <option value="archived">Arquivadas</option>
            <option value="reference">Referências</option>
          </select>
        </div>

        {/* Demands List */}
        {filteredDemands.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <FileText size={48} className="mx-auto mb-4 opacity-50" />
            <p>
              {searchTerm || selectedStatus !== 'all' 
                ? 'Nenhuma demanda encontrada com os filtros aplicados.' 
                : 'Nenhuma demanda arquivada ainda.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredDemands.map((demand) => (
              <div key={demand.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{demand.title}</h3>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(demand.status)}`}>
                    {getStatusLabel(demand.status)}
                  </span>
                </div>
                
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">{demand.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="text-xs text-gray-500">
                    <span>Criado: {formatDate(demand.createdAt)}</span>
                    <span className="mx-2">•</span>
                    <span>Atualizado: {formatDate(demand.updatedAt)}</span>
                    {demand.deadline && (
                      <>
                        <span className="mx-2">•</span>
                        <span>Prazo: {formatDate(demand.deadline)}</span>
                      </>
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <button
                      onClick={() => setSelectedDemand(demand)}
                      className="flex items-center space-x-1 px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                    >
                      <Eye size={14} />
                      <span>Ver Detalhes</span>
                    </button>
                    
                    <button
                      onClick={() => deleteDemand(demand.id)}
                      className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
                    >
                      <Trash2 size={14} />
                      <span>Excluir</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}