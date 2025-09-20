import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { AppSettings } from '../types';
import { Save, Download, Upload, Trash2 } from 'lucide-react';

export default function Settings() {
  const { state, dispatch } = useApp();
  const [localSettings, setLocalSettings] = useState<AppSettings>(state.settings);

  const saveSettings = () => {
    dispatch({ type: 'UPDATE_SETTINGS', payload: localSettings });
    alert('Configurações salvas com sucesso!');
  };

  const exportData = () => {
    const dataStr = JSON.stringify(state, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `gtd-system-backup-${new Date().toISOString().split('T')[0]}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        
        // Convert date strings back to Date objects
        importedData.demands = importedData.demands.map((d: any) => ({
          ...d,
          createdAt: new Date(d.createdAt),
          updatedAt: new Date(d.updatedAt),
          deadline: d.deadline ? new Date(d.deadline) : undefined
        }));

        if (window.confirm('Tem certeza que deseja importar os dados? Isso substituirá todos os dados atuais.')) {
          dispatch({ type: 'LOAD_DATA', payload: importedData });
          alert('Dados importados com sucesso!');
        }
      } catch (error) {
        alert('Erro ao importar dados. Verifique se o arquivo está no formato correto.');
      }
    };
    reader.readAsText(file);
    
    // Reset the input
    event.target.value = '';
  };

  const clearAllData = () => {
    if (window.confirm('ATENÇÃO: Isso excluirá permanentemente todos os dados do sistema. Esta ação não pode ser desfeita. Tem certeza que deseja continuar?')) {
      if (window.confirm('Última confirmação: Todos os dados serão perdidos. Prosseguir?')) {
        localStorage.removeItem('gtd-system-data');
        window.location.reload();
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Configurações</h2>

        {/* Formula Settings */}
        <div className="mb-8">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Fórmula de Priorização GUT</h3>
          <p className="text-sm text-gray-600 mb-4">
            Score = Gravidade × Urgência × Tendência × (k / (HorasRestantes + b))
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parâmetro K (multiplicador temporal)
              </label>
              <input
                type="number"
                value={localSettings.gutFormula.k}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  gutFormula: { ...localSettings.gutFormula, k: parseFloat(e.target.value) || 24 }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0.1"
                step="0.1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Valor padrão: 24. Quanto maior, mais peso ao fator tempo.
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Parâmetro B (offset temporal)
              </label>
              <input
                type="number"
                value={localSettings.gutFormula.b}
                onChange={(e) => setLocalSettings({
                  ...localSettings,
                  gutFormula: { ...localSettings.gutFormula, b: parseFloat(e.target.value) || 1 }
                })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min="0.1"
                step="0.1"
              />
              <p className="text-xs text-gray-500 mt-1">
                Valor padrão: 1. Evita divisão por zero quando prazo está muito próximo.
              </p>
            </div>
          </div>
          
          <button
            onClick={saveSettings}
            className="mt-4 flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Save size={16} />
            <span>Salvar Configurações</span>
          </button>
        </div>

        {/* Data Management */}
        <div className="border-t pt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Gerenciamento de Dados</h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Backup e Restauração</h4>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={exportData}
                  className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Download size={16} />
                  <span>Exportar Dados</span>
                </button>
                
                <label className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors cursor-pointer">
                  <Upload size={16} />
                  <span>Importar Dados</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={importData}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2 text-red-700">Zona de Perigo</h4>
              <button
                onClick={clearAllData}
                className="flex items-center space-x-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 size={16} />
                <span>Limpar Todos os Dados</span>
              </button>
              <p className="text-xs text-red-600 mt-1">
                Esta ação não pode ser desfeita. Faça backup antes de prosseguir.
              </p>
            </div>
          </div>
        </div>

        {/* System Info */}
        <div className="border-t pt-6 mt-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Informações do Sistema</h3>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-700">Total de Demandas:</span>
                <span className="ml-2 text-gray-900">{state.demands.length}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Armazenamento:</span>
                <span className="ml-2 text-gray-900">LocalStorage</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Versão:</span>
                <span className="ml-2 text-gray-900">1.0.0</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}