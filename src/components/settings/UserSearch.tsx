'use client';

import { useState } from 'react';
import { User, MessageCircle, UserPlus } from 'lucide-react';

export var UserSearch = ({ onCreateChat }) => {
  var {0: searchQuery, 1: setSearchQuery} = useState('');
  var {0: searchResults, 1: setSearchResults} = useState([]);
  var {0: isSearching, 1: setIsSearching} = useState(false);

  var mockUsers = [
    {
      id: 1,
      nickname: 'techguru',
      username: 'Александр',
      status: 'Изучаю React',
      location: 'Москва, Россия',
      interests: 'программирование, музыка',
      rabbit: '🤓🐰',
      online: true
    },
    {
      id: 2,
      nickname: 'musiclover',
      username: 'Мария',
      status: 'Слушаю джаз',
      location: 'СПб, Россия',
      interests: 'музыка, кино, книги',
      rabbit: '😍🐰',
      online: false
    },
    {
      id: 3,
      nickname: 'sportsfan',
      username: 'Дмитрий',
      status: 'Тренируюсь',
      location: 'Казань, Россия',
      interests: 'спорт, путешествия',
      rabbit: '😊🐰',
      online: true
    }
  ];

  var handleSearch = () => {
    searchQuery.trim() ? (
      setIsSearching(true),
      setTimeout(() => {
        var filtered = mockUsers.filter(user => 
          user.nickname.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.interests.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.location.toLowerCase().includes(searchQuery.toLowerCase())
        );
        setSearchResults(filtered);
        setIsSearching(false);
      }, 800)
    ) : setSearchResults([]);
  };

  var clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="bg-gradient-to-br from-card via-card to-blue-50/10 dark:to-blue-950/10 p-4 sm:p-6 rounded-xl border-2 border-card-foreground/10 shadow-lg hover:shadow-xl transition-all duration-300">
      <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white">
          🔍
        </div>
        Поиск пользователей
      </h3>

      <div className="space-y-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' ? handleSearch() : null}
            className="flex-1 px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 hover:border-blue-300"
            placeholder="Поиск по никнейму, имени, интересам..."
            maxLength={50}
          />
          <button
            onClick={handleSearch}
            disabled={!searchQuery.trim() || isSearching}
            className="px-6 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-xl transition-all duration-200 font-medium"
          >
            {isSearching ? '⏳' : '🔍'}
          </button>
          {searchResults.length > 0 && (
            <button
              onClick={clearSearch}
              className="px-4 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-xl transition-all duration-200"
            >
              ❌
            </button>
          )}
        </div>

        {isSearching && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
            <p className="mt-2 text-sm text-muted-foreground">Поиск пользователей...</p>
          </div>
        )}

        {searchResults.length > 0 && !isSearching && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Найдено пользователей: {searchResults.length}
            </p>
            
            {searchResults.map(user => (
              <div
                key={user.id}
                className="bg-background border border-muted-foreground/20 rounded-xl p-4 hover:shadow-md transition-all duration-200"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="text-3xl">
                      {user.rabbit}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-card-foreground">
                          @{user.nickname}
                        </h4>
                        <div className={`w-2 h-2 rounded-full ${
                          user.online ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                        }`}></div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-1">
                        {user.username}
                      </p>
                      
                      <p className="text-sm text-blue-600 dark:text-blue-400 mb-2">
                        {user.status}
                      </p>
                      
                      <div className="flex flex-wrap gap-2 text-xs">
                        <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-full">
                          📍 {user.location}
                        </span>
                        {user.interests.split(',').map((interest, idx) => (
                          <span
                            key={idx}
                            className="px-2 py-1 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 rounded-full"
                          >
                            ❤️ {interest.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <button
                      onClick={() => onCreateChat(user)}
                      className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-all duration-200 text-sm"
                      title="Создать чат"
                    >
                      💬
                    </button>
                    <button
                      className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-all duration-200 text-sm"
                      title="Добавить в друзья"
                    >
                      👥
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {searchResults.length === 0 && searchQuery.trim() && !isSearching && (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">😔</div>
            <p className="text-muted-foreground">
              Пользователи не найдены
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Попробуйте изменить запрос
            </p>
          </div>
        )}

        {!searchQuery.trim() && searchResults.length === 0 && (
          <div className="text-center py-8">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-muted-foreground">
              Введите запрос для поиска пользователей
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Можно искать по никнейму, имени, интересам или местоположению
            </p>
          </div>
        )}
      </div>
    </div>
  );
};