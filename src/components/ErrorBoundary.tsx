import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    message: '',
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Ha ocurrido un error inesperado.' };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#070A18] px-6 text-center text-[#F8F4EA]">
          <div className="max-w-md space-y-5">
            <h1 className="font-display text-4xl font-semibold text-[#E8C164]">
              Algo interrumpió la magia
            </h1>
            <p className="text-sm text-[#B6BAD6] leading-relaxed">
              No te preocupes, puedes recargar la página para continuar con tus Reyes Magos.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#E8C164] text-[#070A18] hover:bg-[#F7E1A0] transition-colors cursor-pointer"
            >
              Recargar página
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
