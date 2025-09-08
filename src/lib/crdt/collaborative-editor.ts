'use client'

import * as Y from 'yjs'
import { IndexeddbPersistence } from 'y-indexeddb'
import { WebsocketProvider } from 'y-websocket'

export interface CollaborativeDocument {
  id: string
  doc: Y.Doc
  content: Y.Text
  metadata: Y.Map<any>
  awareness?: any
}

export interface DocumentEvent {
  type: 'content-changed' | 'user-joined' | 'user-left' | 'sync-complete'
  data: any
  userId?: string
}

var documents = new Map<string, CollaborativeDocument>()

export var createDocument = (docId: string) => {
  return new Promise<CollaborativeDocument>((resolve) => {
    documents.has(docId) ? (() => {
      resolve(documents.get(docId)!)
    })() : (() => {
      var doc = new Y.Doc()
      var content = doc.getText('content')
      var metadata = doc.getMap('metadata')
      
      // Setup IndexedDB persistence
      var indexeddbProvider = new IndexeddbPersistence(docId, doc)
      
      // Setup WebSocket provider for real-time sync
      var wsUrl = process.env.NEXT_PUBLIC_CRDT_WS_URL || 'ws://localhost:1234'
      var websocketProvider = new WebsocketProvider(wsUrl, docId, doc)
      
      var collaborativeDoc: CollaborativeDocument = {
        id: docId,
        doc,
        content,
        metadata,
        awareness: websocketProvider.awareness
      }
      
      documents.set(docId, collaborativeDoc)
      
      indexeddbProvider.on('synced', () => {
        resolve(collaborativeDoc)
      })
      
      // Fallback if IndexedDB sync takes too long
      setTimeout(() => {
        resolve(collaborativeDoc)
      }, 2000)
    })()
  })
}

export var insertText = (docId: string, position: number, text: string) => {
  return new Promise<void>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.content.insert(position, text)
      resolve()
    })() : reject(new Error('Document not found'))
  })
}

export var deleteText = (docId: string, position: number, length: number) => {
  return new Promise<void>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.content.delete(position, length)
      resolve()
    })() : reject(new Error('Document not found'))
  })
}

export var getText = (docId: string) => {
  return new Promise<string>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      resolve(doc.content.toString())
    })() : reject(new Error('Document not found'))
  })
}

export var setMetadata = (docId: string, key: string, value: any) => {
  return new Promise<void>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.metadata.set(key, value)
      resolve()
    })() : reject(new Error('Документ не найден'))
  })
}

export var getMetadata = (docId: string, key: string) => {
  return new Promise<any>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      resolve(doc.metadata.get(key))
    })() : reject(new Error('Документ не найден'))
  })
}

export var subscribeToChanges = (docId: string, callback: (event: DocumentEvent) => void) => {
  return new Promise<() => void>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      
      var contentObserver = () => {
        callback({
          type: 'content-changed',
          data: doc.content.toString()
        })
      }
      
      var awarenessChangeObserver = ({ added, removed }: { added: number[], removed: number[] }) => {
        added.forEach(clientId => {
          var user = doc.awareness?.getStates().get(clientId)
          user ? callback({
            type: 'user-joined',
            data: user,
            userId: clientId.toString()
          }) : null
        })
        
        removed.forEach(clientId => {
          callback({
            type: 'user-left',
            data: null,
            userId: clientId.toString()
          })
        })
      }
      
      doc.content.observe(contentObserver)
      doc.awareness ? doc.awareness.on('change', awarenessChangeObserver) : null
      
      var unsubscribe = () => {
        doc.content.unobserve(contentObserver)
        doc.awareness ? doc.awareness.off('change', awarenessChangeObserver) : null
      }
      
      resolve(unsubscribe)
    })() : reject(new Error('Документ не найден'))
  })
}

export var setUserCursor = (docId: string, userId: string, position: number, selection?: { from: number, to: number }) => {
  return new Promise<void>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.awareness ? (() => {
        doc.awareness.setLocalStateField('cursor', {
          userId,
          position,
          selection,
          timestamp: Date.now()
        })
        resolve()
      })() : resolve()
    })() : reject(new Error('Документ не найден'))
  })
}

export var getUserCursors = (docId: string) => {
  return new Promise<Array<{ userId: string, position: number, selection?: any }>>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.awareness ? (() => {
        var cursors: any[] = []
        doc.awareness.getStates().forEach((state: any, clientId: number) => {
          state.cursor ? cursors.push({
            ...state.cursor,
            clientId
          }) : null
        })
        resolve(cursors)
      })() : resolve([])
    })() : reject(new Error('Документ не найден'))
  })
}

export var closeDocument = (docId: string) => {
  return new Promise<void>((resolve) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      doc.doc.destroy()
      documents.delete(docId)
    })() : null
    resolve()
  })
}

export var getDocumentStats = (docId: string) => {
  return new Promise<{ length: number, users: number, lastModified: number }>((resolve, reject) => {
    documents.has(docId) ? (() => {
      var doc = documents.get(docId)!
      var stats = {
        length: doc.content.length,
        users: doc.awareness ? doc.awareness.getStates().size : 0,
        lastModified: doc.metadata.get('lastModified') || Date.now()
      }
      resolve(stats)
    })() : reject(new Error('Документ не найден'))
  })
}