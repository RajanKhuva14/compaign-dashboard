import React from 'react';

interface ErrorMessageProps {
  message: string;
  retry?: () => void;
}

export default function ErrorMessage({ message, retry }: ErrorMessageProps) {
  return (
    <div className="bg-red-900/20 border border-red-500/50 rounded-lg p-6 text-center">
      <div className="text-red-400 text-4xl mb-3">⚠️</div>
      <h3 className="text-red-400 font-bold text-lg mb-2">Error</h3>
      <p className="text-red-300 mb-4">{message}</p>
      {retry && (
        <button
          onClick={retry}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
