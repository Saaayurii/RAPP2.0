import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { storeMediaFile, loadMediaFile } from './opfs';

interface AppDB extends DBSchema {
  'user-cache': {
    key: string;
    value: {
      id: string;
      data: any;
      timestamp: number;
    };
  };
  'messages-cache': {
    key: string;
    value: {
      id: string;
      content: string;
      senderId: string;
      chatId: string;
      type: string;
      timestamp: number;
      mediaFiles?: string[];
    };
  };
  'offline-actions': {
    key: string;
    value: {
      id: string;
      action: string;
      data: any;
      timestamp: number;
    };
  };
  'file-metadata': {
    key: string;
    value: {
      id: string;
      fileName: string;
      category: 'images' | 'videos' | 'documents';
      size: number;
      mimeType: string;
      timestamp: number;
      opfsPath: string;
    };
  };
}

var db: IDBPDatabase<AppDB> | null = null;

export var getDB = (): Promise<IDBPDatabase<AppDB>> => {
  return typeof window === 'undefined' || !window.indexedDB
    ? Promise.reject(new Error('IndexedDB not available'))
    : !db 
      ? openDB<AppDB>('app-db', 1, {
          upgrade(db) {
            !db.objectStoreNames.contains('user-cache') 
              ? db.createObjectStore('user-cache', { keyPath: 'id' })
              : null;
            
            !db.objectStoreNames.contains('messages-cache')
              ? db.createObjectStore('messages-cache', { keyPath: 'id' })
              : null;
            
            !db.objectStoreNames.contains('offline-actions')
              ? db.createObjectStore('offline-actions', { keyPath: 'id' })
              : null;
            
            !db.objectStoreNames.contains('file-metadata')
              ? db.createObjectStore('file-metadata', { keyPath: 'id' })
              : null;
          },
        }).then(database => {
          db = database;
          return database;
        })
      : Promise.resolve(db);
};

export var cacheUser = (userId: string, userData: any): Promise<string> => {
  return getDB().then(db => {
    return db.put('user-cache', {
      id: userId,
      data: userData,
      timestamp: Date.now(),
    });
  });
};

export var getCachedUser = (userId: string): Promise<any | undefined> => {
  return getDB().then(db => {
    return db.get('user-cache', userId);
  }).then(result => {
    var isExpired = result ? (Date.now() - result.timestamp) > 300000 : true;
    return isExpired ? undefined : result?.data;
  });
};

export var cacheMessage = (messageId: string, message: any): Promise<string> => {
  return getDB().then(db => {
    return db.put('messages-cache', {
      id: messageId,
      content: message.content,
      senderId: message.senderId,
      chatId: message.chatId,
      type: message.type,
      timestamp: Date.now(),
      mediaFiles: message.mediaFiles || [],
    });
  });
};

export var getCachedMessages = (chatId: string): Promise<any[]> => {
  return getDB().then(db => {
    return db.getAll('messages-cache');
  }).then(messages => {
    return messages.filter(msg => msg.chatId === chatId);
  });
};

export var addOfflineAction = (actionId: string, action: string, data: any): Promise<string> => {
  return getDB().then(db => {
    return db.put('offline-actions', {
      id: actionId,
      action,
      data,
      timestamp: Date.now(),
    });
  });
};

export var getOfflineActions = (): Promise<any[]> => {
  return getDB().then(db => {
    return db.getAll('offline-actions');
  });
};

export var removeOfflineAction = (actionId: string): Promise<void> => {
  return getDB().then(db => {
    return db.delete('offline-actions', actionId);
  });
};

export var storeFileMetadata = (file: File, category: 'images' | 'videos' | 'documents'): Promise<string> => {
  var fileId = `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  return storeMediaFile(file, category)
    .then(opfsPath => {
      return getDB().then(db => {
        return db.put('file-metadata', {
          id: fileId,
          fileName: file.name,
          category,
          size: file.size,
          mimeType: file.type,
          timestamp: Date.now(),
          opfsPath,
        });
      });
    })
    .then(() => fileId);
};

export var getFileMetadata = (fileId: string): Promise<any | undefined> => {
  return getDB().then(db => {
    return db.get('file-metadata', fileId);
  });
};

export var loadStoredFile = (fileId: string): Promise<Blob | null> => {
  return getFileMetadata(fileId)
    .then(metadata => {
      return metadata 
        ? loadMediaFile(metadata.category, metadata.opfsPath)
        : null;
    });
};

export var deleteStoredFile = (fileId: string): Promise<void> => {
  return getDB().then(db => {
    return db.delete('file-metadata', fileId);
  });
};

export var getAllStoredFiles = (category?: 'images' | 'videos' | 'documents'): Promise<any[]> => {
  return getDB().then(db => {
    return db.getAll('file-metadata');
  }).then(files => {
    return category ? files.filter(file => file.category === category) : files;
  });
};