'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerAction } from '../../app/actions/auth';

export var RegisterForm = () => {
  var {0: loading, 1: setLoading} = useState(false);
  var {0: error, 1: setError} = useState('');
  var {0: success, 1: setSuccess} = useState(false);
  var router = useRouter();

  var handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    var formData = new FormData(e.currentTarget);
    var password = formData.get('password') as string;
    var confirmPassword = formData.get('confirmPassword') as string;

    password !== confirmPassword 
      ? (() => {
          setError('Пароли не совпадают');
          setLoading(false);
        })()
      : registerAction(formData)
          .then(result => {
            result.success 
              ? (() => {
                  setSuccess(true);
                  setTimeout(() => router.push('/auth?tab=login'), 2000);
                })()
              : setError(result.error || 'Ошибка регистрации');
          })
          .catch(() => {
            setError('Ошибка сервера');
          })
          .finally(() => {
            setLoading(false);
          });
  };

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-center mb-6">Регистрация</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            id="email"
            name="email"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700">
            Username
          </label>
          <input
            type="text"
            id="username"
            name="username"
            required
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Пароль
          </label>
          <input
            type="password"
            id="password"
            name="password"
            required
            minLength={6}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>

        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
            Подтвердите пароль
          </label>
          <input
            type="password"
            id="confirmPassword"
            name="confirmPassword"
            required
            minLength={6}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>

        {error ? (
          <div className="text-red-600 text-sm">{error}</div>
        ) : null}

        {success ? (
          <div className="text-green-600 text-sm">
            Регистрация успешна! Перенаправляем на страницу входа...
          </div>
        ) : null}

        <button
          type="submit"
          disabled={loading || success}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Регистрируем...' : 'Зарегистрироваться'}
        </button>
      </form>
    </div>
  );
};