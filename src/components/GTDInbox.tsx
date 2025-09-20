import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Demand } from '../types';
import { Plus, Trash2, FileText, Calendar, User, Archive } from 'lucide-react';

export default function GTDInbox() {
  const { state, dispatch } = useApp();
  const [newDemand, setNewDemand] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState<'initial' | 'executable' | 'multipleSteps' | 'twoMinutes' | 'delegation'>('initial');
  const [tempDemand, setTempDemand] = useState<Partial<Demand> | null>(null);

  const inboxDemands = state.demands.filter(d => d.status === 'inbox');

  const handleStartCapture = () => {
    if (!newDemand.trim()) return;

    const demand: Partial<Demand> = {
      id: `demand-${Date.now()}`,
      title: newDemand,
      description: newDemand,
      status: 'inbox',
      createdAt: new Date(),
      updatedAt: new Date(),
      isExecutable: false,
      isMultipleSteps: false,
      canDoIn2Minutes: false
    };

    setTempDemand(demand);
    setCurrentQuestion('executable');
  };

  const handleExecutableAnswer = (isExecutable: boolean) => {
    if (!tempDemand) return;

    const updatedDemand = { ...tempDemand, isExecutable };

    if (!isExecutable) {
      // Ask if user wants to save as reference or future demand
      const saveAsReference = window.confirm('Esta demanda não é executável. Deseja salvar como referência futura?');
      
      dispatch({
        type: 'ADD_DEMAND',
        payload: {
          ...updatedDemand,
          status: saveAsReference ? 'reference' : 'future'
        } as Demand
      });

      resetCapture();
      return;
    }

    setTempDemand(updatedDemand);
    setCurrentQuestion('multipleSteps');
  };

  const handleMultipleStepsAnswer = (hasMultipleSteps: boolean) => {
    if (!tempDemand) return;

    const updatedDemand = { ...tempDemand, isMultipleSteps: hasMultipleSteps };
    setTempDemand(updatedDemand);
    
    if (hasMultipleSteps) {
      // Create as project demand - will need GUT evaluation
      dispatch({
        type: 'ADD_DEMAND',
        payload: {
          ...updatedDemand,
          status: 'actionable'
        } as Demand
      });
      resetCapture();
    } else {
      setCurrentQuestion('twoMinutes');
    }
  };

  const handleTwoMinutesAnswer = (canDoIn2Minutes: boolean) => {
    if (!tempDemand) return;

    const updatedDemand = { ...tempDemand, canDoIn2Minutes };

    if (canDoIn2Minutes) {
      // Move directly to execution
      dispatch({
        type: 'ADD_DEMAND',
        payload: {
          ...updatedDemand,
          status: 'executing'
        } as Demand
      });
      resetCapture();
    } else {
      setTempDemand(updatedDemand);
      setCurrentQuestion('delegation');
    }
  };

  const handleDelegationChoice = (choice: 'delegate' | 'schedule' | 'someday') => {
    if (!tempDemand) return;

    let status: Demand['status'];
    switch (choice) {
      case 'delegate':
        status = 'delegated';
        break;
      case 'schedule':
        status = 'scheduled';
        break;
      case 'someday':
        status = 'future';
        break;
    }

    dispatch({
      type: 'ADD_DEMAND',
      payload: {
        ...tempDemand,
        status
      } as Demand
    });

    resetCapture();
  };

  const resetCapture = () => {
    setNewDemand('');
    setCurrentQuestion('initial');
    setTempDemand(null);
  };

  const deleteDemand = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta demanda?')) {
      dispatch({ type: 'DELETE_DEMAND', payload: id });
    }
  };

  const renderQuestionFlow = () => {
    if (!tempDemand) return null;

    switch (currentQuestion) {
      case 'executable':
        return (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              Esta demanda é executável?
            </h3>
            <p className="text-blue-800 mb-4">{tempDemand.title}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => handleExecutableAnswer(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Sim
              </button>
              <button
                onClick={() => handleExecutableAnswer(false)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Não
              </button>
              <button
                onClick={resetCapture}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        );

      case 'multipleSteps':
        return (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              Esta demanda envolve múltiplos passos?
            </h3>
            <p className="text-blue-800 mb-4">{tempDemand.title}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => handleMultipleStepsAnswer(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Sim (Projeto)
              </button>
              <button
                onClick={() => handleMultipleStepsAnswer(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Não (Ação simples)
              </button>
              <button
                onClick={resetCapture}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        );

      case 'twoMinutes':
        return (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              Pode ser feita em menos de 2 minutos?
            </h3>
            <p className="text-blue-800 mb-4">{tempDemand.title}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => handleTwoMinutesAnswer(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Sim (Fazer agora)
              </button>
              <button
                onClick={() => handleTwoMinutesAnswer(false)}
                className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
              >
                Não
              </button>
              <button
                onClick={resetCapture}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        );

      case 'delegation':
        return (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-4">
              O que fazer com esta demanda?
            </h3>
            <p className="text-blue-800 mb-4">{tempDemand.title}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => handleDelegationChoice('delegate')}
                className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                <User size={16} />
                <span>Delegar</span>
              </button>
              <button
                onClick={() => handleDelegationChoice('schedule')}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Calendar size={16} />
                <span>Agendar</span>
              </button>
              <button
                onClick={() => handleDelegationChoice('someday')}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                <Archive size={16} />
                <span>Algum dia</span>
              </button>
              <button
                onClick={resetCapture}
                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Inbox GTD - Captura de Demandas</h2>
        
        {/* Question Flow */}
        {renderQuestionFlow()}

        {/* New Demand Input */}
        <div className="mb-6">
          <label htmlFor="new-demand" className="block text-sm font-medium text-gray-700 mb-2">
            Nova Demanda
          </label>
          <div className="flex space-x-4">
            <input
              id="new-demand"
              type="text"
              value={newDemand}
              onChange={(e) => setNewDemand(e.target.value)}
              placeholder="Descreva sua nova demanda..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              disabled={currentQuestion !== 'initial'}
            />
            <button
              onClick={handleStartCapture}
              disabled={!newDemand.trim() || currentQuestion !== 'initial'}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
            >
              <Plus size={20} />
              <span>Capturar</span>
            </button>
          </div>
        </div>

        {/* Inbox Items */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">
            Itens no Inbox ({inboxDemands.length})
          </h3>
          
          {inboxDemands.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText size={48} className="mx-auto mb-4 opacity-50" />
              <p>Nenhuma demanda no inbox.</p>
              <p className="text-sm">Capture suas demandas acima para começar.</p>
            </div>
          ) : (
            inboxDemands.map((demand) => (
              <div key={demand.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{demand.title}</p>
                  <p className="text-sm text-gray-500">
                    Criado em {demand.createdAt.toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <button
                  onClick={() => deleteDemand(demand.id)}
                  className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}