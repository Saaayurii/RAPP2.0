export var getThemeRabbit = (isDark?: boolean) => {
  return isDark ? '😈🐰' : '😊🐰';
};

export var getThemeRabbitEmoji = (isDark?: boolean) => {
  return isDark ? '😈' : '😊';
};

export var getThemeRabbitStyle = (isDark?: boolean) => {
  return isDark 
    ? 'from-red-600 via-purple-600 to-black' 
    : 'from-purple-600 via-pink-500 to-purple-600';
};

export var getThemeRabbitBorder = (isDark?: boolean) => {
  return isDark
    ? 'border-red-500/50 dark:border-red-400/50'
    : 'border-purple-200/50 dark:border-purple-700/50';
};

export var getThemeRabbitText = (isDark?: boolean) => {
  return isDark ? 'Злой кролик-дьявол активирован!' : 'Добрый кролик готов к работе!';
};

export var getRabbitPersonality = (isDark?: boolean) => ({
  emoji: isDark ? '😈' : '🐰',
  face: isDark ? '😈' : '🐰',
  name: isDark ? 'Дьявол-кролик' : 'Добрый кролик',
  mood: isDark ? 'злой' : 'счастливый',
  color: isDark ? 'text-red-500' : 'text-purple-500',
  bg: isDark ? 'from-red-600 via-purple-600 to-black' : 'from-purple-600 via-pink-500 to-purple-600',
  shadow: isDark ? 'shadow-red-500/30' : 'shadow-purple-500/30',
  border: isDark ? 'border-red-500' : 'border-purple-500',
  description: isDark ? 'Темные силы пробуждены...' : 'Солнечный день прекрасен!'
});