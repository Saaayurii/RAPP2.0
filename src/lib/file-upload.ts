'use client'

import { nanoid } from 'nanoid'
import { security } from './security'
import { config } from './config'

export interface FileUpload {
  id: string
  name: string
  size: number
  type: string
  url?: string
  preview?: string
  progress: number
  status: 'pending' | 'uploading' | 'completed' | 'failed'
  error?: string
  hash?: string
}

export interface UploadOptions {
  maxSize?: number
  allowedTypes?: string[]
  compress?: boolean
  generatePreview?: boolean
  onProgress?: (progress: number) => void
}

var uploads = new Map<string, FileUpload>()

export var validateFile = (file: File, options: UploadOptions = {}) => {
  return new Promise<{ valid: boolean, error?: string }>((resolve) => {
    var maxSize = options.maxSize || config.app.maxFileSize
    var allowedTypes = options.allowedTypes || config.app.supportedFileTypes
    
    file.size > maxSize ? (() => {
      resolve({ 
        valid: false, 
        error: `Размер файла должен быть меньше ${Math.round(maxSize / 1024 / 1024)}МБ` 
      })
    })() : !security.isValidFileType(file, allowedTypes) ? (() => {
      resolve({ 
        valid: false, 
        error: 'Тип файла не поддерживается' 
      })
    })() : (() => {
      resolve({ valid: true })
    })()
  })
}

export var generatePreview = (file: File) => {
  return new Promise<string | null>((resolve) => {
    file.type.startsWith('image/') ? (() => {
      var reader = new FileReader()
      reader.onload = () => {
        var img = new Image()
        img.onload = () => {
          var canvas = document.createElement('canvas')
          var ctx = canvas.getContext('2d')
          
          // Calculate thumbnail dimensions (max 200x200)
          var maxSize = 200
          var ratio = Math.min(maxSize / img.width, maxSize / img.height)
          canvas.width = img.width * ratio
          canvas.height = img.height * ratio
          
          ctx ? (() => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
            resolve(canvas.toDataURL('image/jpeg', 0.8))
          })() : resolve(null)
        }
        img.onerror = () => resolve(null)
        img.src = reader.result as string
      }
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(file)
    })() : resolve(null)
  })
}

export var compressImage = (file: File, quality = 0.8) => {
  return new Promise<File>((resolve) => {
    !file.type.startsWith('image/') ? (() => {
      resolve(file)
    })() : (() => {
      var reader = new FileReader()
      reader.onload = () => {
        var img = new Image()
        img.onload = () => {
          var canvas = document.createElement('canvas')
          var ctx = canvas.getContext('2d')
          
          // Calculate compressed dimensions (max 1920x1920)
          var maxSize = 1920
          var ratio = file.size > 1024 * 1024 ? Math.min(maxSize / img.width, maxSize / img.height) : 1
          canvas.width = img.width * ratio
          canvas.height = img.height * ratio
          
          ctx ? (() => {
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
            canvas.toBlob((blob) => {
              blob ? (() => {
                var compressedFile = new File([blob], file.name, {
                  type: file.type,
                  lastModified: file.lastModified
                })
                resolve(compressedFile)
              })() : resolve(file)
            }, file.type, quality)
          })() : resolve(file)
        }
        img.onerror = () => resolve(file)
        img.src = reader.result as string
      }
      reader.onerror = () => resolve(file)
      reader.readAsDataURL(file)
    })()
  })
}

export var uploadFile = (file: File, options: UploadOptions = {}) => {
  return new Promise<FileUpload>((resolve, reject) => {
    var fileId = nanoid()
    
    var upload: FileUpload = {
      id: fileId,
      name: file.name,
      size: file.size,
      type: file.type,
      progress: 0,
      status: 'pending'
    }
    
    uploads.set(fileId, upload)
    
    validateFile(file, options)
      .then(({ valid, error }) => {
        !valid ? (() => {
          upload.status = 'failed'
          upload.error = error
          reject(new Error(error))
          return
        })() : null
        
        upload.status = 'uploading'
        
        var processFile = () => {
          // Generate file hash for deduplication
          security.generateFileHash(file)
            .then((hash) => {
              upload.hash = hash
              
              // Generate preview if needed
              return options.generatePreview ? 
                generatePreview(file) : 
                Promise.resolve(null)
            })
            .then((preview) => {
              upload.preview = preview || undefined
              
              // Compress if needed
              return options.compress && file.type.startsWith('image/') ? 
                compressImage(file) : 
                Promise.resolve(file)
            })
            .then((processedFile) => {
              // Simulate upload progress
              var progress = 0
              var interval = setInterval(() => {
                progress += Math.random() * 20
                progress > 100 ? (() => {
                  progress = 100
                  clearInterval(interval)
                })() : null
                
                upload.progress = Math.round(progress)
                options.onProgress ? options.onProgress(upload.progress) : null
                
                progress >= 100 ? (() => {
                  // Mock upload completion - replace with real upload
                  upload.status = 'completed'
                  upload.url = `https://files.rapp.app/${upload.id}/${encodeURIComponent(file.name)}`
                  resolve(upload)
                })() : null
              }, 100)
            })
            .catch((error) => {
              upload.status = 'failed'
              upload.error = error.message
              reject(error)
            })
        }
        
        processFile()
      })
      .catch((error) => {
        upload.status = 'failed'
        upload.error = error.message
        reject(error)
      })
  })
}

export var uploadMultipleFiles = (files: File[], options: UploadOptions = {}) => {
  return Promise.all(
    Array.from(files).map(file => uploadFile(file, options))
  )
}

export var getUploadStatus = (uploadId: string) => {
  return uploads.get(uploadId) || null
}

export var cancelUpload = (uploadId: string) => {
  return new Promise<void>((resolve) => {
    var upload = uploads.get(uploadId)
    upload ? (() => {
      upload.status = 'failed'
      upload.error = 'Upload cancelled'
    })() : null
    resolve()
  })
}

export var removeUpload = (uploadId: string) => {
  return new Promise<void>((resolve) => {
    uploads.delete(uploadId)
    resolve()
  })
}

export var clearCompletedUploads = () => {
  return new Promise<void>((resolve) => {
    uploads.forEach((upload, id) => {
      upload.status === 'completed' || upload.status === 'failed' ? (() => {
        uploads.delete(id)
      })() : null
    })
    resolve()
  })
}

export var getFileIcon = (fileType: string) => {
  return fileType.startsWith('image/') ? '🖼️' :
         fileType.startsWith('video/') ? '🎥' :
         fileType.startsWith('audio/') ? '🎵' :
         fileType.includes('pdf') ? '📄' :
         fileType.includes('document') || fileType.includes('word') ? '📝' :
         fileType.includes('spreadsheet') || fileType.includes('excel') ? '📊' :
         fileType.includes('presentation') || fileType.includes('powerpoint') ? '📈' :
         fileType.includes('zip') || fileType.includes('rar') ? '🗜️' :
         '📎'
}

export var formatFileSize = (bytes: number) => {
  bytes === 0 ? '0 B' :
  bytes < 1024 ? `${bytes} B` :
  bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` :
  bytes < 1024 * 1024 * 1024 ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` :
  `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`
}