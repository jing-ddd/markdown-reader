import React from 'react';
import { FaFileAlt, FaFolderOpen, FaMousePointer, FaFileImport } from 'react-icons/fa';

interface MarkdownPreviewProps {
  htmlContent: string;
  onOpenFile?: () => void;
  onOpenFolder?: () => void;
}

const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ htmlContent, onOpenFile, onOpenFolder }) => {
  if (!htmlContent) {
    return (
      <div className="welcome-page">
        <div className="welcome-content">
          <div className="welcome-icon">
            <FaFileImport />
          </div>
          <h2>Markdown 阅读器</h2>
          <p>支持 Markdown 语法和 Mermaid 图表</p>
          
          <div className="welcome-shortcuts">
            <button 
              className="shortcut-item"
              onClick={onOpenFile}
            >
              <FaFolderOpen size={16} style={{ color: 'var(--accent-color)' }} />
              <span>打开文件</span>
              <span className="shortcut-key">Ctrl + O</span>
            </button>
            <button 
              className="shortcut-item"
              onClick={onOpenFolder}
            >
              <FaFolderOpen size={16} style={{ color: 'var(--accent-color)' }} />
              <span>打开文件夹</span>
              <span className="shortcut-key">Ctrl + Shift + O</span>
            </button>
            <div className="shortcut-item">
              <FaMousePointer size={16} style={{ color: 'var(--accent-color)' }} />
              <span>拖放文件到窗口</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="markdown-body"
      dangerouslySetInnerHTML={{ __html: htmlContent }}
    />
  );
};

export default MarkdownPreview;