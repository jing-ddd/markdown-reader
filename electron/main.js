const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      webSecurity: false
    },
    acceptFirstMouse: true
  });

  // 处理链接点击 - 使用外部浏览器打开
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // 开发环境判断
  const isDev = !app.isPackaged;
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '新建文件',
          accelerator: 'CmdOrCtrl+N',
          click: () => createNewFile()
        },
        { type: 'separator' },
        {
          label: '打开文件',
          accelerator: 'CmdOrCtrl+O',
          click: () => openFileDialog()
        },
        {
          label: '打开文件夹',
          accelerator: 'CmdOrCtrl+Shift+O',
          click: () => openFolderDialog()
        },
        { type: 'separator' },
        {
          label: '保存',
          accelerator: 'CmdOrCtrl+S',
          click: () => mainWindow.webContents.send('save-file')
        },
        { type: 'separator' },
        {
          label: '退出',
          accelerator: 'CmdOrCtrl+Q',
          click: () => app.quit()
        }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '撤销', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
        { label: '重做', accelerator: 'CmdOrCtrl+Y', role: 'redo' },
        { type: 'separator' },
        { label: '剪切', accelerator: 'CmdOrCtrl+X', role: 'cut' },
        { label: '复制', accelerator: 'CmdOrCtrl+C', role: 'copy' },
        { label: '粘贴', accelerator: 'CmdOrCtrl+V', role: 'paste' },
        { label: '全选', accelerator: 'CmdOrCtrl+A', role: 'selectall' }
      ]
    },
    {
      label: '视图',
      submenu: [
        { label: '重新加载', accelerator: 'CmdOrCtrl+R', role: 'reload' },
        { label: '开发者工具', accelerator: 'F12', role: 'toggledevtools' },
        { type: 'separator' },
        { label: '全屏', accelerator: 'F11', role: 'togglefullscreen' }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

async function openFileDialog() {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: '支持的文件', extensions: ['md', 'markdown', 'txt', 'html', 'htm', 'json', 'xml', 'csv', 'yaml', 'yml', 'log', 'ini', 'conf', 'cfg', 'sh', 'bat', 'ps1', 'py', 'js', 'ts', 'jsx', 'tsx', 'css', 'scss', 'less'] },
      { name: 'Markdown文件', extensions: ['md', 'markdown'] },
      { name: '文本文件', extensions: ['txt', 'log'] },
      { name: '网页文件', extensions: ['html', 'htm'] },
      { name: '数据文件', extensions: ['json', 'xml', 'csv', 'yaml', 'yml'] },
      { name: '代码文件', extensions: ['js', 'ts', 'jsx', 'tsx', 'py', 'sh', 'bat', 'ps1', 'css', 'scss', 'less'] },
      { name: '配置文件', extensions: ['ini', 'conf', 'cfg'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    const content = fs.readFileSync(filePath, 'utf-8');
    mainWindow.webContents.send('file-opened', { filePath, content });
  }
}

async function createNewFile() {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'Markdown文件', extensions: ['md'] },
      { name: '文本文件', extensions: ['txt'] }
    ],
    defaultPath: '未命名.md'
  });

  if (!result.canceled) {
    const defaultContent = `# 新文档\n\n在这里开始编写...\n`;
    fs.writeFileSync(result.filePath, defaultContent, 'utf-8');
    // 不发送file-opened事件，让渲染进程自己处理
  }
}

async function openFolderDialog() {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const folderPath = result.filePaths[0];
    mainWindow.webContents.send('folder-opened', folderPath);
  }
}

