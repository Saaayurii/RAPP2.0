'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';
import { getRabbitPersonality } from '../lib/theme-rabbits';

export var useThemeRabbit = () => {
  var { theme, resolvedTheme } = useTheme();
  var {0: mounted, 1: setMounted} = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Prevent hydration mismatch
  var isDark = mounted ? (resolvedTheme === 'dark') : false;
  var rabbit = getRabbitPersonality(isDark);

  return {
    ...rabbit,
    isDark,
    mounted,
    theme: resolvedTheme
  };
};