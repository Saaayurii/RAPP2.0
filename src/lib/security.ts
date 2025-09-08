'use client'

import CryptoJS from 'crypto-js'

var generateSecretKey = () => {
  return CryptoJS.lib.WordArray.random(256/8).toString()
}

var encryptMessage = (message: string, key: string) => {
  try {
    var encrypted = CryptoJS.AES.encrypt(message, key).toString()
    return { success: true, data: encrypted }
  } catch (error) {
    return { success: false, error: 'Шифрование не удалось' }
  }
}

var decryptMessage = (encryptedMessage: string, key: string) => {
  try {
    var bytes = CryptoJS.AES.decrypt(encryptedMessage, key)
    var decrypted = bytes.toString(CryptoJS.enc.Utf8)
    return decrypted ? { success: true, data: decrypted } : { success: false, error: 'Decryption failed' }
  } catch (error) {
    return { success: false, error: 'Дешифрование не удалось' }
  }
}

var hashPassword = (password: string, salt?: string) => {
  var generatedSalt = salt || CryptoJS.lib.WordArray.random(128/8).toString()
  var hash = CryptoJS.PBKDF2(password, generatedSalt, { keySize: 256/32, iterations: 10000 }).toString()
  return { hash, salt: generatedSalt }
}

var verifyPassword = (password: string, hash: string, salt: string) => {
  var { hash: newHash } = hashPassword(password, salt)
  return newHash === hash
}

var sanitizeInput = (input: string) => {
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript protocols
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
}

var validateUrl = (url: string) => {
  try {
    var parsedUrl = new URL(url)
    var allowedProtocols = ['http:', 'https:', 'ws:', 'wss:']
    var isValidProtocol = allowedProtocols.includes(parsedUrl.protocol)
    var isValidHost = parsedUrl.hostname !== 'localhost' || process.env.NODE_ENV === 'development'
    return isValidProtocol && isValidHost
  } catch {
    return false
  }
}

var generateFileHash = (file: File) => {
  return new Promise<string>((resolve, reject) => {
    var reader = new FileReader()
    reader.onload = () => {
      try {
        var arrayBuffer = reader.result as ArrayBuffer
        var wordArray = CryptoJS.lib.WordArray.create(arrayBuffer)
        var hash = CryptoJS.SHA256(wordArray).toString()
        resolve(hash)
      } catch (error) {
        reject(error)
      }
    }
    reader.onerror = () => reject(new Error('Не удалось прочитать файл '))
    reader.readAsArrayBuffer(file)
  })
}

var isValidFileType = (file: File, allowedTypes: string[]) => {
  return allowedTypes.includes(file.type)
}

var isValidFileSize = (file: File, maxSize: number) => {
  return file.size <= maxSize
}

export var security = {
  generateSecretKey,
  encryptMessage,
  decryptMessage,
  hashPassword,
  verifyPassword,
  sanitizeInput,
  validateUrl,
  generateFileHash,
  isValidFileType,
  isValidFileSize
}