// IPC处理
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    fs.writeFileSync(filePath, content, 'utf-8');
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('read-directory', async (event, dirPath) => {
  try {
    const items = fs.readdirSync(dirPath, { withFileTypes: true });
    const result = items.map(item => ({
      name: item.name,
      path: path.join(dirPath, item.name),
      isDirectory: item.isDirectory()
    }));
    return { success: true, items: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('export-pdf', async (event, htmlContent) => {
  const win = new BrowserWindow({ show: false });
  win.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);
  
  return new Promise((resolve) => {
    win.webContents.on('did-finish-load', async () => {
      const data = await win.webContents.printToPDF({});
      const result = await dialog.showSaveDialog(mainWindow, {
        filters: [{ name: 'PDF文件', extensions: ['pdf'] }]
      });
      
      if (!result.canceled) {
        fs.writeFileSync(result.filePath, data);
        resolve({ success: true });
      } else {
        resolve({ success: false, error: '用户取消' });
      }
      win.close();
    });
  });
});

ipcMain.handle('export-html', async (event, htmlContent) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [{ name: 'HTML文件', extensions: ['html'] }]
  });

  if (!result.canceled) {
    fs.writeFileSync(result.filePath, htmlContent, 'utf-8');
    return { success: true };
  }
  return { success: false, error: '用户取消' };
});

ipcMain.handle('save-file-dialog', async (event, content) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'Markdown文件', extensions: ['md'] },
      { name: '文本文件', extensions: ['txt'] },
      { name: 'HTML文件', extensions: ['html'] },
      { name: 'JSON文件', extensions: ['json'] },
      { name: 'XML文件', extensions: ['xml'] },
      { name: 'CSV文件', extensions: ['csv'] },
      { name: 'YAML文件', extensions: ['yaml', 'yml'] },
      { name: '代码文件', extensions: ['js', 'ts', 'py', 'sh'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  });

  if (!result.canceled) {
    fs.writeFileSync(result.filePath, content, 'utf-8');
    return { success: true, filePath: result.filePath };
  }
  return { success: false, error: '用户取消' };
});

ipcMain.handle('create-new-file', async (event) => {
  const result = await dialog.showSaveDialog(mainWindow, {
    filters: [
      { name: 'Markdown文件', extensions: ['md'] },
      { name: '文本文件', extensions: ['txt'] }
    ],
    defaultPath: '未命名.md'
  });

  if (!result.canceled) {
    const defaultContent = `# 新文档\n\n在这里开始编写...\n`;
    fs.writeFileSync(result.filePath, defaultContent, 'utf-8');
    return { success: true, filePath: result.filePath, content: defaultContent };
  }
  return { success: false, error: '用户取消' };
});

ipcMain.handle('open-file-dialog', async (event) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: '支持的文件', extensions: ['md', 'markdown', 'txt', 'html', 'htm', 'json', 'xml', 'csv', 'yaml', 'yml', 'log', 'ini', 'conf', 'cfg', 'sh', 'bat', 'ps1', 'py', 'js', 'ts', 'jsx', 'tsx', 'css', 'scss', 'less'] },
      { name: 'Markdown文件', extensions: ['md', 'markdown'] },
      { name: '文本文件', extensions: ['txt', 'log'] },
      { name: '网页文件', extensions: ['html', 'htm'] },
      { name: '数据文件', extensions: ['json', 'xml', 'csv', 'yaml', 'yml'] },
      { name: '代码文件', extensions: ['js', 'ts', 'jsx', 'tsx', 'py', 'sh', 'bat', 'ps1', 'css', 'scss', 'less'] },
      { name: '配置文件', extensions: ['ini', 'conf', 'cfg'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    const filePath = result.filePaths[0];
    const content = fs.readFileSync(filePath, 'utf-8');
    return { success: true, filePath, content };
  }
  return { success: false, error: '用户取消' };
});

ipcMain.handle('open-folder-dialog', async (event) => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  });

  if (!result.canceled && result.filePaths.length > 0) {
    return { success: true, folderPath: result.filePaths[0] };
  }
  return { success: false, error: '用户取消' };
});

