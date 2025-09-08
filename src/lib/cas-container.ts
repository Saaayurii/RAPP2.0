import { prisma } from './prisma';
import crypto from 'crypto';

interface CASRecord<T = any> {
  id: string;
  data: T;
  hash: string;
  version: number;
  timestamp: number;
  prevHash?: string;
}

interface ConflictResolutionStrategy<T> {
  resolve: (current: CASRecord<T>, incoming: CASRecord<T>) => CASRecord<T>;
}

var defaultStrategy: ConflictResolutionStrategy<any> = {
  resolve: (current, incoming) => {
    return incoming.timestamp > current.timestamp ? incoming : current;
  }
};

var mergeStrategy: ConflictResolutionStrategy<any> = {
  resolve: (current, incoming) => {
    return {
      ...incoming,
      data: { ...current.data, ...incoming.data },
      version: Math.max(current.version, incoming.version) + 1,
      timestamp: Math.max(current.timestamp, incoming.timestamp),
    };
  }
};

export class CASContainer<T = any> {
  private tableName: string;
  private strategy: ConflictResolutionStrategy<T>;

  constructor(tableName: string, strategy: ConflictResolutionStrategy<T> = defaultStrategy) {
    this.tableName = tableName;
    this.strategy = strategy;
  }

  private generateHash = (data: T, version: number, prevHash?: string): string => {
    var content = JSON.stringify({ data, version, prevHash });
    return crypto.createHash('sha256').update(content).digest('hex');
  };

  public compareAndSwap = (id: string, expected: CASRecord<T> | null, newData: T): Promise<CASRecord<T> | null> => {
    return prisma.$transaction((tx) => {
      return (expected 
        ? tx.message.findUnique({ where: { id } })
            .then(current => {
              var metadata = current?.metadata as any;
          return current && metadata?.hash === expected.hash
                ? this.updateRecord(tx, id, newData, expected)
                : this.handleConflict(current, expected, newData);
            })
        : tx.message.findUnique({ where: { id } })
            .then(existing => {
              return !existing 
                ? this.createRecord(tx, id, newData)
                : null;
            })
      ) as Promise<CASRecord<T> | null>;
    });
  };

  private createRecord = (tx: any, id: string, data: T): Promise<CASRecord<T>> => {
    var version = 1;
    var timestamp = Date.now();
    var hash = this.generateHash(data, version);

    var record: CASRecord<T> = {
      id,
      data,
      hash,
      version,
      timestamp,
    };

    return tx.message.create({
      data: {
        id,
        content: JSON.stringify(data),
        metadata: { hash, version, timestamp },
        senderId: 'system',
        chatId: this.tableName,
        type: 'SYSTEM',
      }
    }).then(() => record);
  };

  private updateRecord = (tx: any, id: string, data: T, prev: CASRecord<T>): Promise<CASRecord<T>> => {
    var version = prev.version + 1;
    var timestamp = Date.now();
    var hash = this.generateHash(data, version, prev.hash);

    var record: CASRecord<T> = {
      id,
      data,
      hash,
      version,
      timestamp,
      prevHash: prev.hash,
    };

    return tx.message.update({
      where: { id },
      data: {
        content: JSON.stringify(data),
        metadata: { hash, version, timestamp, prevHash: prev.hash },
        updatedAt: new Date(),
      }
    }).then(() => record);
  };

  private handleConflict = (current: any, expected: CASRecord<T>, newData: T): CASRecord<T> | null => {
    return current 
      ? (() => {
          var metadata = current.metadata as any;
          var currentRecord: CASRecord<T> = {
            id: current.id,
            data: JSON.parse(current.content),
            hash: metadata?.hash || '',
            version: metadata?.version || 1,
            timestamp: metadata?.timestamp || current.createdAt.getTime(),
          };

          var newRecord: CASRecord<T> = {
            id: expected.id,
            data: newData,
            hash: this.generateHash(newData, expected.version + 1, expected.hash),
            version: expected.version + 1,
            timestamp: Date.now(),
          };

          return this.strategy.resolve(currentRecord, newRecord);
        })()
      : null;
  };

  public get = (id: string): Promise<CASRecord<T> | null> => {
    return prisma.message.findUnique({
      where: { id, chatId: this.tableName }
    }).then(result => {
      return result 
        ? (() => {
            var metadata = result.metadata as any;
            return {
              id: result.id,
              data: JSON.parse(result.content),
              hash: metadata?.hash || '',
              version: metadata?.version || 1,
              timestamp: metadata?.timestamp || result.createdAt.getTime(),
              prevHash: metadata?.prevHash,
            };
          })()
        : null;
    });
  };

  public getAll = (): Promise<CASRecord<T>[]> => {
    return prisma.message.findMany({
      where: { chatId: this.tableName },
      orderBy: { createdAt: 'asc' }
    }).then(results => {
      return results.map(result => {
        var metadata = result.metadata as any;
        return {
          id: result.id,
          data: JSON.parse(result.content),
          hash: metadata?.hash || '',
          version: metadata?.version || 1,
          timestamp: metadata?.timestamp || result.createdAt.getTime(),
          prevHash: metadata?.prevHash,
        };
      });
    });
  };

  public delete = (id: string, expected: CASRecord<T>): Promise<boolean> => {
    return prisma.$transaction((tx) => {
      return tx.message.findUnique({ where: { id } })
        .then(current => {
          var metadata = current?.metadata as any;
          return current && metadata?.hash === expected.hash
            ? tx.message.delete({ where: { id } }).then(() => true)
            : false;
        });
    });
  };
}

export var createMessageCAS = (): CASContainer<any> => {
  return new CASContainer('messages', mergeStrategy);
};

export var createUserCAS = (): CASContainer<any> => {
  return new CASContainer('users', defaultStrategy);
};

export var createCallCAS = (): CASContainer<any> => {
  return new CASContainer('calls', defaultStrategy);
};