import { Component, type ReactNode } from "react";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-950 text-center px-8">
          <div>
            <div className="text-red-400 text-5xl mb-4">⚠</div>
            <h2 className="text-white text-xl font-bold font-mono mb-2">
              WebGL nem elérhető
            </h2>
            <p className="text-gray-400 font-mono text-sm max-w-sm mx-auto">
              A 3D játékhoz WebGL támogatás szükséges.<br />
              Kérjük, használjon modern böngészőt (Chrome, Firefox, Edge).
            </p>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
