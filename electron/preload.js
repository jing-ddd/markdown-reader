const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // 文件操作
  readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
  writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
  readDirectory: (dirPath) => ipcRenderer.invoke('read-directory', dirPath),
  saveFileDialog: (content) => ipcRenderer.invoke('save-file-dialog', content),
  createNewFile: () => ipcRenderer.invoke('create-new-file'),
  openFileDialog: () => ipcRenderer.invoke('open-file-dialog'),
  openFolderDialog: () => ipcRenderer.invoke('open-folder-dialog'),
  checkIsDirectory: (filePath) => ipcRenderer.invoke('check-is-directory', filePath),
  deleteFile: (filePath) => ipcRenderer.invoke('delete-file', filePath),
  renameFile: (oldPath, newPath) => ipcRenderer.invoke('rename-file', oldPath, newPath),
  createFileInFolder: (folderPath, fileName) => ipcRenderer.invoke('create-file-in-folder', folderPath, fileName),
  
  // GitHub相关
  loadGithubConfig: () => ipcRenderer.invoke('load-github-config'),
  saveGithubConfig: (config) => ipcRenderer.invoke('save-github-config', config),
  publishToGithub: (data) => ipcRenderer.invoke('publish-to-github', data),
  testGithubConnection: () => ipcRenderer.invoke('test-github-connection'),
  
  // 导出功能
  exportPDF: (htmlContent) => ipcRenderer.invoke('export-pdf', htmlContent),
  exportHTML: (htmlContent) => ipcRenderer.invoke('export-html', htmlContent),
  
  // 事件监听
  onFileOpened: (callback) => ipcRenderer.on('file-opened', (event, data) => callback(data)),
  onFolderOpened: (callback) => ipcRenderer.on('folder-opened', (event, path) => callback(path)),
  onSaveFile: (callback) => ipcRenderer.on('save-file', () => callback()),
  
  // 移除监听器
  removeAllListeners: (channel) => ipcRenderer.removeAllListeners(channel)
});