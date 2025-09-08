import { CallDemo } from '../../components/call/CallDemo'

export default function CallTestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-purple-900">
      <div className="container mx-auto p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Тест звонков
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Проверка функциональности аудио и видео звонков
          </p>
        </div>
        
        <CallDemo />
      </div>
    </div>
  )
}