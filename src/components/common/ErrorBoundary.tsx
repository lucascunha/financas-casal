import { Component, type ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  error: Error | null
}

// Error Boundary captura erros de qualquer componente filho.
// React não tem hook equivalente — precisa ser class component.
export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
          <div className="bg-white rounded-2xl border border-red-100 shadow-sm p-8 max-w-lg w-full">
            <h1 className="text-lg font-bold text-red-700 mb-2">Erro na aplicação</h1>
            <p className="text-sm text-gray-600 mb-4">
              Ocorreu um erro inesperado. Detalhes abaixo:
            </p>
            <pre className="bg-gray-50 rounded-lg p-4 text-xs text-red-800 overflow-auto whitespace-pre-wrap border border-red-100">
              {this.state.error.message}
              {'\n\n'}
              {this.state.error.stack}
            </pre>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