ipcMain.handle('check-is-directory', async (event, filePath) => {
  try {
    const stats = fs.statSync(filePath);
    return { success: true, isDirectory: stats.isDirectory() };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-file', async (event, filePath) => {
  try {
    fs.unlinkSync(filePath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('rename-file', async (event, oldPath, newPath) => {
  try {
    fs.renameSync(oldPath, newPath);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

ipcMain.handle('create-file-in-folder', async (event, folderPath, fileName) => {
  try {
    const filePath = path.join(folderPath, fileName);
    const defaultContent = `# 新文档\n\n在这里开始编写...\n`;
    fs.writeFileSync(filePath, defaultContent, 'utf-8');
    return { success: true, filePath, content: defaultContent };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// GitHub配置存储
const githubConfigPath = path.join(app.getPath('userData'), 'github-config.json');
let githubConfig = {
  token: '',
  owner: 'jing-ddd',
  repo: 'blog',
  branch: 'main'
};

// 从磁盘加载配置
function loadGithubConfigFromDisk() {
  try {
    if (fs.existsSync(githubConfigPath)) {
      const data = JSON.parse(fs.readFileSync(githubConfigPath, 'utf-8'));
      githubConfig = { ...githubConfig, ...data };
    }
  } catch (e) {
    console.error('Failed to load github config:', e);
  }
}

// 保存配置到磁盘
function saveGithubConfigToDisk() {
  try {
    fs.writeFileSync(githubConfigPath, JSON.stringify(githubConfig, null, 2), 'utf-8');
  } catch (e) {
    console.error('Failed to save github config:', e);
  }
}

// 启动时加载
loadGithubConfigFromDisk();

// 加载GitHub配置
ipcMain.handle('load-github-config', async () => {
  return githubConfig;
});

// 保存GitHub配置
ipcMain.handle('save-github-config', async (event, config) => {
  githubConfig = { ...githubConfig, ...config };
  saveGithubConfigToDisk();
  return { success: true };
});

// 发布文章到GitHub
ipcMain.handle('publish-to-github', async (event, { title, description, tags, category, slug, content }) => {
  if (!githubConfig.token) {
    return { success: false, error: '请先配置GitHub Token' };
  }

  try {
    // 构建Front Matter
    const frontMatter = `---
title: ${title}
published: ${new Date().toISOString().split('T')[0]}
description: ${description}
tags: [${tags.join(', ')}]
category: ${category}
draft: false
---

`;

    const fullContent = frontMatter + content;
    const filePath = `src/content/posts/${slug}.md`;
    
    // 检查文件是否已存在
    const checkResponse = await fetch(
      `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${filePath}?ref=${githubConfig.branch}`,
      {
        headers: {
          'Authorization': `token ${githubConfig.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );

    let sha = null;
    if (checkResponse.ok) {
      const fileData = await checkResponse.json();
      sha = fileData.sha;
    }

    // 创建或更新文件
    const response = await fetch(
      `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}/contents/${filePath}`,
      {
        method: 'PUT',
        headers: {
          'Authorization': `token ${githubConfig.token}`,
          'Accept': 'application/vnd.github.v3+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: sha ? `Update post: ${title}` : `Add post: ${title}`,
          content: Buffer.from(fullContent).toString('base64'),
          branch: githubConfig.branch,
          sha: sha
        })
      }
    );

    if (response.ok) {
      const result = await response.json();
      return { 
        success: true, 
        url: result.content.html_url,
        message: sha ? '文章已更新' : '文章已发布'
      };
    } else {
      const error = await response.json();
      return { success: false, error: error.message || '发布失败' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 测试GitHub连接
ipcMain.handle('test-github-connection', async () => {
  if (!githubConfig.token) {
    return { success: false, error: '请先配置GitHub Token' };
  }

  try {
    const response = await fetch(
      `https://api.github.com/repos/${githubConfig.owner}/${githubConfig.repo}`,
      {
        headers: {
          'Authorization': `token ${githubConfig.token}`,
          'Accept': 'application/vnd.github.v3+json'
        }
      }
    );

    if (response.ok) {
      return { success: true, message: '连接成功' };
    } else {
      return { success: false, error: '无法访问仓库，请检查Token和仓库信息' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
});

app.whenReady().then(() => {
  createWindow();
  createMenu();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});