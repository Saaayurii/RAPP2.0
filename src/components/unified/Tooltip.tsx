
'use client'

import { useState } from 'react';

export var Tooltip = ({ text, children }) => {
  var {0: isVisible, 1: setIsVisible} = useState(false);

  return (
    <div 
      className="relative flex items-center"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div className="absolute bottom-full mb-2 w-max px-3 py-1.5 text-sm font-medium text-white bg-gray-900 rounded-lg shadow-sm opacity-90 dark:bg-gray-700">
          {text}
        </div>
      )}
    </div>
  );
};
