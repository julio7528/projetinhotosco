import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Demand } from '../types';
import { Play, Edit, Clock, AlertTriangle, TrendingUp, Calendar } from 'lucide-react';

export default function GUTPriorities() {
  const { state, dispatch, calculatePriorityScore, getSortedDemands } = useApp();
  const [editingDemand, setEditingDemand] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    gravity: 5,
    urgency: 5,
    tendency: 5,
    deadline: ''
  });

  const sortedDemands = getSortedDemands();

  const startEditing = (demand: Demand) => {
    setEditingDemand(demand.id);
    setEditForm({
      gravity: demand.gravity || 5,
      urgency: demand.urgency || 5,
      tendency: demand.tendency || 5,
      deadline: demand.deadline ? demand.deadline.toISOString().slice(0, 16) : ''
    });
  };

  const saveEditing = () => {
    if (!editingDemand) return;

    const demand = state.demands.find(d => d.id === editingDemand);
    if (!demand) return;

    const updatedDemand: Demand = {
      ...demand,
      gravity: editForm.gravity,
      urgency: editForm.urgency,
      tendency: editForm.tendency,
      deadline: editForm.deadline ? new Date(editForm.deadline) : undefined,
      updatedAt: new Date()
    };

    updatedDemand.priorityScore = calculatePriorityScore(updatedDemand);

    dispatch({ type: 'UPDATE_DEMAND', payload: updatedDemand });
    setEditingDemand(null);
  };

  const startExecution = (demand: Demand) => {
    const updatedDemand: Demand = {
      ...demand,
      status: 'executing',
      updatedAt: new Date(),
      pdcaData: {
        currentPhase: 'plan',
        currentStep: 1
      }
    };

    dispatch({ type: 'UPDATE_DEMAND', payload: updatedDemand });
    dispatch({ type: 'SET_CURRENT_DEMAND', payload: updatedDemand });
  };

  const getTimeRemaining = (deadline?: Date): string => {
    if (!deadline) return 'Sem prazo';
    
    const now = new Date();
    const diff = deadline.getTime() - now.getTime();
    
    if (diff < 0) return 'Vencido';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    
    if (days > 0) return `${days} dias`;
    return `${hours} horas`;
  };

  const getPriorityColor = (score: number): string => {
    if (score > 1000) return 'bg-red-100 text-red-800 border-red-200';
    if (score > 100) return 'bg-orange-100 text-orange-800 border-orange-200';
    if (score > 10) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-green-100 text-green-800 border-green-200';
  };

  const formatScore = (score: number): string => {
    if (score > 1000) return Math.round(score).toString();
    if (score > 10) return score.toFixed(0);
    return score.toFixed(2);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Matriz GUT + Prazo</h2>
            <p className="text-gray-600">Priorização automática por score de importância</p>
          </div>
          <div className="text-sm text-gray-500">
            <p>Fórmula: G × U × T × ({state.settings.gutFormula.k} / (Horas + {state.settings.gutFormula.b}))</p>
          </div>
        </div>

        {sortedDemands.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Target size={48} className="mx-auto mb-4 opacity-50" />
            <p>Nenhuma demanda para priorizar.</p>
            <p className="text-sm">Capture demandas no Inbox GTD primeiro.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedDemands.map((demand) => (
              <div key={demand.id} className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
                {editingDemand === demand.id ? (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900">{demand.title}</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <AlertTriangle size={16} className="inline mr-1" />
                          Gravidade: {editForm.gravity}
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={editForm.gravity}
                          onChange={(e) => setEditForm({ ...editForm, gravity: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <Clock size={16} className="inline mr-1" />
                          Urgência: {editForm.urgency}
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={editForm.urgency}
                          onChange={(e) => setEditForm({ ...editForm, urgency: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          <TrendingUp size={16} className="inline mr-1" />
                          Tendência: {editForm.tendency}
                        </label>
                        <input
                          type="range"
                          min="1"
                          max="10"
                          value={editForm.tendency}
                          onChange={(e) => setEditForm({ ...editForm, tendency: parseInt(e.target.value) })}
                          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        <Calendar size={16} className="inline mr-1" />
                        Prazo
                      </label>
                      <input
                        type="datetime-local"
                        value={editForm.deadline}
                        onChange={(e) => setEditForm({ ...editForm, deadline: e.target.value })}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="flex space-x-4">
                      <button
                        onClick={saveEditing}
                        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Salvar
                      </button>
                      <button
                        onClick={() => setEditingDemand(null)}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="text-lg font-semibold text-gray-900">{demand.title}</h3>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getPriorityColor(demand.priorityScore || 0)}`}>
                          Score: {formatScore(demand.priorityScore || 0)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <AlertTriangle size={14} />
                          <span>G: {demand.gravity || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock size={14} />
                          <span>U: {demand.urgency || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <TrendingUp size={14} />
                          <span>T: {demand.tendency || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar size={14} />
                          <span>{getTimeRemaining(demand.deadline)}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <button
                        onClick={() => startEditing(demand)}
                        className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors"
                      >
                        <Edit size={16} />
                        <span>Editar GUT</span>
                      </button>
                      
                      {demand.gravity && demand.urgency && demand.tendency && (
                        <button
                          onClick={() => startExecution(demand)}
                          className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          <Play size={16} />
                          <span>Executar</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}