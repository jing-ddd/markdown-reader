import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  FaHeading, FaBold, FaItalic, FaStrikethrough, FaCode, FaListUl, FaListOl, 
  FaQuoteRight, FaTable, FaLink, FaMinus, FaCheckSquare, FaTimes, FaGripLinesVertical,
  FaImage, FaCrosshairs, FaEye, FaSpellCheck
} from 'react-icons/fa';
import { renderMarkdown } from '../utils/markdown';

interface WysiwygEditorProps {
  content: string;
  onChange: (content: string) => void;
  isDarkMode: boolean;
}

interface SlashCommand {
  icon: React.ReactNode;
  label: string;
  aliases: string[];
  description: string;
  action: (textarea: HTMLTextAreaElement) => void;
}

const imageDataMap = new Map<string, string>();

const WysiwygEditor: React.FC<WysiwygEditorProps> = ({ content, onChange, isDarkMode }) => {
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [showSlashMenu, setShowSlashMenu] = useState(false);
  const [slashMenuPosition, setSlashMenuPosition] = useState({ top: 0, left: 0 });
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [slashQuery, setSlashQuery] = useState('');
  const [showTablePicker, setShowTablePicker] = useState(false);
  const [tablePickerPosition, setTablePickerPosition] = useState({ top: 0, left: 0 });
  const [hoveredCell, setHoveredCell] = useState({ row: 0, col: 0 });
  const [splitPosition, setSplitPosition] = useState(50);
  const [pasteMessage, setPasteMessage] = useState<string | null>(null);
  const [typewriterMode, setTypewriterMode] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [spellCheck, setSpellCheck] = useState<boolean>(() => {
    const saved = localStorage.getItem('editor-spell-check');
    return saved !== null ? saved === 'true' : false;
  });
  const isDragging = useRef(false);
  const slashStartPos = useRef<number>(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  // 打字机模式：将当前行滚动到屏幕中央
  const scrollToCenter = useCallback(() => {
    if (!typewriterMode || !editorRef.current) return;
    
    const textarea = editorRef.current;
    const { selectionStart, value } = textarea;
    
    // 获取光标位置
    const textBeforeCursor = value.substring(0, selectionStart);
    const lines = textBeforeCursor.split('\n');
    const currentLineIndex = lines.length - 1;
    
    // 获取行高（固定值，与CSS一致）
    const lineHeight = 24;
    
    // 获取textarea的内边距
    const paddingTop = 24; // 与CSS一致
    
    // 计算当前行的顶部位置
    const currentLineTop = currentLineIndex * lineHeight + paddingTop;
    
    // 计算textarea的可视区域高度
    const visibleHeight = textarea.clientHeight;
    
    // 计算目标滚动位置（让当前行在屏幕中央）
    const targetScrollTop = currentLineTop - (visibleHeight / 2) + (lineHeight / 2);
    
    // 立即滚动（不用平滑，避免延迟）
    textarea.scrollTop = Math.max(0, targetScrollTop);
  }, [typewriterMode]);

  const insertText = useCallback((textarea: HTMLTextAreaElement, text: string, cursorOffset?: number) => {
    const slashIndex = slashStartPos.current;
    const value = textarea.value;
    const beforeSlash = value.substring(0, slashIndex);
    const cursorPos = textarea.selectionStart;
    const afterCursor = value.substring(cursorPos);
    
    const newValue = beforeSlash + text + afterCursor;
    onChange(newValue);
    setShowSlashMenu(false);
    setSlashQuery('');
    
    setTimeout(() => {
      textarea.focus();
      const newPos = slashIndex + (cursorOffset !== undefined ? cursorOffset : text.length);
      textarea.setSelectionRange(newPos, newPos);
      if (typewriterMode) scrollToCenter();
    }, 0);
  }, [onChange, typewriterMode, scrollToCenter]);

  const handlePaste = useCallback((e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      
      if (item.type.startsWith('image/')) {
        e.preventDefault();
        
        const file = item.getAsFile();
        if (!file) continue;

        setPasteMessage('正在处理图片...');
        
        const reader = new FileReader();
        reader.onload = (event) => {
          const base64 = event.target?.result as string;
          if (!base64) {
            setPasteMessage('图片处理失败');
            setTimeout(() => setPasteMessage(null), 2000);
            return;
          }

          const timestamp = new Date().getTime();
          const imageId = `img_${timestamp}`;
          const imageName = `截图_${timestamp}`;
          
          imageDataMap.set(imageId, base64);

          const textarea = editorRef.current;
          if (!textarea) return;

          const { selectionStart, selectionEnd, value } = textarea;
          const before = value.substring(0, selectionStart);
          const after = value.substring(selectionEnd);
          
          const imageMarkdown = `\n\n![${imageName}](image:${imageId})\n\n`;
          
          const newValue = before + imageMarkdown + after;
          onChange(newValue);

          setTimeout(() => {
            textarea.focus();
            const newPos = selectionStart + imageMarkdown.length;
            textarea.setSelectionRange(newPos, newPos);
            if (typewriterMode) scrollToCenter();
          }, 0);

          setPasteMessage('图片已插入');
          setTimeout(() => setPasteMessage(null), 1500);
        };

        reader.readAsDataURL(file);
        return;
      }
    }
  }, [onChange, typewriterMode, scrollToCenter]);

  const handleDrop = useCallback((e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (!file.type.startsWith('image/')) return;

    setPasteMessage('正在处理图片...');

    const reader = new FileReader();
    reader.onload = (event) => {
      const base64 = event.target?.result as string;
      if (!base64) {
        setPasteMessage('图片处理失败');
        setTimeout(() => setPasteMessage(null), 2000);
        return;
      }

      const timestamp = new Date().getTime();
      const imageId = `img_${timestamp}`;
      const imageName = file.name || `图片_${timestamp}`;
      
      imageDataMap.set(imageId, base64);

      const textarea = editorRef.current;
      if (!textarea) return;

      const { value } = textarea;
      const imageMarkdown = `\n\n![${imageName}](image:${imageId})\n\n`;
      
      const newValue = value + imageMarkdown;
      onChange(newValue);

      setPasteMessage('图片已插入');
      setTimeout(() => setPasteMessage(null), 1500);
    };

    reader.readAsDataURL(file);
  }, [onChange]);

  const handleDragOver = useCallback((e: React.DragEvent<HTMLTextAreaElement>) => {
    e.preventDefault();
  }, []);

  const slashCommands: SlashCommand[] = [
    { icon: <FaHeading />, label: '一级标题', aliases: ['h1', 'heading1', '标题1', 'bt'], description: '创建一级标题', action: (textarea) => insertText(textarea, '# ', 2) },
    { icon: <FaHeading size={14} />, label: '二级标题', aliases: ['h2', 'heading2', '标题2'], description: '创建二级标题', action: (textarea) => insertText(textarea, '## ', 3) },
    { icon: <FaHeading size={12} />, label: '三级标题', aliases: ['h3', 'heading3', '标题3'], description: '创建三级标题', action: (textarea) => insertText(textarea, '### ', 4) },
    { icon: <FaBold />, label: '粗体', aliases: ['bold', 'b', '加粗'], description: '插入粗体文本', action: (textarea) => insertText(textarea, '****', 2) },
    { icon: <FaItalic />, label: '斜体', aliases: ['italic', 'i', 'it'], description: '插入斜体文本', action: (textarea) => insertText(textarea, '**', 1) },
    { icon: <FaStrikethrough />, label: '删除线', aliases: ['strikethrough', 's', 'del', '删除'], description: '插入删除线文本', action: (textarea) => insertText(textarea, '~~~~', 2) },
    { icon: <FaCode />, label: '行内代码', aliases: ['code', 'c', '代码'], description: '插入行内代码', action: (textarea) => insertText(textarea, '``', 1) },
    { icon: <FaCode />, label: '代码块', aliases: ['codeblock', 'cb', '代码块'], description: '插入代码块', action: (textarea) => insertText(textarea, '```\n\n```', 4) },
    { icon: <FaListUl />, label: '无序列表', aliases: ['unordered', 'ul', 'bullet', '列表', 'lb'], description: '创建无序列表', action: (textarea) => insertText(textarea, '- ', 2) },
    { icon: <FaListOl />, label: '有序列表', aliases: ['ordered', 'ol', 'numbered', 'yl'], description: '创建有序列表', action: (textarea) => insertText(textarea, '1. ', 3) },
    { icon: <FaCheckSquare />, label: '待办事项', aliases: ['todo', 'task', 'checkbox', '待办', 'db'], description: '创建待办事项', action: (textarea) => insertText(textarea, '- [ ] ', 6) },
    { icon: <FaQuoteRight />, label: '引用', aliases: ['quote', 'blockquote', 'q', '引用'], description: '插入引用块', action: (textarea) => insertText(textarea, '> ', 2) },
    { icon: <FaMinus />, label: '分割线', aliases: ['hr', 'divider', 'line', '分割线', 'fg'], description: '插入分割线', action: (textarea) => insertText(textarea, '---\n') },
    { icon: <FaLink />, label: '链接', aliases: ['link', 'a', '链接', 'lj'], description: '插入链接', action: (textarea) => insertText(textarea, '[文本](url)', 1) },
    { icon: <FaImage />, label: '图片', aliases: ['image', 'img', 'pic', '图片', 'tp'], description: '插入图片链接', action: (textarea) => insertText(textarea, '![图片描述](图片URL)', 2) },
    { icon: <FaTable />, label: '表格', aliases: ['table', 't', '表格', 'bg'], description: '选择表格大小并插入', action: (textarea) => {
      const { selectionStart, value } = textarea;
      const textBefore = value.substring(0, selectionStart);
      const lines = textBefore.split('\n');
      const currentLineIndex = lines.length - 1;
      const lineHeight = 24;
      setTablePickerPosition({ top: Math.min((currentLineIndex + 1) * lineHeight, window.innerHeight - 300), left: 20 });
      setShowTablePicker(true);
      setShowSlashMenu(false);
    }},
    { icon: <FaCode />, label: 'Mermaid图表', aliases: ['mermaid', 'm', 'flowchart', '流程图', '图表'], description: '插入Mermaid流程图', action: (textarea) => insertText(textarea, '```mermaid\ngraph TD\n    A[开始] --> B[结束]\n```\n') }
  ];

  const filteredCommands = slashCommands.filter(cmd => {
    if (!slashQuery) return true;
    const query = slashQuery.toLowerCase();
    return cmd.label.toLowerCase().includes(query) || 
           cmd.aliases.some(alias => alias.toLowerCase().includes(query)) ||
           cmd.description.toLowerCase().includes(query);
  });

  const renderPreviewContent = useCallback(async (md: string) => {
    let processedContent = md;
    imageDataMap.forEach((base64, imageId) => {
      processedContent = processedContent.replace(
        new RegExp(`\\(image:${imageId}\\)`, 'g'),
        `(${base64})`
      );
    });
    
    return await renderMarkdown(processedContent, isDarkMode);
  }, [isDarkMode]);

  useEffect(() => {
    const updatePreview = async () => {
      if (previewRef.current) {
        const html = await renderPreviewContent(content);
        previewRef.current.innerHTML = html;
      }
    };
    updatePreview();
  }, [content, isDarkMode, renderPreviewContent]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (showSlashMenu && filteredCommands.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => Math.min(prev + 1, filteredCommands.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => Math.max(prev - 1, 0));
      } else if (e.key === 'Enter' || e.key === 'Tab') {
        e.preventDefault();
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action(e.currentTarget);
        }
      } else if (e.key === 'Escape') {
        setShowSlashMenu(false);
      }
    }
    
    // 方向键、回车、退格等按键后滚动
    if (typewriterMode && ['ArrowUp', 'ArrowDown', 'Enter', 'Backspace', 'Delete'].includes(e.key)) {
      setTimeout(scrollToCenter, 10);
    }
  }, [showSlashMenu, selectedIndex, filteredCommands, typewriterMode, scrollToCenter]);

  const handleInput = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;
    onChange(value);
    
    const textBeforeCursor = value.substring(0, cursorPos);
    const currentLine = textBeforeCursor.split('\n').pop() || '';
    
    if (currentLine.startsWith('/')) {
      const query = currentLine.substring(1);
      slashStartPos.current = cursorPos - currentLine.length;
      setSlashQuery(query);
      
      const lines = textBeforeCursor.split('\n');
      const lineIndex = lines.length - 1;
      const lineHeight = 24;
      
      setSlashMenuPosition({ top: Math.min((lineIndex + 1) * lineHeight, window.innerHeight - 400), left: 20 });
      setShowSlashMenu(true);
      setSelectedIndex(0);
    } else {
      setShowSlashMenu(false);
    }
    
    // 打字机模式滚动
    if (typewriterMode) {
      setTimeout(scrollToCenter, 10);
    }
  }, [onChange, typewriterMode, scrollToCenter]);

  const insertTable = (rows: number, cols: number) => {
    if (!editorRef.current) return;
    
    const textarea = editorRef.current;
    const value = textarea.value;
    
    const headerRow = '| ' + Array.from({ length: cols }, (_, i) => `列${i + 1}`).join(' | ') + ' |';
    const separatorRow = '| ' + Array(cols).fill('---').join(' | ') + ' |';
    const dataRows = Array.from({ length: rows - 1 }, () => '| ' + Array(cols).fill('内容').join(' | ') + ' |');
    
    const tableText = [headerRow, separatorRow, ...dataRows].join('\n') + '\n';
    
    const slashIndex = slashStartPos.current;
    const beforeSlash = value.substring(0, slashIndex);
    const cursorPos = textarea.selectionStart;
    const afterCursor = value.substring(cursorPos);
    
    const newValue = beforeSlash + tableText + afterCursor;
    onChange(newValue);
    setShowTablePicker(false);
    
    setTimeout(() => {
      textarea.focus();
      const newPos = slashIndex + 4;
      textarea.setSelectionRange(newPos, newPos);
      if (typewriterMode) scrollToCenter();
    }, 0);
  };

  const handleSplitMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    isDragging.current = true;
    
    if (containerRef.current) {
      containerRef.current.classList.add('dragging');
    }
    
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current || !containerRef.current) return;
      
      requestAnimationFrame(() => {
        const rect = containerRef.current!.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const percent = (x / rect.width) * 100;
        setSplitPosition(Math.max(20, Math.min(80, percent)));
      });
    };
    
    const handleMouseUp = () => {
      isDragging.current = false;
      if (containerRef.current) {
        containerRef.current.classList.remove('dragging');
      }
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
    
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  }, []);

  const handleScroll = useCallback((e: React.UIEvent<HTMLTextAreaElement>) => {
    if (previewRef.current) {
      previewRef.current.scrollTop = e.currentTarget.scrollTop;
    }
  }, []);

  return (
    <div className="wysiwyg-container" ref={containerRef}>
      {pasteMessage && (
        <div className="paste-toast">
          <FaImage size={14} />
          <span>{pasteMessage}</span>
        </div>
      )}
      
      {/* 模式切换工具栏 */}
      <div className="editor-mode-toolbar">
        <button 
          className={`mode-btn ${typewriterMode ? 'active' : ''}`}
          onClick={() => {
            setTypewriterMode(!typewriterMode);
            if (!typewriterMode) scrollToCenter();
          }}
          title="打字机模式：当前行始终在屏幕中央"
        >
          <FaCrosshairs size={12} />
          <span>打字机</span>
        </button>
        <button 
          className={`mode-btn ${focusMode ? 'active' : ''}`}
          onClick={() => setFocusMode(!focusMode)}
          title="专注模式：只高亮当前段落"
        >
          <FaEye size={12} />
          <span>专注</span>
        </button>
        <button 
          className={`mode-btn ${spellCheck ? 'active' : ''}`}
          onClick={() => {
            const newValue = !spellCheck;
            setSpellCheck(newValue);
            localStorage.setItem('editor-spell-check', String(newValue));
          }}
          title={spellCheck ? '关闭拼写检查' : '开启拼写检查'}
        >
          <FaSpellCheck size={12} />
          <span>拼写检查</span>
        </button>
      </div>
      
      <div className="wysiwyg-split" style={{ cursor: isDragging.current ? 'col-resize' : 'auto' }}>
        <div className="wysiwyg-source" style={{ width: `${splitPosition}%` }}>
          <textarea
            ref={editorRef}
            className={`wysiwyg-textarea ${focusMode ? 'focus-mode' : ''}`}
            value={content}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            onScroll={handleScroll}
            onPaste={handlePaste}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            spellCheck={spellCheck}
            placeholder="输入Markdown内容... 在行首输入 / 打开命令菜单&#10;支持 Ctrl+V 粘贴图片"
          />
        </div>
        <div className="wysiwyg-divider" onMouseDown={handleSplitMouseDown}>
          <div className="wysiwyg-divider-handle">
            <FaGripLinesVertical size={10} />
          </div>
        </div>
        <div className="wysiwyg-preview" style={{ width: `${100 - splitPosition}%` }} ref={previewRef} />
      </div>
      
      {showSlashMenu && filteredCommands.length > 0 && (
        <div className="slash-menu" style={{ top: slashMenuPosition.top, left: slashMenuPosition.left, position: 'absolute' }}>
          <div className="slash-menu-header">{slashQuery ? `搜索: /${slashQuery}` : '插入内容'}</div>
          {filteredCommands.map((cmd, index) => (
            <div key={index} className={`slash-menu-item ${index === selectedIndex ? 'active' : ''}`} onClick={() => cmd.action(editorRef.current!)} onMouseEnter={() => setSelectedIndex(index)}>
              <span className="slash-menu-icon">{cmd.icon}</span>
              <div className="slash-menu-text">
                <span className="slash-menu-label">{cmd.label}</span>
                <span className="slash-menu-desc">{cmd.description}</span>
              </div>
            </div>
          ))}
        </div>
      )}
      
      {showTablePicker && (
        <div className="table-picker" style={{ top: tablePickerPosition.top, left: tablePickerPosition.left, position: 'absolute' }}>
          <div className="table-picker-header">
            <span>选择表格大小</span>
            <button className="table-picker-close" onClick={() => setShowTablePicker(false)}>
              <FaTimes size={12} />
            </button>
          </div>
          <div className="table-picker-grid">
            {Array.from({ length: 6 }, (_, row) => (
              <div key={row} className="table-picker-row">
                {Array.from({ length: 6 }, (_, col) => (
                  <div key={col} className={`table-picker-cell ${row <= hoveredCell.row && col <= hoveredCell.col ? 'active' : ''}`} onMouseEnter={() => setHoveredCell({ row, col })} onClick={() => insertTable(row + 1, col + 1)} />
                ))}
              </div>
            ))}
          </div>
          <div className="table-picker-info">{hoveredCell.row + 1} 行 × {hoveredCell.col + 1} 列</div>
        </div>
      )}
    </div>
  );
};

export default WysiwygEditor;