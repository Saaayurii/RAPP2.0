'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginAction } from '../../app/actions/auth';

export var LoginForm = () => {
  var {0: loading, 1: setLoading} = useState(false);
  var {0: error, 1: setError} = useState('');
  var router = useRouter();

  var handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    var formData = new FormData(e.currentTarget);
    
    loginAction(formData)
      .then(result => {
        result.success 
          ? router.push('/chat')
          : setError(result.error || 'Ошибка входа');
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
      <h2 className="text-2xl font-bold text-center mb-6">Вход</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="emailOrUsername" className="block text-sm font-medium text-gray-700">
            Email или Username
          </label>
          <input
            type="text"
            id="emailOrUsername"
            name="emailOrUsername"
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
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            disabled={loading}
          />
        </div>

        {error ? (
          <div className="text-red-600 text-sm">{error}</div>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50"
        >
          {loading ? 'Входим...' : 'Войти'}
        </button>
      </form>
    </div>
  );
};