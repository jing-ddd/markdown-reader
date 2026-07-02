import React, { useState, useEffect, useCallback, useRef } from 'react';
import FileTree from './components/FileTree';
import MarkdownPreview from './components/MarkdownPreview';
import MarkdownEditor from './components/MarkdownEditor';
import WysiwygEditor from './components/WysiwygEditor';
import Toolbar from './components/Toolbar';
import ThemeSettings from './components/ThemeSettings';
import WordCount from './components/WordCount';
import Outline from './components/Outline';
import PublishDialog from './components/PublishDialog';
import { renderMarkdown, initMermaid } from './utils/markdown';
import { FileItem } from './types';

interface ThemeColors {
  accent: string;
  bg: string;
  sidebar: string;
  text: string;
  border: string;
}

function App() {
  const [currentFile, setCurrentFile] = useState<string | null>(null);
  const [content, setContent] = useState<string>('');
  const [htmlContent, setHtmlContent] = useState<string>('');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editMode, setEditMode] = useState<'source' | 'wysiwyg'>('wysiwyg');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(true);
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [files, setFiles] = useState<FileItem[]>([]);
  const [sidebarWidth, setSidebarWidth] = useState<number>(250);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [showThemeSettings, setShowThemeSettings] = useState<boolean>(false);
  const [themeVersion, setThemeVersion] = useState<number>(0);
  const [autoSaveInterval, setAutoSaveInterval] = useState<number>(() => {
    const saved = localStorage.getItem('auto-save-interval');
    return saved ? parseInt(saved) : 5; // 默认5分钟
  });
  const [autoSaveEnabled, setAutoSaveEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('auto-save-enabled');
    return saved !== null ? saved === 'true' : true; // 默认开启
  });
  
  const [fileCache, setFileCache] = useState<Map<string, string>>(new Map());
  const [modifiedFiles, setModifiedFiles] = useState<Set<string>>(new Set());
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [publishMessage, setPublishMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  
  const isResizing = useRef(false);
  const dragCounter = useRef(0);

  const loadFiles = useCallback(async (dirPath: string) => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.readDirectory(dirPath);
    if (result.success && result.items) {
      const sorted = result.items.sort((a, b) => {
        if (a.isDirectory && !b.isDirectory) return -1;
        if (!a.isDirectory && b.isDirectory) return 1;
        return a.name.localeCompare(b.name);
      });
      setFiles(sorted);
    }
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setIsDarkMode(true);
      document.documentElement.classList.add('dark');
    }
    
    const savedCustomTheme = localStorage.getItem('custom-theme');
    if (savedCustomTheme) {
      const colors = JSON.parse(savedCustomTheme);
      applyThemeColors(colors);
    }
  }, []);

  // 自动保存定时器
  useEffect(() => {
    if (!autoSaveEnabled || !currentFile) return;
    
    const intervalMs = autoSaveInterval * 60 * 1000; // 转换为毫秒
    const timer = setInterval(() => {
      if (currentFile && modifiedFiles.has(currentFile)) {
        saveCurrentFile();
        console.log('自动保存完成:', currentFile);
      }
    }, intervalMs);
    
    return () => clearInterval(timer);
  }, [autoSaveEnabled, autoSaveInterval, currentFile, modifiedFiles]);

  useEffect(() => {
    initMermaid(isDarkMode);
    if (content) {
      renderMarkdown(content, isDarkMode).then(setHtmlContent);
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (content) {
      renderMarkdown(content, isDarkMode).then(setHtmlContent);
    }
  }, [themeVersion]);

  useEffect(() => {
    if (content) {
      renderMarkdown(content, isDarkMode).then(setHtmlContent);
    } else {
      setHtmlContent('');
    }
  }, [content]);

  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onFileOpened((data) => {
        setCurrentFile(data.filePath);
        setContent(data.content);
        setFileCache(prev => new Map(prev).set(data.filePath, data.content));
        setIsEditing(false);
      });

      window.electronAPI.onFolderOpened((path) => {
        setCurrentFolder(path);
        loadFiles(path);
      });

      window.electronAPI.onSaveFile(() => {
        saveCurrentFile();
      });
    }

    return () => {
      if (window.electronAPI) {
        window.electronAPI.removeAllListeners('file-opened');
        window.electronAPI.removeAllListeners('folder-opened');
        window.electronAPI.removeAllListeners('save-file');
      }
    };
  }, [loadFiles, currentFile, content]);

  useEffect(() => {
    const handleDragEnter = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current++;
      if (dragCounter.current === 1) {
        setIsDragging(true);
      }
    };

    const handleDragLeave = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current--;
      if (dragCounter.current === 0) {
        setIsDragging(false);
      }
    };

    const handleDragOver = (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const handleDrop = async (e: DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      dragCounter.current = 0;
      setIsDragging(false);

      const droppedFiles = Array.from(e.dataTransfer?.files || []);
      if (droppedFiles.length === 0) return;

      const firstFilePath = (droppedFiles[0] as any).path;
      if (!firstFilePath || !window.electronAPI) return;

      const dirCheck = await window.electronAPI.checkIsDirectory(firstFilePath);
      if (dirCheck.success && dirCheck.isDirectory) {
        setCurrentFolder(firstFilePath);
        loadFiles(firstFilePath);
      } else {
        setCurrentFolder(null);
        const newFiles: FileItem[] = [];
        for (const file of droppedFiles) {
          const filePath = (file as any).path;
          if (!filePath) continue;
          const fileName = filePath.split(/[/\\]/).pop() || '';
          newFiles.push({
            name: fileName,
            path: filePath,
            isDirectory: false
          });
        }
        setFiles(newFiles);

        const result = await window.electronAPI.readFile(firstFilePath);
        if (result.success && result.content !== undefined) {
          setCurrentFile(firstFilePath);
          setContent(result.content);
          setFileCache(prev => new Map(prev).set(firstFilePath, result.content!));
          setIsEditing(false);
        }
      }
    };

    document.addEventListener('dragenter', handleDragEnter);
    document.addEventListener('dragleave', handleDragLeave);
    document.addEventListener('dragover', handleDragOver);
    document.addEventListener('drop', handleDrop);

    return () => {
      document.removeEventListener('dragenter', handleDragEnter);
      document.removeEventListener('dragleave', handleDragLeave);
      document.removeEventListener('dragover', handleDragOver);
      document.removeEventListener('drop', handleDrop);
    };
  }, [files]);

  const applyThemeColors = (colors: ThemeColors) => {
    const root = document.documentElement;
    
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    };
    
    const adjustColor = (hex: string, amount: number) => {
      const rgb = hexToRgb(hex);
      if (!rgb) return hex;
      const r = Math.max(0, Math.min(255, rgb.r + amount));
      const g = Math.max(0, Math.min(255, rgb.g + amount));
      const b = Math.max(0, Math.min(255, rgb.b + amount));
      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    };
    
    root.style.setProperty('--accent-color', colors.accent, 'important');
    root.style.setProperty('--bg-color', colors.bg, 'important');
    root.style.setProperty('--sidebar-bg', colors.sidebar, 'important');
    root.style.setProperty('--text-color', colors.text, 'important');
    root.style.setProperty('--border-color', colors.border, 'important');
    root.style.setProperty('--toolbar-bg', `linear-gradient(135deg, ${colors.accent} 0%, ${adjustColor(colors.accent, -30)} 100%)`, 'important');
    root.style.setProperty('--toolbar-text', '#ffffff', 'important');
    root.style.setProperty('--code-bg', colors.sidebar, 'important');
    root.style.setProperty('--blockquote-bg', colors.sidebar, 'important');
    root.style.setProperty('--blockquote-border', colors.accent, 'important');
    root.style.setProperty('--link-color', colors.accent, 'important');
    root.style.setProperty('--table-header-bg', colors.sidebar, 'important');
    root.style.setProperty('--table-border', colors.border, 'important');
    
    setThemeVersion(prev => prev + 1);
  };

  const saveCurrentFile = async () => {
    if (!currentFile || !window.electronAPI) return;
    await window.electronAPI.writeFile(currentFile, content);
    setModifiedFiles(prev => {
      const newSet = new Set(prev);
      newSet.delete(currentFile);
      return newSet;
    });
  };

  const handleFileClick = async (filePath: string) => {
    if (!window.electronAPI) return;
    
    if (filePath === currentFile) return;
    
    if (currentFile && modifiedFiles.has(currentFile)) {
      await saveCurrentFile();
    }
    
    if (fileCache.has(filePath)) {
      setCurrentFile(filePath);
      setContent(fileCache.get(filePath) || '');
      setIsEditing(false);
    } else {
      const result = await window.electronAPI.readFile(filePath);
      if (result.success && result.content !== undefined) {
        setCurrentFile(filePath);
        setContent(result.content);
        setFileCache(prev => new Map(prev).set(filePath, result.content!));
        setIsEditing(false);
      }
    }
  };

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    if (currentFile) {
      setFileCache(prev => new Map(prev).set(currentFile, newContent));
      setModifiedFiles(prev => new Set(prev).add(currentFile));
    }
  };

  const addFileToList = (filePath: string) => {
    const fileName = filePath.split(/[/\\]/).pop() || '';
    const exists = files.some(f => f.path === filePath);
    if (!exists) {
      const newFile: FileItem = {
        name: fileName,
        path: filePath,
        isDirectory: false
      };
      setFiles(prev => [newFile, ...prev]);
    }
  };

  const saveFileAs = async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.saveFileDialog(content);
    if (result.success && result.filePath) {
      setCurrentFile(result.filePath);
      setFileCache(prev => new Map(prev).set(result.filePath!, content));
      addFileToList(result.filePath);
      setModifiedFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(result.filePath!);
        return newSet;
      });
    }
  };

  const handleNewFile = async (folderPath: string) => {
    if (!window.electronAPI) return;
    
    const timestamp = new Date().getTime();
    const fileName = `未命名_${timestamp}.md`;
    
    const result = await window.electronAPI.createFileInFolder(folderPath, fileName);
    if (result.success && result.filePath && result.content) {
      if (currentFolder) {
        loadFiles(currentFolder);
      }
      setCurrentFile(result.filePath);
      setContent(result.content);
      setFileCache(prev => new Map(prev).set(result.filePath!, result.content!));
      setIsEditing(true);
    }
  };

  const handleDeleteFile = async (filePath: string) => {
    if (!window.electronAPI) return;
    
    const confirmed = window.confirm('确定要删除这个文件吗？');
    if (!confirmed) return;
    
    const result = await window.electronAPI.deleteFile(filePath);
    if (result.success) {
      if (filePath === currentFile) {
        setCurrentFile(null);
        setContent('');
        setHtmlContent('');
      }
      
      setFileCache(prev => {
        const newMap = new Map(prev);
        newMap.delete(filePath);
        return newMap;
      });
      setModifiedFiles(prev => {
        const newSet = new Set(prev);
        newSet.delete(filePath);
        return newSet;
      });
      
      if (currentFolder) {
        loadFiles(currentFolder);
      }
    }
  };

  const handleRenameFile = async (filePath: string) => {
    if (!window.electronAPI) return;
    
    const oldName = filePath.split(/[/\\]/).pop() || '';
    const newName = window.prompt('请输入新的文件名：', oldName);
    if (!newName || newName === oldName) return;
    
    const lastSlash = Math.max(filePath.lastIndexOf('/'), filePath.lastIndexOf('\\'));
    const dirPath = filePath.substring(0, lastSlash);
    const newPath = dirPath + '/' + newName;
    
    const result = await window.electronAPI.renameFile(filePath, newPath);
    
    if (result.success) {
      if (filePath === currentFile) {
        setCurrentFile(newPath);
        setFileCache(prev => {
          const newMap = new Map(prev);
          const content = newMap.get(filePath);
          newMap.delete(filePath);
          if (content) {
            newMap.set(newPath, content);
          }
          return newMap;
        });
      }
      
      if (currentFolder) {
        await loadFiles(currentFolder);
      }
    }
  };

  const toggleTheme = () => {
    const newDark = !isDarkMode;
    setIsDarkMode(newDark);
    if (newDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
    
    const savedPreset = localStorage.getItem('selected-preset') || '靛蓝紫';
    const preset = presets.find(p => p.name === savedPreset) || presets[0];
    const colors = newDark ? preset.dark : preset.colors;
    applyThemeColors(colors);
    localStorage.setItem('custom-theme', JSON.stringify(colors));
  };

  const handleExportPDF = async () => {
    if (!window.electronAPI) return;
    const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:40px;line-height:1.6;}</style></head><body>${htmlContent}</body></html>`;
    await window.electronAPI.exportPDF(fullHtml);
  };

  const handleExportHTML = async () => {
    if (!window.electronAPI) return;
    const fullHtml = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${currentFile || 'Markdown'}</title><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;padding:40px;line-height:1.6;max-width:900px;margin:0 auto;}pre{background:#f5f5f5;padding:16px;border-radius:8px;overflow-x:auto;}code{background:#f5f5f5;padding:2px 4px;border-radius:4px;}</style></head><body>${htmlContent}</body></html>`;
    await window.electronAPI.exportHTML(fullHtml);
  };

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    
    document.body.classList.add('sidebar-dragging');
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      
      requestAnimationFrame(() => {
        const newWidth = Math.max(200, Math.min(400, e.clientX));
        setSidebarWidth(newWidth);
      });
    };
    
    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.classList.remove('sidebar-dragging');
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, []);

  const handleCreateNewFile = async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.createNewFile();
    if (result.success && result.filePath && result.content) {
      setCurrentFile(result.filePath);
      setContent(result.content);
      setFileCache(prev => new Map(prev).set(result.filePath!, result.content!));
      setIsEditing(true);
      addFileToList(result.filePath);
    }
  };

  const handleOpenFile = async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.openFileDialog();
    if (result.success && result.filePath && result.content) {
      setCurrentFile(result.filePath);
      setContent(result.content);
      setFileCache(prev => new Map(prev).set(result.filePath!, result.content!));
      setIsEditing(false);
      addFileToList(result.filePath);
    }
  };

  const handleOpenFolder = async () => {
    if (!window.electronAPI) return;
    const result = await window.electronAPI.openFolderDialog();
    if (result.success && result.folderPath) {
      setCurrentFolder(result.folderPath);
      loadFiles(result.folderPath);
    }
  };

  const presets: { name: string; colors: ThemeColors; dark: ThemeColors }[] = [
    { name: '靛蓝紫', colors: { accent: '#6366f1', bg: '#f8fafc', sidebar: '#f1f5f9', text: '#1e293b', border: '#e2e8f0' }, dark: { accent: '#818cf8', bg: '#0f172a', sidebar: '#1e293b', text: '#e2e8f0', border: '#334155' } },
    { name: '翡翠绿', colors: { accent: '#10b981', bg: '#f0fdf4', sidebar: '#ecfdf5', text: '#14532d', border: '#bbf7d0' }, dark: { accent: '#34d399', bg: '#0a1f12', sidebar: '#14291c', text: '#d1fae5', border: '#1f4b30' } },
    { name: '玫瑰红', colors: { accent: '#f43f5e', bg: '#fff1f2', sidebar: '#ffe4e6', text: '#881337', border: '#fecdd3' }, dark: { accent: '#fb7185', bg: '#1c0a0e', sidebar: '#2d1118', text: '#fecdd3', border: '#4c1520' } },
    { name: '琥珀橙', colors: { accent: '#f59e0b', bg: '#fffbeb', sidebar: '#fef3c7', text: '#78350f', border: '#fde68a' }, dark: { accent: '#fbbf24', bg: '#1a1207', sidebar: '#2d200d', text: '#fef3c7', border: '#4a3518' } },
    { name: '天蓝色', colors: { accent: '#0ea5e9', bg: '#f0f9ff', sidebar: '#e0f2fe', text: '#0c4a6e', border: '#bae6fd' }, dark: { accent: '#38bdf8', bg: '#0a1628', sidebar: '#12243d', text: '#e0f2fe', border: '#1e3a5f' } },
    { name: '深空灰', colors: { accent: '#64748b', bg: '#f8fafc', sidebar: '#f1f5f9', text: '#0f172a', border: '#e2e8f0' }, dark: { accent: '#94a3b8', bg: '#0f1117', sidebar: '#1a1d27', text: '#e2e8f0', border: '#2a2d3a' } },
    { name: '樱花粉', colors: { accent: '#ec4899', bg: '#fdf2f8', sidebar: '#fce7f3', text: '#831843', border: '#fbcfe8' }, dark: { accent: '#f472b6', bg: '#1a0d14', sidebar: '#2d1524', text: '#fce7f3', border: '#4a1d33' } },
    { name: '原木色', colors: { accent: '#a16207', bg: '#fefce8', sidebar: '#fef9c3', text: '#422006', border: '#fef08a' }, dark: { accent: '#ca8a04', bg: '#141208', sidebar: '#242010', text: '#fef9c3', border: '#3d3518' } }
  ];

  // 保存自动保存设置
  const handleAutoSaveSettingChange = (enabled: boolean, interval: number) => {
    setAutoSaveEnabled(enabled);
    setAutoSaveInterval(interval);
    localStorage.setItem('auto-save-enabled', String(enabled));
    localStorage.setItem('auto-save-interval', String(interval));
  };

  // 大纲跳转
  const handleJumpToLine = (line: number) => {
    const textarea = document.querySelector('textarea');
    if (!textarea) return;
    
    const lines = content.split('\n');
    let position = 0;
    for (let i = 0; i < line && i < lines.length; i++) {
      position += lines[i].length + 1;
    }
    
    textarea.focus();
    textarea.setSelectionRange(position, position);
    
    // 滚动到对应位置
    const lineHeight = 24;
    const targetScrollTop = line * lineHeight - textarea.clientHeight / 2;
    textarea.scrollTop = Math.max(0, targetScrollTop);
  };

  // 撤回
  const handleUndo = () => {
    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.focus();
      document.execCommand('undo');
    }
  };

  // 重做
  const handleRedo = () => {
    const textarea = document.querySelector('textarea');
    if (textarea) {
      textarea.focus();
      document.execCommand('redo');
    }
  };

  // 发布到GitHub
  const handlePublish = async (data: any) => {
    if (!window.electronAPI) return;
    
    const result = await window.electronAPI.publishToGithub(data);
    if (result.success) {
      setPublishMessage({ type: 'success', text: `${result.message}！链接: ${result.url}` });
      setShowPublishDialog(false);
      setTimeout(() => setPublishMessage(null), 5000);
    } else {
      throw new Error(result.error);
    }
  };

  return (
    <div className={`h-screen flex flex-col ${isDarkMode ? 'dark' : ''}`}>
      <Toolbar
        isDarkMode={isDarkMode}
        isEditing={isEditing}
        sidebarOpen={sidebarOpen}
        currentFile={currentFile}
        onToggleTheme={toggleTheme}
        onToggleEditing={() => setIsEditing(!isEditing)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        onExportPDF={handleExportPDF}
        onExportHTML={handleExportHTML}
        onSave={saveCurrentFile}
        onSaveAs={saveFileAs}
        onOpenThemeSettings={() => setShowThemeSettings(true)}
        onCreateNewFile={handleCreateNewFile}
        editMode={editMode}
        onToggleEditMode={() => setEditMode(editMode === 'wysiwyg' ? 'source' : 'wysiwyg')}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onPublish={() => setShowPublishDialog(true)}
      />
      <div className="flex flex-1 overflow-hidden relative content-area">
        {isDragging && (
          <div className="drop-overlay">
            <div className="drop-overlay-content">
              <p>松开以打开</p>
              <p>支持拖放文件或文件夹</p>
            </div>
          </div>
        )}
        {sidebarOpen && (
          <>
            <div className="sidebar" style={{ width: sidebarWidth }}>
              <FileTree
                files={files}
                currentFile={currentFile}
                modifiedFiles={modifiedFiles}
                onFileClick={handleFileClick}
                onFolderClick={loadFiles}
                onNewFile={handleNewFile}
                onDeleteFile={handleDeleteFile}
                onRenameFile={handleRenameFile}
                currentFolder={currentFolder}
              />
            </div>
            <div
              className="resizer"
              onMouseDown={handleMouseDown}
            />
          </>
        )}
        <div className="flex-1 overflow-auto flex flex-col">
          {/* 大纲导航 */}
          {content && (
            <Outline 
              content={content} 
              onJumpToLine={handleJumpToLine}
            />
          )}
          
          <div className="flex-1 overflow-auto">
            {isEditing ? (
              editMode === 'wysiwyg' ? (
                <WysiwygEditor
                  content={content}
                  onChange={handleContentChange}
                  isDarkMode={isDarkMode}
                />
              ) : (
                <MarkdownEditor
                  content={content}
                  onChange={handleContentChange}
                />
              )
            ) : (
              <MarkdownPreview 
                htmlContent={htmlContent}
                onOpenFile={handleOpenFile}
                onOpenFolder={handleOpenFolder}
              />
            )}
          </div>
          
          {/* 字数统计 */}
          <WordCount content={content} />
        </div>
      </div>
      
      {showThemeSettings && (
        <ThemeSettings
          isDarkMode={isDarkMode}
          autoSaveEnabled={autoSaveEnabled}
          autoSaveInterval={autoSaveInterval}
          onThemeChange={(colors) => applyThemeColors(colors)}
          onAutoSaveChange={handleAutoSaveSettingChange}
          onClose={() => setShowThemeSettings(false)}
        />
      )}
      
      <PublishDialog
        isOpen={showPublishDialog}
        content={content}
        currentFile={currentFile}
        onClose={() => setShowPublishDialog(false)}
        onPublish={handlePublish}
      />
      
      {/* 发布成功提示 */}
      {publishMessage && (
        <div 
          className="fixed bottom-4 right-4 z-50 px-4 py-3 rounded-lg shadow-lg animate-fade-in"
          style={{ 
            background: publishMessage.type === 'success' ? '#10b981' : '#ef4444',
            color: 'white'
          }}
        >
          {publishMessage.text}
        </div>
      )}
    </div>
  );
}

export default App;