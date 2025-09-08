import { Button } from '../../../components/ui/button'
import Link from 'next/link'

var OfflinePage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-950 dark:to-blue-950">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="space-y-4">
          <div className="text-9xl font-bold text-gray-600 dark:text-gray-400">
            📡
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Нет подключения
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Проверьте интернет-соединение 🌐
            <br />
            Кролик потерял связь с остальным миром! 🐰📶
          </p>
        </div>
        
        <div className="space-y-4">
          <Button 
            className="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
            onClick={() => window.location.reload()}
          >
            🔄 Проверить соединение
          </Button>
          
          <Link href="/" className="block">
            <Button 
              variant="outline" 
              className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400 dark:hover:bg-blue-950"
            >
              🏠 На главную
            </Button>
          </Link>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          <div className="space-y-2">
            <p>Проверьте:</p>
            <ul className="text-xs space-y-1">
              <li>• Подключение к Wi-Fi</li>
              <li>• Мобильные данные</li>
              <li>• Настройки сети</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OfflinePage