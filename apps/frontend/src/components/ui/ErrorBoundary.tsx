import { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "./Button";

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-6 text-center bg-gray-50">
           <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Something went wrong</h2>
            <p className="text-gray-500 mb-6">
                We're sorry, but the application encountered an unexpected error.
            </p>
            <div className="space-y-4">
                <Button onClick={() => window.location.reload()} className="w-full">
                Reload Page
                </Button>
                <div className="text-xs text-gray-400 font-mono text-left bg-gray-50 p-3 rounded overflow-auto max-h-32">
                    {this.state.error?.message}
                </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
