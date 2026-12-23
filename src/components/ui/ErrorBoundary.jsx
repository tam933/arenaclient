import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected interface error occurred.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[HomieArena ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#06070A] px-4 text-[#F5F7FA]">
          <div className="arena-card max-w-md rounded-2xl p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/15 text-red-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="font-display text-3xl font-extrabold uppercase">Something Went Wrong</h1>
            <p className="mt-2 text-sm text-[#848E9E]">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.assign('/')}
              className="btn-primary mt-6 px-5 py-2.5 text-xs"
            >
              <RotateCcw className="h-4 w-4" />
              Reload HomieArena
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
