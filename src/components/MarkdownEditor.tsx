import React, { useState, useEffect } from 'react';
import { FaFont, FaTextHeight, FaAlignLeft, FaCog, FaSpellCheck } from 'react-icons/fa';

interface MarkdownEditorProps {
  content: string;
  onChange: (content: string) => void;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ content, onChange }) => {
  const [fontSize, setFontSize] = useState<number>(14);
  const [fontFamily, setFontFamily] = useState<string>('monospace');
  const [lineHeight, setLineHeight] = useState<number>(1.8);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [spellCheck, setSpellCheck] = useState<boolean>(() => {
    const saved = localStorage.getItem('editor-spell-check');
    return saved !== null ? saved === 'true' : false;
  });

  useEffect(() => {
    const savedFontSize = localStorage.getItem('editor-font-size');
    const savedFontFamily = localStorage.getItem('editor-font-family');
    const savedLineHeight = localStorage.getItem('editor-line-height');
    
    if (savedFontSize) setFontSize(Number(savedFontSize));
    if (savedFontFamily) setFontFamily(savedFontFamily);
    if (savedLineHeight) setLineHeight(Number(savedLineHeight));
  }, []);

  const updateFontSize = (size: number) => {
    setFontSize(size);
    localStorage.setItem('editor-font-size', String(size));
  };

  const updateFontFamily = (family: string) => {
    setFontFamily(family);
    localStorage.setItem('editor-font-family', family);
  };

  const updateLineHeight = (height: number) => {
    setLineHeight(height);
    localStorage.setItem('editor-line-height', String(height));
  };

  const toggleSpellCheck = () => {
    const newValue = !spellCheck;
    setSpellCheck(newValue);
    localStorage.setItem('editor-spell-check', String(newValue));
  };

  const fontFamilies = [
    { value: 'monospace', label: '等宽字体' },
    { value: 'Consolas, monospace', label: 'Consolas' },
    { value: '"Courier New", monospace', label: 'Courier New' },
    { value: '-apple-system, BlinkMacSystemFont, sans-serif', label: '系统字体' },
    { value: '"Microsoft YaHei", sans-serif', label: '微软雅黑' },
    { value: '"SimSun", serif', label: '宋体' },
  ];

  return (
    <div className="editor-container">
      <div className="editor-toolbar">
        <button
          onClick={() => setShowSettings(!showSettings)}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
            showSettings 
              ? 'bg-indigo-500 text-white' 
              : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          title="编辑器设置"
        >
          <FaCog size={14} className={showSettings ? 'animate-spin' : ''} style={{ animationDuration: '3s' }} />
          <span className="text-sm font-medium">设置</span>
        </button>

        <button
          onClick={toggleSpellCheck}
          className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200 ${
            spellCheck 
              ? 'bg-green-500 text-white' 
              : 'bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600'
          }`}
          title={spellCheck ? '关闭拼写检查' : '开启拼写检查'}
        >
          <FaSpellCheck size={14} />
          <span className="text-sm font-medium">拼写检查</span>
        </button>
        
        {showSettings && (
          <div className="settings-panel flex items-center gap-4">
            <div className="flex items-center gap-2">
              <FaTextHeight size={14} className="text-gray-400" />
              <select
                value={fontSize}
                onChange={(e) => updateFontSize(Number(e.target.value))}
                className="text-sm"
              >
                {[10, 12, 14, 16, 18, 20, 22, 24, 28, 32].map(size => (
                  <option key={size} value={size}>{size}px</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <FaFont size={14} className="text-gray-400" />
              <select
                value={fontFamily}
                onChange={(e) => updateFontFamily(e.target.value)}
                className="text-sm"
              >
                {fontFamilies.map(font => (
                  <option key={font.value} value={font.value}>{font.label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2">
              <FaAlignLeft size={14} className="text-gray-400" />
              <select
                value={lineHeight}
                onChange={(e) => updateLineHeight(Number(e.target.value))}
                className="text-sm"
              >
                {[1.2, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0].map(height => (
                  <option key={height} value={height}>{height}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
      
      <textarea
        className="editor-textarea"
        style={{
          fontSize: `${fontSize}px`,
          fontFamily: fontFamily,
          lineHeight: lineHeight
        }}
        value={content}
        onChange={(e) => onChange(e.target.value)}
        placeholder="在此输入 Markdown 内容..."
        spellCheck={spellCheck}
      />
    </div>
  );
};

export default MarkdownEditor;