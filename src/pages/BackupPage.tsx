import { useRef, useState } from 'react'
import { Download, Upload, AlertTriangle } from 'lucide-react'
import { Card } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { backupService } from '@/services/backupService'
import { useAppStore } from '@/store/useAppStore'

export function BackupPage() {
  const reloadFromStorage = useAppStore((s) => s.reloadFromServer)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  function handleExport() {
    backupService.export().catch((e) => alert(e instanceof Error ? e.message : 'Erro ao exportar.'))
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setImportStatus('idle')
    try {
      await backupService.import(file)
      reloadFromStorage()
      setImportStatus('success')
    } catch (err) {
      setImportStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'Erro desconhecido.')
    }

    // Limpa o input para permitir re-importar o mesmo arquivo
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  return (
    <div className="flex flex-col gap-6 max-w-lg mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Backup</h1>
        <p className="text-gray-500 text-sm mt-1">
          Exporte e importe seus dados financeiros
        </p>
      </div>

      {/* Exportar */}
      <Card>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600 shrink-0">
            <Download size={22} />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-gray-900">Exportar dados</h2>
            <p className="text-sm text-gray-500 mt-1 mb-4">
              Gera um arquivo JSON com todas as contas, histórico e configurações.
              Guarde este arquivo em local seguro.
            </p>
            <Button onClick={handleExport}>
              <Download size={16} />
              Exportar backup
            </Button>
          </div>
        </div>
      </Card>

      {/* Importar */}
      <Card>
        <div className="flex items-start gap-4">
          <div className="p-3 bg-orange-50 rounded-xl text-orange-600 shrink-0">
            <Upload size={22} />
          </div>
          <div className="flex-1">
            <h2 className="font-semibold text-gray-900">Importar dados</h2>

            <div className="flex items-start gap-2 bg-yellow-50 rounded-lg p-3 my-3">
              <AlertTriangle size={16} className="text-yellow-600 mt-0.5 shrink-0" />
              <p className="text-sm text-yellow-800">
                Importar um backup <strong>substitui todos os dados atuais</strong>.
                Esta ação não pode ser desfeita.
              </p>
            </div>

            <Button
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              Selecionar arquivo
            </Button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={handleImport}
            />

            {importStatus === 'success' && (
              <p className="text-sm text-green-600 mt-3">
                Dados importados com sucesso!
              </p>
            )}
            {importStatus === 'error' && (
              <p className="text-sm text-red-600 mt-3">{errorMessage}</p>
            )}
          </div>
        </div>
      </Card>
    </div>
  )
}
