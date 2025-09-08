
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const clearDatabase = async () => {
  try {
    console.log('🗑️ Начинаю очистку базы данных...')

    // Удаляем в правильном порядке из-за foreign keys
    console.log('Удаляю user_sessions...')
    await prisma.userSession.deleteMany({})
    
    console.log('Удаляю messages...')
    await prisma.message.deleteMany({})
    
    console.log('Удаляю calls...')
    await prisma.call.deleteMany({})
    
    console.log('Удаляю users...')
    await prisma.user.deleteMany({})

    console.log('✅ База данных полностью очищена!')
    
    // Проверяем количество записей
    const userCount = await prisma.user.count()
    const sessionCount = await prisma.userSession.count()
    const messageCount = await prisma.message.count()
    const callCount = await prisma.call.count()
    
    console.log(`📊 Статистика после очистки:`)
    console.log(`   Users: ${userCount}`)
    console.log(`   Sessions: ${sessionCount}`)
    console.log(`   Messages: ${messageCount}`)
    console.log(`   Calls: ${callCount}`)
    
  } catch (error) {
    console.error('❌ Ошибка при очистке базы данных:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

clearDatabase()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })