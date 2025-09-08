import { Button } from '../components/ui/button'
import Link from 'next/link'

var NotFound = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="space-y-4">
          <div className="text-9xl font-bold text-purple-600 dark:text-purple-400">
            404
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Страница не найдена
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Упс! Эта страница убежала как кролик 🐰
            <br />
            Возможно, она была перемещена или удалена
          </p>
        </div>
        
        <div className="space-y-4">
          <Link href="/" className="block">
            <Button className="w-full bg-purple-600 hover:bg-purple-700 dark:bg-purple-500 dark:hover:bg-purple-600">
              🏠 На главную
            </Button>
          </Link>
          
          <Link href="/chat" className="block">
            <Button 
              variant="outline" 
              className="w-full border-purple-600 text-purple-600 hover:bg-purple-50 dark:border-purple-400 dark:text-purple-400 dark:hover:bg-purple-950"
            >
              💬 К чатам
            </Button>
          </Link>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          Если проблема повторяется, попробуйте обновить страницу
        </div>
      </div>
    </div>
  )
}

export default NotFound