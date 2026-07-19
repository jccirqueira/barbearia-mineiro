import { Component } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-barber-bg flex items-center justify-center p-4">
          <div className="bg-barber-card p-8 rounded-xl border border-gray-800 max-w-md w-full text-center">
            <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-white mb-2">Algo deu errado</h2>
            <p className="text-gray-400 text-sm mb-6">
              Ocorreu um erro inesperado. Tente recarregar a página.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="bg-gold text-black font-bold px-6 py-2 rounded-lg hover:brightness-110 transition inline-flex items-center gap-2"
            >
              <RefreshCw size={18} />
              Recarregar
            </button>
            {this.state.error && (
              <details className="mt-4 text-left">
                <summary className="text-gray-500 text-xs cursor-pointer hover:text-gray-300">
                  Detalhes técnicos
                </summary>
                <pre className="text-red-400 text-xs mt-2 p-2 bg-[#121212] rounded overflow-auto max-h-32">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
