'use client';

import { useState, useEffect } from 'react';

export var ProfileInfo = ({ user, isEditing, onSave, onCancel }) => {
  var {0: username, 1: setUsername} = useState('');
  var {0: nickname, 1: setNickname} = useState('');
  var {0: email, 1: setEmail} = useState('');
  var {0: bio, 1: setBio} = useState('');
  var {0: location, 1: setLocation} = useState('');
  var {0: interests, 1: setInterests} = useState('');
  var {0: status, 1: setStatus} = useState('');
  var {0: isSaving, 1: setIsSaving} = useState(false);

  useEffect(() => {
    user ? (
      setUsername(user.username || ''),
      setNickname(localStorage.getItem(`nickname_${user.id}`) || ''),
      setEmail(user.email || ''),
      setBio(localStorage.getItem(`bio_${user.id}`) || ''),
      setLocation(localStorage.getItem(`location_${user.id}`) || ''),
      setInterests(localStorage.getItem(`interests_${user.id}`) || ''),
      setStatus(localStorage.getItem(`status_${user.id}`) || 'В сети')
    ) : null;
  }, [user]);

  var handleSave = () => {
    setIsSaving(true);
    user ? (
      localStorage.setItem(`nickname_${user.id}`, nickname.trim()),
      localStorage.setItem(`bio_${user.id}`, bio.trim()),
      localStorage.setItem(`location_${user.id}`, location.trim()),
      localStorage.setItem(`interests_${user.id}`, interests.trim()),
      localStorage.setItem(`status_${user.id}`, status.trim()),
      setTimeout(() => {
        setIsSaving(false);
        onSave();
      }, 500)
    ) : setIsSaving(false);
  };

  var handleCancel = () => {
    user ? (
      setUsername(user.username || ''),
      setNickname(localStorage.getItem(`nickname_${user.id}`) || ''),
      setEmail(user.email || ''),
      setBio(localStorage.getItem(`bio_${user.id}`) || ''),
      setLocation(localStorage.getItem(`location_${user.id}`) || ''),
      setInterests(localStorage.getItem(`interests_${user.id}`) || ''),
      setStatus(localStorage.getItem(`status_${user.id}`) || 'В сети'),
      onCancel()
    ) : null;
  };

  return (
    <div className="bg-gradient-to-br from-card via-card to-purple-50/10 dark:to-purple-950/10 p-4 sm:p-6 rounded-xl border-2 border-card-foreground/10 shadow-lg hover:shadow-xl transition-all duration-300">
      <h3 className="text-base sm:text-lg font-semibold mb-6 text-card-foreground flex items-center gap-3">
        <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center text-white">👤</div>
        Информация о профиле
      </h3>
      
      <div className="space-y-4">
        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              Имя пользователя:
            </label>
            {isEditing ? (
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                maxLength={30}
                placeholder="Введите имя пользователя"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {username || '👤 Не указано'}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              Никнейм:
            </label>
            {isEditing ? (
              <input
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                maxLength={20}
                placeholder="Ваш уникальный никнейм"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {nickname || '✨ Не указан'}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Email:
            </label>
            {isEditing ? (
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                placeholder="Введите адрес электронной почты"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {email || '📧 Не указано'}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-orange-500 rounded-full animate-pulse"></div>
              О себе:
            </label>
            {isEditing ? (
              <div className="space-y-2">
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground resize-none focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                  rows={4}
                  maxLength={200}
                  placeholder="Расскажите немного о себе..."
                />
                <div className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">Максимум 200 символов</span>
                  <span className={`font-medium ${bio.length >= 180 ? 'text-orange-500' : 'text-muted-foreground'}`}>
                    {bio.length}/200
                  </span>
                </div>
              </div>
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 min-h-[100px] flex items-start">
                <span className={bio ? 'text-card-foreground' : 'text-muted-foreground italic'}>
                  {bio || '📝 Расскажите немного о себе...'}
                </span>
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              Статус:
            </label>
            {isEditing ? (
              <input
                type="text"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                maxLength={50}
                placeholder="Что у вас сейчас происходит?"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {status || '📱 В сети'}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
              Местоположение:
            </label>
            {isEditing ? (
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                maxLength={50}
                placeholder="Город, страна"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {location || '🌍 Не указано'}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="space-y-2">
            <label className="text-sm font-semibold text-card-foreground flex items-center gap-2">
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-pulse"></div>
              Интересы:
            </label>
            {isEditing ? (
              <input
                type="text"
                value={interests}
                onChange={(e) => setInterests(e.target.value)}
                className="w-full px-4 py-3 border-2 border-muted-foreground/20 rounded-xl bg-background text-foreground focus:border-purple-500 focus:ring-2 focus:ring-purple-200 transition-all duration-200 hover:border-purple-300"
                maxLength={100}
                placeholder="Через запятую: музыка, спорт, книги"
              />
            ) : (
              <div className="px-4 py-3 bg-muted/50 rounded-xl border border-muted-foreground/20 font-medium">
                {interests || '❤️ Не указаны'}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        {isEditing ? (
          <>
            <button 
              onClick={handleSave} 
              disabled={isSaving}
              className="flex-1 w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg"
            >
              {isSaving ? '⏳ Сохранение...' : '💾 Сохранить'}
            </button>
            <button 
              onClick={handleCancel}
              disabled={isSaving}
              className="w-full sm:w-auto border border-input bg-background hover:bg-accent hover:text-accent-foreground px-4 py-2 rounded-lg"
            >
              ❌ Отмена
            </button>
          </>
        ) : (
          <button 
            onClick={() => onSave()}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground px-4 py-2 rounded-lg"
          >
            ✏️ Редактировать профиль
          </button>
        )}
      </div>
    </div>
  );
};