import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Demand, PDCAData, ActionPlan, ImplementationRecord } from '../types';
import { 
  CheckCircle, 
  Circle, 
  Plus, 
  Save, 
  ArrowRight, 
  ArrowLeft,
  Target,
  Eye,
  Lightbulb,
  FileCheck
} from 'lucide-react';

export default function PDCAExecution() {
  const { state, dispatch } = useApp();
  const [activeForm, setActiveForm] = useState<any>({});

  const executingDemands = state.demands.filter(d => d.status === 'executing');
  const currentDemand = state.currentDemand || executingDemands[0];

  if (!currentDemand) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-12 text-gray-500">
          <Target size={48} className="mx-auto mb-4 opacity-50" />
          <p>Nenhuma demanda em execução.</p>
          <p className="text-sm">Inicie a execução de uma demanda na aba Prioridades.</p>
        </div>
      </div>
    );
  }

  const pdcaData = currentDemand.pdcaData || { currentPhase: 'plan', currentStep: 1 } as PDCAData;

  const updateCurrentDemand = (updates: Partial<Demand>) => {
    const updated = { ...currentDemand, ...updates, updatedAt: new Date() };
    dispatch({ type: 'UPDATE_DEMAND', payload: updated });
    dispatch({ type: 'SET_CURRENT_DEMAND', payload: updated });
  };

  const updatePDCAData = (updates: Partial<PDCAData>) => {
    const updatedPDCA = { ...pdcaData, ...updates };
    updateCurrentDemand({ pdcaData: updatedPDCA });
  };

  const goToNextStep = () => {
    const nextStep = pdcaData.currentStep + 1;
    let nextPhase = pdcaData.currentPhase;

    if (nextStep === 5) nextPhase = 'do';
    else if (nextStep === 6) nextPhase = 'check';
    else if (nextStep === 7) nextPhase = 'act';
    else if (nextStep > 8) {
      // Complete the demand
      updateCurrentDemand({ 
        status: 'completed',
        pdcaData: { ...pdcaData, currentStep: 8, currentPhase: 'act' }
      });
      dispatch({ type: 'SET_CURRENT_DEMAND', payload: undefined });
      return;
    }

    updatePDCAData({ currentStep: nextStep, currentPhase: nextPhase });
  };

  const goToPreviousStep = () => {
    const prevStep = Math.max(1, pdcaData.currentStep - 1);
    let prevPhase = 'plan';

    if (prevStep >= 7) prevPhase = 'act';
    else if (prevStep === 6) prevPhase = 'check';
    else if (prevStep === 5) prevPhase = 'do';

    updatePDCAData({ currentStep: prevStep, currentPhase: prevPhase });
  };

  const addActionPlan = () => {
    const newAction: ActionPlan = {
      id: `action-${Date.now()}`,
      what: activeForm.what || '',
      how: activeForm.how || '',
      who: activeForm.who || '',
      when: new Date(activeForm.when || ''),
      completed: false
    };

    const currentActions = pdcaData.actionPlan || [];
    updatePDCAData({ actionPlan: [...currentActions, newAction] });
    setActiveForm({});
  };

  const addImplementationRecord = () => {
    const newRecord: ImplementationRecord = {
      id: `impl-${Date.now()}`,
      action: activeForm.action || '',
      status: activeForm.status || '',
      issues: activeForm.issues || '',
      timestamp: new Date()
    };

    const currentRecords = pdcaData.implementation || [];
    updatePDCAData({ implementation: [...currentRecords, newRecord] });
    setActiveForm({});
  };

  const getStepTitle = (step: number): string => {
    const titles = {
      1: 'Identificação do Problema',
      2: 'Observação',
      3: 'Análise de Causas',
      4: 'Plano de Ação',
      5: 'Implementação',
      6: 'Verificação de Resultados',
      7: 'Padronização',
      8: 'Conclusão'
    };
    return titles[step as keyof typeof titles];
  };

  const getPhaseColor = (phase: string): string => {
    const colors = {
      plan: 'bg-blue-100 text-blue-800',
      do: 'bg-green-100 text-green-800',
      check: 'bg-orange-100 text-orange-800',
      act: 'bg-purple-100 text-purple-800'
    };
    return colors[phase as keyof typeof colors];
  };

  const renderStepContent = () => {
    switch (pdcaData.currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição detalhada do problema ou tarefa:
              </label>
              <textarea
                value={pdcaData.problemIdentification || ''}
                onChange={(e) => updatePDCAData({ problemIdentification: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descreva o problema ou tarefa em detalhes..."
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Observações, sintomas e evidências:
              </label>
              <textarea
                value={pdcaData.observation || ''}
                onChange={(e) => updatePDCAData({ observation: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Registre suas observações, dados coletados, sintomas identificados..."
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Análise de causas (use método dos 5 porquês ou similar):
              </label>
              <textarea
                value={pdcaData.causeAnalysis || ''}
                onChange={(e) => updatePDCAData({ causeAnalysis: e.target.value })}
                rows={6}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Analise as possíveis causas do problema. Use os 5 porquês:&#10;1. Por que isso aconteceu?&#10;2. Por que...?&#10;3. Por que...?&#10;4. Por que...?&#10;5. Por que...?"
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Plano de Ação (5W2H)</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="O que fazer?"
                  value={activeForm.what || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, what: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Como fazer?"
                  value={activeForm.how || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, how: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Quem fará?"
                  value={activeForm.who || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, who: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="datetime-local"
                  value={activeForm.when || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, when: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={addActionPlan}
                disabled={!activeForm.what || !activeForm.how}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
              >
                <Plus size={16} />
                <span>Adicionar Ação</span>
              </button>
            </div>

            {pdcaData.actionPlan && pdcaData.actionPlan.length > 0 && (
              <div>
                <h5 className="font-medium text-gray-800 mb-3">Ações Planejadas:</h5>
                <div className="space-y-2">
                  {pdcaData.actionPlan.map((action) => (
                    <div key={action.id} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{action.what}</p>
                          <p className="text-sm text-gray-600">{action.how}</p>
                          <p className="text-xs text-gray-500">
                            {action.who} - {new Date(action.when).toLocaleDateString('pt-BR')}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            const updated = pdcaData.actionPlan?.map(a => 
                              a.id === action.id ? { ...a, completed: !a.completed } : a
                            );
                            updatePDCAData({ actionPlan: updated });
                          }}
                          className="ml-2"
                        >
                          {action.completed ? (
                            <CheckCircle className="text-green-600" size={20} />
                          ) : (
                            <Circle className="text-gray-400" size={20} />
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Implementação das Ações</h4>
              
              <div className="grid grid-cols-1 gap-4 mb-4">
                <input
                  type="text"
                  placeholder="Ação implementada"
                  value={activeForm.action || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, action: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Status/Resultado"
                  value={activeForm.status || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, status: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <input
                  type="text"
                  placeholder="Problemas/Imprevistos (opcional)"
                  value={activeForm.issues || ''}
                  onChange={(e) => setActiveForm({ ...activeForm, issues: e.target.value })}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <button
                onClick={addImplementationRecord}
                disabled={!activeForm.action || !activeForm.status}
                className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
              >
                <Plus size={16} />
                <span>Registrar Implementação</span>
              </button>
            </div>

            {pdcaData.implementation && pdcaData.implementation.length > 0 && (
              <div>
                <h5 className="font-medium text-gray-800 mb-3">Registros de Implementação:</h5>
                <div className="space-y-2">
                  {pdcaData.implementation.map((record) => (
                    <div key={record.id} className="p-3 bg-gray-50 rounded-lg">
                      <p className="font-medium">{record.action}</p>
                      <p className="text-sm text-gray-600">{record.status}</p>
                      {record.issues && <p className="text-sm text-red-600">Problemas: {record.issues}</p>}
                      <p className="text-xs text-gray-500">
                        {record.timestamp.toLocaleString('pt-BR')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      case 6:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Resultados obtidos:
              </label>
              <textarea
                value={pdcaData.results || ''}
                onChange={(e) => updatePDCAData({ results: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Descreva os resultados obtidos, compare com os objetivos..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Indicadores e evidências:
              </label>
              <textarea
                value={pdcaData.indicators || ''}
                onChange={(e) => updatePDCAData({ indicators: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Registre métricas, evidências, dados que comprovem os resultados..."
              />
            </div>
          </div>
        );

      case 7:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Padronização do procedimento:
              </label>
              <textarea
                value={pdcaData.standardization || ''}
                onChange={(e) => updatePDCAData({ standardization: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Como padronizar este procedimento? Que documentação criar?"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Melhorias sugeridas:
              </label>
              <textarea
                value={pdcaData.improvements || ''}
                onChange={(e) => updatePDCAData({ improvements: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Que melhorias podem ser implementadas no futuro?"
              />
            </div>
          </div>
        );

      case 8:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lições aprendidas:
              </label>
              <textarea
                value={pdcaData.learnings || ''}
                onChange={(e) => updatePDCAData({ learnings: e.target.value })}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Quais foram os principais aprendizados deste processo?"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Conclusão:
              </label>
              <textarea
                value={pdcaData.conclusion || ''}
                onChange={(e) => updatePDCAData({ conclusion: e.target.value })}
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Conclusão final e fechamento da demanda..."
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'plan': return <Target size={20} />;
      case 'do': return <Play size={20} />;
      case 'check': return <Eye size={20} />;
      case 'act': return <Lightbulb size={20} />;
      default: return <Circle size={20} />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Execução PDCA + MASP</h2>
            <p className="text-gray-600">{currentDemand.title}</p>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getPhaseColor(pdcaData.currentPhase)}`}>
              {getPhaseIcon(pdcaData.currentPhase)}
              <span className="ml-1">{pdcaData.currentPhase.toUpperCase()}</span>
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">
              Etapa {pdcaData.currentStep} de 8: {getStepTitle(pdcaData.currentStep)}
            </span>
            <span className="text-sm text-gray-500">
              {Math.round((pdcaData.currentStep / 8) * 100)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${(pdcaData.currentStep / 8) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Step Content */}
        <div className="mb-8">
          {renderStepContent()}
        </div>

        {/* Navigation */}
        <div className="flex justify-between">
          <button
            onClick={goToPreviousStep}
            disabled={pdcaData.currentStep === 1}
            className="flex items-center space-x-2 px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft size={16} />
            <span>Anterior</span>
          </button>

          <button
            onClick={goToNextStep}
            className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <span>{pdcaData.currentStep === 8 ? 'Finalizar' : 'Próximo'}</span>
            {pdcaData.currentStep === 8 ? <FileCheck size={16} /> : <ArrowRight size={16} />}
          </button>
        </div>
      </div>

      {/* Other Executing Demands */}
      {executingDemands.length > 1 && (
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">
            Outras Demandas em Execução
          </h3>
          <div className="space-y-2">
            {executingDemands
              .filter(d => d.id !== currentDemand.id)
              .map((demand) => (
                <div
                  key={demand.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => dispatch({ type: 'SET_CURRENT_DEMAND', payload: demand })}
                >
                  <div>
                    <p className="font-medium">{demand.title}</p>
                    <p className="text-sm text-gray-600">
                      Etapa {demand.pdcaData?.currentStep || 1} - {demand.pdcaData?.currentPhase.toUpperCase()}
                    </p>
                  </div>
                  <ArrowRight size={16} className="text-gray-400" />
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}