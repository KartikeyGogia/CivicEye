import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingState = ({ message = 'Loading details...', minHeight = 'min-h-[250px]' }) => {
  return (
    <div
      className={`flex flex-col items-center justify-center p-8 text-center ${minHeight}`}
    >
      <Loader2 className="w-9 h-9 text-civic-600 animate-spin mb-3" />
      <p className="text-sm font-medium text-slate-600">{message}</p>
    </div>
  );
};

export default LoadingState;
