import React, { useState } from 'react';
import { 
  FaFolder, FaFolderOpen, FaFile, FaMarkdown, FaChevronRight, FaChevronDown,
  FaPlus, FaTrash, FaEdit, FaEllipsisV
} from 'react-icons/fa';
import { FileItem } from '../types';

interface FileTreeProps {
  files: FileItem[];
  currentFile: string | null;
  modifiedFiles: Set<string>;
  onFileClick: (path: string) => void;
  onFolderClick: (path: string) => void;
  onNewFile: (folderPath: string) => void;
  onDeleteFile: (filePath: string) => void;
  onRenameFile: (filePath: string) => void;
  currentFolder: string | null;
}

interface TreeNodeProps {
  item: FileItem;
  level: number;
  currentFile: string | null;
  modifiedFiles: Set<string>;
  onFileClick: (path: string) => void;
  onFolderClick: (path: string) => void;
  onNewFile: (folderPath: string) => void;
  onDeleteFile: (filePath: string) => void;
  onRenameFile: (filePath: string) => void;
}

const TreeNode: React.FC<TreeNodeProps> = ({ 
  item, level, currentFile, modifiedFiles, onFileClick, onFolderClick, 
  onNewFile, onDeleteFile, onRenameFile 
}) => {
  const [expanded, setExpanded] = useState(false);
  const [children, setChildren] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });

  const handleClick = async () => {
    if (item.isDirectory) {
      if (!expanded && children.length === 0) {
        setLoading(true);
        if (window.electronAPI) {
          const result = await window.electronAPI.readDirectory(item.path);
          if (result.success && result.items) {
            const sorted = result.items.sort((a, b) => {
              if (a.isDirectory && !b.isDirectory) return -1;
              if (!a.isDirectory && b.isDirectory) return 1;
              return a.name.localeCompare(b.name);
            });
            setChildren(sorted);
          }
        }
        setLoading(false);
      }
      setExpanded(!expanded);
      onFolderClick(item.path);
    } else {
      onFileClick(item.path);
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuPosition({ x: e.clientX, y: e.clientY });
    setShowMenu(true);
  };

  const handleMenuAction = (action: string) => {
    setShowMenu(false);
    switch (action) {
      case 'newFile':
        onNewFile(item.path);
        break;
      case 'delete':
        onDeleteFile(item.path);
        break;
      case 'rename':
        onRenameFile(item.path);
        break;
    }
  };

  const isMarkdown = (name: string) => /\.(md|markdown|txt|html|htm|json|xml|csv|yaml|yml|log|ini|conf|cfg|sh|bat|ps1|py|js|ts|jsx|tsx|css|scss|less)$/i.test(name);
  const isActive = currentFile === item.path;
  const isModified = modifiedFiles.has(item.path);

  return (
    <div>
      <div
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: `${level * 16 + 16}px` }}
        onClick={handleClick}
        onContextMenu={handleContextMenu}
      >
        {item.isDirectory ? (
          <>
            <span className="w-4 flex items-center justify-center" style={{ color: 'var(--text-color)', opacity: 0.5 }}>
              {loading ? (
                <span className="animate-spin">⟳</span>
              ) : expanded ? (
                <FaChevronDown size={10} />
              ) : (
                <FaChevronRight size={10} />
              )}
            </span>
            {expanded ? (
              <FaFolderOpen size={16} style={{ color: 'var(--accent-color)' }} />
            ) : (
              <FaFolder size={16} style={{ color: 'var(--accent-color)', opacity: 0.7 }} />
            )}
          </>
        ) : (
          <>
            <span className="w-4" />
            {isMarkdown(item.name) ? (
              <FaMarkdown size={16} style={{ color: 'var(--accent-color)' }} />
            ) : (
              <FaFile size={16} style={{ color: 'var(--text-color)', opacity: 0.4 }} />
            )}
          </>
        )}
        <span className="truncate text-sm flex-1" style={{ color: 'var(--text-color)' }}>
          {item.name}
          {isModified && <span style={{ color: 'var(--accent-color)', marginLeft: '4px' }}>●</span>}
        </span>
      </div>
      
      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} />
          <div 
            className="fixed z-50 bg-white dark:bg-gray-800 rounded-lg shadow-lg border py-1 min-w-[150px]"
            style={{ 
              left: menuPosition.x, 
              top: menuPosition.y,
              borderColor: 'var(--border-color)'
            }}
          >
            {item.isDirectory && (
              <button
                className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                onClick={() => handleMenuAction('newFile')}
              >
                <FaPlus size={12} />
                <span>新建文件</span>
              </button>
            )}
            <button
              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
              onClick={() => handleMenuAction('rename')}
            >
              <FaEdit size={12} />
              <span>重命名</span>
            </button>
            <button
              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2 text-red-500"
              onClick={() => handleMenuAction('delete')}
            >
              <FaTrash size={12} />
              <span>删除</span>
            </button>
          </div>
        </>
      )}
      
      {expanded && (
        <div>
          {children.length === 0 && !loading ? (
            <div 
              className="py-2 px-4 text-xs" 
              style={{ 
                paddingLeft: `${(level + 1) * 16 + 16}px`,
                color: 'var(--text-color)', 
                opacity: 0.5 
              }}
            >
              空文件夹
            </div>
          ) : (
            children.map((child, index) => (
              <TreeNode
                key={index}
                item={child}
                level={level + 1}
                currentFile={currentFile}
                modifiedFiles={modifiedFiles}
                onFileClick={onFileClick}
                onFolderClick={onFolderClick}
                onNewFile={onNewFile}
                onDeleteFile={onDeleteFile}
                onRenameFile={onRenameFile}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

const FileTree: React.FC<FileTreeProps> = ({ 
  files, currentFile, modifiedFiles, onFileClick, onFolderClick, 
  onNewFile, onDeleteFile, onRenameFile, currentFolder 
}) => {
  const folderName = currentFolder ? currentFolder.split(/[/\\]/).pop() : '';

  return (
    <div className="h-full overflow-auto">
      {currentFolder && (
        <div className="sidebar-header flex items-center justify-between">
          <span>{folderName}</span>
          <button
            className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
            onClick={() => onNewFile(currentFolder)}
            title="新建文件"
          >
            <FaPlus size={12} />
          </button>
        </div>
      )}
      {files.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full px-6 py-12 text-center">
          <div 
            className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4"
            style={{ background: 'rgba(99, 102, 241, 0.1)' }}
          >
            <FaFolder size={28} style={{ color: 'var(--accent-color)' }} />
          </div>
          <p className="text-sm font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.7 }}>
            打开文件夹开始浏览
          </p>
          <p className="text-xs" style={{ color: 'var(--text-color)', opacity: 0.4 }}>
            Ctrl + Shift + O
          </p>
        </div>
      ) : (
        <div className="py-2">
          {files.map((item, index) => (
            <TreeNode
              key={index}
              item={item}
              level={0}
              currentFile={currentFile}
              modifiedFiles={modifiedFiles}
              onFileClick={onFileClick}
              onFolderClick={onFolderClick}
              onNewFile={onNewFile}
              onDeleteFile={onDeleteFile}
              onRenameFile={onRenameFile}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default FileTree;