import { Button } from '../../../components/ui/button'
import Link from 'next/link'

var Forbidden = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="space-y-4">
          <div className="text-9xl font-bold text-orange-600 dark:text-orange-400">
            403
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Доступ запрещён
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            У вас нет прав для просмотра этой страницы 🚫
            <br />
            Кролик охраняет эту территорию! 🐰🛡️
          </p>
        </div>
        
        <div className="space-y-4">
          <Link href="/" className="block">
            <Button className="w-full bg-orange-600 hover:bg-orange-700 dark:bg-orange-500 dark:hover:bg-orange-600">
              🏠 На главную
            </Button>
          </Link>
          
          <Link href="/auth" className="block">
            <Button 
              variant="outline" 
              className="w-full border-orange-600 text-orange-600 hover:bg-orange-50 dark:border-orange-400 dark:text-orange-400 dark:hover:bg-orange-950"
            >
              🔐 Войти в аккаунт
            </Button>
          </Link>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          Если вы считаете, что это ошибка, свяжитесь с поддержкой
        </div>
      </div>
    </div>
  )
}

export default Forbidden