var isOPFSSupported = (): boolean => {
  return typeof window !== 'undefined' && 'navigator' in window && 'storage' in navigator && 'getDirectory' in navigator.storage;
};

var getOPFSRoot = (): Promise<FileSystemDirectoryHandle> => {
  return !isOPFSSupported() 
    ? Promise.reject(new Error('OPFS not supported'))
    : navigator.storage.getDirectory();
};

export var createOPFSDirectory = (name: string): Promise<FileSystemDirectoryHandle> => {
  return getOPFSRoot().then(root => {
    return root.getDirectoryHandle(name, { create: true });
  });
};

export var writeOPFSFile = (dirName: string, fileName: string, data: ArrayBuffer | Uint8Array | string): Promise<void> => {
  return createOPFSDirectory(dirName)
    .then(dir => dir.getFileHandle(fileName, { create: true }))
    .then(fileHandle => fileHandle.createWritable())
    .then(writable => {
      var writeData: FileSystemWriteChunkType = typeof data === 'string' ? data : data as any;
      return writable.write(writeData).then(() => writable.close());
    });
};

export var readOPFSFile = (dirName: string, fileName: string): Promise<ArrayBuffer> => {
  return createOPFSDirectory(dirName)
    .then(dir => dir.getFileHandle(fileName))
    .then(fileHandle => fileHandle.getFile())
    .then(file => file.arrayBuffer());
};

export var deleteOPFSFile = (dirName: string, fileName: string): Promise<void> => {
  return createOPFSDirectory(dirName)
    .then(dir => dir.removeEntry(fileName));
};

export var listOPFSFiles = (dirName: string): Promise<string[]> => {
  return createOPFSDirectory(dirName)
    .then(async (dir) => {
      var files: string[] = [];
      for await (var [name] of (dir as any).entries()) {
        files.push(name);
      }
      return files;
    });
};

export var getOPFSFileSize = (dirName: string, fileName: string): Promise<number> => {
  return createOPFSDirectory(dirName)
    .then(dir => dir.getFileHandle(fileName))
    .then(fileHandle => fileHandle.getFile())
    .then(file => file.size);
};

export var storeMediaFile = (file: File, category: 'images' | 'videos' | 'documents'): Promise<string> => {
  var fileName = `${Date.now()}-${file.name}`;
  return file.arrayBuffer()
    .then(buffer => writeOPFSFile(category, fileName, buffer))
    .then(() => fileName);
};

export var loadMediaFile = (category: 'images' | 'videos' | 'documents', fileName: string): Promise<Blob> => {
  return readOPFSFile(category, fileName)
    .then(buffer => new Blob([buffer]));
};