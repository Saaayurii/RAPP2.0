import { Button } from '../../../components/ui/button'
import Link from 'next/link'

var ServiceUnavailable = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-950 dark:to-orange-950">
      <div className="text-center space-y-8 p-8 max-w-md">
        <div className="space-y-4">
          <div className="text-9xl font-bold text-yellow-600 dark:text-yellow-400">
            503
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            Сервис недоступен
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Сервер временно недоступен ⚙️
            <br />
            Кролик проводит техническое обслуживание! 🐰🔧
          </p>
        </div>
        
        <div className="space-y-4">
          <Button 
            className="w-full bg-yellow-600 hover:bg-yellow-700 dark:bg-yellow-500 dark:hover:bg-yellow-600"
            onClick={() => window.location.reload()}
          >
            🔄 Попробовать снова
          </Button>
          
          <Link href="/" className="block">
            <Button 
              variant="outline" 
              className="w-full border-yellow-600 text-yellow-600 hover:bg-yellow-50 dark:border-yellow-400 dark:text-yellow-400 dark:hover:bg-yellow-950"
            >
              🏠 На главную
            </Button>
          </Link>
        </div>
        
        <div className="pt-4 text-sm text-gray-500 dark:text-gray-400">
          Обычно это занимает всего несколько минут
        </div>
      </div>
    </div>
  )
}

export default ServiceUnavailable