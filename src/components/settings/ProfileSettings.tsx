'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../auth/AuthContextProvider';
import { Button } from '../ui/button';
import { UserSearch } from './UserSearch';
import { useRouter } from 'next/navigation';
import { useProfile, useUpdateProfile } from '../../hooks/useProfile';

export var ProfileSettings = () => {
  var { user, logout } = useAuth();
  var router = useRouter();
  var {0: selectedRabbit, 1: setSelectedRabbit} = useState('happy');
  var {0: showSearch, 1: setShowSearch} = useState(false);
  var {0: isEditingProfile, 1: setIsEditingProfile} = useState(false);
  var {0: editUsername, 1: setEditUsername} = useState('');
  var {0: editEmail, 1: setEditEmail} = useState('');
  
  var { data: profile, isLoading } = useProfile(user?.id, { username: user?.username, email: user?.email });
  var updateProfileMutation = useUpdateProfile();

  var rabbitTypes = [
    { id: 'happy', name: 'Счастливый', emoji: '😊🐰', desc: 'Радостный кролик' },
    { id: 'cool', name: 'Крутой', emoji: '😎🐰', desc: 'Стильный кролик' },
    { id: 'sleepy', name: 'Сонный', emoji: '😴🐰', desc: 'Уставший кролик' },
    { id: 'love', name: 'Влюблённый', emoji: '😍🐰', desc: 'Романтичный кролик' },
    { id: 'smart', name: 'Умный', emoji: '🤓🐰', desc: 'Интеллектуальный кролик' },
    { id: 'party', name: 'Тусовщик', emoji: '🥳🐰', desc: 'Веселый кролик' }
  ];

  useEffect(() => {
    user ? (
      setSelectedRabbit(localStorage.getItem(`rabbit_${user.id}`) || 'happy')
    ) : null;
  }, [user]);

  useEffect(() => {
    profile ? (
      setEditUsername(profile.username || user?.username || ''),
      setEditEmail(profile.email || user?.email || '')
    ) : null;
  }, [profile, user]);

  var getCurrentRabbit = () => {
    var rabbit = rabbitTypes.find(r => r.id === selectedRabbit);
    return rabbit || rabbitTypes[0];
  };

  var handleCreateChat = (selectedUser: any) => {
    Promise.resolve()
      .then(() => {
        var chatId = `chat_${user.id}_${selectedUser.id}_${Date.now()}`;
        localStorage.setItem(`new_chat_${chatId}`, JSON.stringify({
          id: chatId,
          participants: [user, selectedUser],
          createdAt: new Date().toISOString(),
          lastMessage: `Чат создан с @${selectedUser.nickname}`
        }));
        return chatId;
      })
      .then((chatId) => {
        router.push(`/chat?new=${chatId}`);
      })
      .catch(() => {
        alert('Ошибка создания чата');
      });
  };

  var handleSaveRabbit = () => {
    user ? localStorage.setItem(`rabbit_${user.id}`, selectedRabbit) : null;
  };

  var handleSaveProfile = () => {
    user ? updateProfileMutation.mutate({
      userId: user.id,
      profileData: {
        username: editUsername.trim(),
        email: editEmail.trim(),
      }
    }, {
      onSuccess: () => {
        setIsEditingProfile(false);
      }
    }) : null;
  };

  var handleCancelProfile = () => {
    profile ? (
      setEditUsername(profile.username || user?.username || ''),
      setEditEmail(profile.email || user?.email || ''),
      setIsEditingProfile(false)
    ) : (
      setEditUsername(user?.username || ''),
      setEditEmail(user?.email || ''),
      setIsEditingProfile(false)
    );
  };

  var getProfileData = () => {
    return profile ? {
      username: profile.username || user?.username || '',
      email: profile.email || user?.email || ''
    } : {
      username: user?.username || '',
      email: user?.email || ''
    };
  };

  return (
    <div className="space-y-4 sm:space-y-6 max-w-full overflow-hidden">
      <div className="flex gap-4 mb-6">
        <Button
          onClick={() => setShowSearch(false)}
          variant={!showSearch ? 'default' : 'outline'}
          className="flex-1"
        >
          👤 Профиль
        </Button>
        <Button
          onClick={() => setShowSearch(true)}
          variant={showSearch ? 'default' : 'outline'}
          className="flex-1"
        >
          🔍 Поиск пользователей
        </Button>
      </div>

      {showSearch ? (
        <UserSearch onCreateChat={handleCreateChat} />
      ) : (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-card via-card to-purple-50/10 dark:to-purple-950/10 p-4 sm:p-6 rounded-xl border-2 border-card-foreground/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">👤</div>
              Информация о профиле
            </h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
                  Имя пользователя:
                </label>
                {isEditingProfile ? (
                  <input
                    type="text"
                    value={editUsername}
                    onChange={(e) => setEditUsername(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all duration-200 hover:border-blue-300 mt-2"
                    maxLength={30}
                    placeholder="Введите имя пользователя"
                  />
                ) : (
                  <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium mt-2">
                    {getProfileData().username ? `👤 ${getProfileData().username}` : '👤 Не указано'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  Email:
                </label>
                {isEditingProfile ? (
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-green-500 focus:ring-2 focus:ring-green-200 transition-all duration-200 hover:border-green-300 mt-2"
                    placeholder="Введите адрес электронной почты"
                  />
                ) : (
                  <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium mt-2">
                    {getProfileData().email ? `📧 ${getProfileData().email}` : '📧 Не указано'}
                  </div>
                )}
              </div>

              <div>
                <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                  ID пользователя:
                </label>
                <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium mt-2 font-mono text-sm">
                  {user?.id ? `🆔 ${user.id}` : '🆔 Не указан'}
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              {isEditingProfile ? (
                <>
                  <Button 
                    onClick={handleSaveProfile}
                    className="flex-1 w-full sm:w-auto"
                  >
                    💾 Сохранить изменения
                  </Button>
                  <Button 
                    onClick={handleCancelProfile}
                    variant="outline"
                    className="w-full sm:w-auto"
                  >
                    ❌ Отмена
                  </Button>
                </>
              ) : (
                <Button 
                  onClick={() => setIsEditingProfile(true)}
                  className="w-full"
                >
                  ✏️ Редактировать профиль
                </Button>
              )}
            </div>
          </div>

          <div className="bg-gradient-to-br from-card via-card to-pink-50/10 dark:to-pink-950/10 p-4 sm:p-6 rounded-xl border-2 border-card-foreground/10 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white">🐰</div>
              Выбор кролика-аватара
            </h3>
            
            <div className="mb-6">
              <div className="text-center p-6 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-2xl bg-gradient-to-br from-purple-50/80 via-pink-50/50 to-purple-50/80 dark:from-purple-900/30 dark:via-pink-900/20 dark:to-purple-900/30 shadow-inner hover:shadow-lg transition-all duration-300">
                <div className="relative inline-block">
                  <div className="text-5xl sm:text-7xl mb-3 animate-bounce">{getCurrentRabbit().emoji}</div>
                  <div className="absolute inset-0 animate-pulse bg-gradient-to-r from-purple-200 to-pink-200 dark:from-purple-600 dark:to-pink-600 rounded-full opacity-20 blur-xl"></div>
                </div>
                <div className="text-base sm:text-lg font-bold text-purple-700 dark:text-purple-300 mb-1">{getCurrentRabbit().name}</div>
                <div className="text-sm text-muted-foreground">{getCurrentRabbit().desc}</div>
                <div className="mt-3 flex justify-center">
                  <div className="px-3 py-1 bg-purple-100 dark:bg-purple-800/30 rounded-full text-xs font-medium text-purple-600 dark:text-purple-400">
                    Текущий выбор
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-6">
              {rabbitTypes.map((rabbit) => (
                <button
                  key={rabbit.id}
                  onClick={() => setSelectedRabbit(rabbit.id)}
                  className={`group p-3 sm:p-4 rounded-xl border-2 text-center transition-all duration-300 hover:scale-105 hover:shadow-lg relative overflow-hidden ${
                    selectedRabbit === rabbit.id
                      ? 'border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/40 dark:to-pink-900/40 shadow-lg scale-105'
                      : 'border-gray-200 dark:border-gray-700 hover:border-purple-300 bg-card hover:bg-purple-50/50 dark:hover:bg-purple-900/20'
                  }`}
                >
                  {selectedRabbit === rabbit.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-400/10 to-pink-400/10 animate-pulse"></div>
                  )}
                  <div className="relative z-10">
                    <div className={`text-2xl sm:text-3xl mb-2 transition-transform duration-300 group-hover:scale-110 ${selectedRabbit === rabbit.id ? 'animate-bounce' : ''}`}>
                      {rabbit.emoji}
                    </div>
                    <div className="text-xs sm:text-sm font-semibold truncate">{rabbit.name}</div>
                    <div className="text-xs text-muted-foreground mt-1 truncate">{rabbit.desc}</div>
                    {selectedRabbit === rabbit.id && (
                      <div className="mt-2">
                        <div className="w-2 h-2 bg-purple-500 rounded-full mx-auto animate-pulse"></div>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <Button onClick={handleSaveRabbit} className="w-full">
              💾 Сохранить выбор
            </Button>
          </div>

          <div className="bg-gradient-to-br from-card via-card to-red-50/10 dark:to-red-950/10 p-4 sm:p-6 rounded-xl border-2 border-red-300/50 dark:border-red-700/50 shadow-lg hover:shadow-xl transition-all duration-300">
            <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-orange-500 rounded-lg flex items-center justify-center text-white animate-pulse">⚠️</div>
              Опасная зона
            </h3>
            
            <div className="space-y-4">
              <div className="p-3 sm:p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-sm text-red-800 dark:text-red-200 mb-3">
                  Внимание: Это действие завершит вашу сессию и потребует повторного входа в систему.
                </p>
                <Button 
                  onClick={logout}
                  variant="outline"
                  className="w-full sm:w-auto border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400"
                >
                  🚪 Выйти из аккаунта
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};