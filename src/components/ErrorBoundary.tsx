import React, { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[#0E1117] text-white flex items-center justify-center p-6">
          <div className="w-full max-w-[420px] rounded-[16px] bg-[#171B24] border border-[#2A3142] p-6 text-center space-y-4">
            <h1 className="text-[18px] font-bold">Something went wrong</h1>
            <p className="text-[13px] text-[#9CA3AF] leading-relaxed">
              Unable to load this view right now. Refresh the page to try again.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full h-[40px] rounded-[10px] bg-[#2558FF] hover:bg-[#1E4BE0] text-white text-[13.5px] font-bold transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
