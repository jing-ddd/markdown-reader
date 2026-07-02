import React, { useState, useRef, useEffect } from 'react';
import { 
  FaSun, FaMoon, FaEdit, FaEye, FaBars, FaSave, FaSave as FaSaveAs, 
  FaPalette, FaFileAlt, FaPlus, FaCode, FaMagic, FaUndo, FaRedo,
  FaFilePdf, FaFileCode, FaChevronDown, FaGithub
} from 'react-icons/fa';

interface ToolbarProps {
  isDarkMode: boolean;
  isEditing: boolean;
  editMode: 'source' | 'wysiwyg';
  sidebarOpen: boolean;
  currentFile: string | null;
  onToggleTheme: () => void;
  onToggleEditing: () => void;
  onToggleSidebar: () => void;
  onExportPDF: () => void;
  onExportHTML: () => void;
  onSave: () => void;
  onSaveAs: () => void;
  onOpenThemeSettings: () => void;
  onCreateNewFile: () => void;
  onToggleEditMode: () => void;
  onUndo: () => void;
  onRedo: () => void;
  onPublish: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  isDarkMode,
  isEditing,
  editMode,
  sidebarOpen,
  currentFile,
  onToggleTheme,
  onToggleEditing,
  onToggleSidebar,
  onExportPDF,
  onExportHTML,
  onSave,
  onSaveAs,
  onOpenThemeSettings,
  onCreateNewFile,
  onToggleEditMode,
  onUndo,
  onRedo,
  onPublish
}) => {
  const [showExportMenu, setShowExportMenu] = useState(false);
  const exportMenuRef = useRef<HTMLDivElement>(null);
  const fileName = currentFile ? currentFile.split(/[/\\]/).pop() : '';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (exportMenuRef.current && !exportMenuRef.current.contains(event.target as Node)) {
        setShowExportMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="toolbar flex items-center justify-between px-4 py-2.5">
      <div className="flex items-center gap-3">
        <button
          onClick={onToggleSidebar}
          className="toolbar-btn"
          title="切换侧边栏"
        >
          <FaBars size={14} />
        </button>
        <button
          onClick={onCreateNewFile}
          className="toolbar-btn primary"
          title="新建文件"
        >
          <FaPlus size={14} />
          <span>新建</span>
        </button>
        {fileName && (
          <div className="flex items-center gap-2 ml-2">
            <FaFileAlt size={14} className="opacity-60" />
            <span className="text-sm font-medium opacity-90 truncate max-w-[200px]">
              {fileName}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {currentFile && (
          <>
            <button
              onClick={onToggleEditing}
              className="toolbar-btn primary"
              title={isEditing ? '预览' : '编辑'}
            >
              {isEditing ? <FaEye size={14} /> : <FaEdit size={14} />}
              <span>{isEditing ? '预览' : '编辑'}</span>
            </button>

            {isEditing && (
              <>
                <button
                  onClick={onToggleEditMode}
                  className="toolbar-btn"
                  title={editMode === 'wysiwyg' ? '源码模式' : 'WYSIWYG模式'}
                >
                  {editMode === 'wysiwyg' ? <FaCode size={14} /> : <FaMagic size={14} />}
                </button>
                <div className="toolbar-divider" />
                <button onClick={onUndo} className="toolbar-btn" title="撤回 (Ctrl+Z)">
                  <FaUndo size={14} />
                </button>
                <button onClick={onRedo} className="toolbar-btn" title="重做 (Ctrl+Y)">
                  <FaRedo size={14} />
                </button>
              </>
            )}

            <div className="toolbar-divider" />
            
            <button onClick={onSave} className="toolbar-btn" title="保存 (Ctrl+S)">
              <FaSave size={14} />
            </button>
            
            <div className="relative" ref={exportMenuRef}>
              <button 
                onClick={() => setShowExportMenu(!showExportMenu)}
                className="toolbar-btn flex items-center gap-1"
                title="另存为 / 导出"
              >
                <FaSaveAs size={14} />
                <FaChevronDown size={10} />
              </button>
              
              {showExportMenu && (
                <div className="absolute right-0 top-full mt-1 rounded-lg shadow-lg border py-1 min-w-[160px] z-50"
                  style={{ 
                    backgroundColor: 'var(--bg-color)', 
                    borderColor: 'var(--border-color)',
                    color: 'var(--text-color)'
                  }}
                >
                  <button
                    onClick={() => { onSaveAs(); setShowExportMenu(false); }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    style={{ color: 'var(--text-color)' }}
                  >
                    <FaSaveAs size={14} />
                    <span>另存为</span>
                  </button>
                  <div className="border-t my-1" style={{ borderColor: 'var(--border-color)' }} />
                  <button
                    onClick={() => { onExportPDF(); setShowExportMenu(false); }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    style={{ color: 'var(--text-color)' }}
                  >
                    <FaFilePdf size={14} />
                    <span>导出 PDF</span>
                  </button>
                  <button
                    onClick={() => { onExportHTML(); setShowExportMenu(false); }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-2"
                    style={{ color: 'var(--text-color)' }}
                  >
                    <FaFileCode size={14} />
                    <span>导出 HTML</span>
                  </button>
                </div>
              )}
            </div>

            <button 
              onClick={onPublish}
              className="toolbar-btn github-btn"
              title="发布到博客"
            >
              <FaGithub size={14} />
              <span>发布</span>
            </button>
          </>
        )}

        <div className="toolbar-divider" />

        <button
          onClick={onOpenThemeSettings}
          className="toolbar-btn"
          title="设置"
        >
          <FaPalette size={14} />
        </button>

        <button
          onClick={onToggleTheme}
          className="toolbar-btn"
          title={isDarkMode ? '切换亮色' : '切换暗色'}
        >
          {isDarkMode ? <FaSun size={14} /> : <FaMoon size={14} />}
        </button>
      </div>
    </div>
  );
};

export default Toolbar;