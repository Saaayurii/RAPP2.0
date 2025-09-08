import { Button } from '../../../components/ui/button'
import Link from 'next/link'

var ServerError = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-950 dark:to-orange-950">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="space-y-4">
          <div className="text-9xl font-bold text-red-600 dark:text-red-400">
            500
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Внутренняя ошибка сервера
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            На сервере произошла ошибка 🔧
            <br />
            Кролик уже бежит её исправлять! 🐰
          </p>
        </div>
        
        <div className="space-y-4">
          <Link href="/" className="block">
            <Button className="w-full bg-red-600 hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600">
              🏠 На главную
            </Button>
          </Link>
          
          <Button 
            variant="outline" 
            className="w-full border-red-600 text-red-600 hover:bg-red-50 dark:border-red-400 dark:text-red-400 dark:hover:bg-red-950"
            onClick={() => window.location.reload()}
          >
            🔄 Обновить страницу
          </Button>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          Если проблема не исчезает, попробуйте зайти позже
        </div>
      </div>
    </div>
  )
}

export default ServerError