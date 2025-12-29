import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw, Home } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleGoHome = () => {
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-gradient-to-b from-[hsl(25,50%,5%)] via-background to-[hsl(15,60%,8%)] flex flex-col items-center justify-center p-6 text-center">
          <div className="max-w-md space-y-6">
            <div className="text-6xl mb-4">🤠</div>
            <h1 className="font-western text-3xl text-gold">
              Whoa there, partner!
            </h1>
            <p className="text-sand/80 text-lg">
              Looks like we hit a snag on the trail. Don't worry, these things happen in the Wild West.
            </p>
            
            <div className="flex flex-col gap-3 pt-4">
              <Button
                onClick={this.handleReload}
                size="lg"
                className="font-western text-xl py-6 bg-gradient-to-b from-primary via-primary to-rust text-primary-foreground"
              >
                <RefreshCw className="w-5 h-5 mr-2" />
                Try Again
              </Button>
              
              <Button
                onClick={this.handleGoHome}
                variant="outline"
                size="lg"
                className="font-western text-lg py-5 border-2 border-gold/60 text-gold bg-card/50 hover:bg-gold/20"
              >
                <Home className="w-5 h-5 mr-2" />
                Back to Saloon
              </Button>
            </div>
            
            {process.env.NODE_ENV === 'development' && this.state.error && (
              <details className="mt-6 text-left">
                <summary className="text-sand/60 cursor-pointer text-sm">
                  Technical Details
                </summary>
                <pre className="mt-2 p-3 bg-black/50 rounded-lg text-xs text-red-400 overflow-auto max-h-40">
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}