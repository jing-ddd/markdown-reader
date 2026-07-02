import React, { useMemo, useState, useEffect } from 'react';
import { FaChevronRight, FaChevronDown, FaListUl } from 'react-icons/fa';

interface Heading {
  id: string;
  text: string;
  level: number;
  line: number;
}

interface OutlineProps {
  content: string;
  onJumpToLine: (line: number) => void;
}

const Outline: React.FC<OutlineProps> = ({ content, onJumpToLine }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const headings = useMemo(() => {
    if (!content) return [];
    
    const lines = content.split('\n');
    const result: Heading[] = [];
    
    lines.forEach((line, index) => {
      const match = line.match(/^(#{1,6})\s+(.+)$/);
      if (match) {
        const level = match[1].length;
        const text = match[2].trim();
        const id = `heading-${index}`;
        result.push({ id, text, level, line: index });
      }
    });
    
    return result;
  }, [content]);

  const handleClick = (heading: Heading) => {
    setActiveId(heading.id);
    onJumpToLine(heading.line);
  };

  if (headings.length === 0) {
    return null;
  }

  return (
    <div className="outline-panel">
      <div 
        className="outline-header"
        onClick={() => setCollapsed(!collapsed)}
      >
        <div className="outline-header-left">
          {collapsed ? <FaChevronRight size={12} /> : <FaChevronDown size={12} />}
          <FaListUl size={12} />
          <span>大纲</span>
        </div>
        <span className="outline-count">{headings.length}</span>
      </div>
      
      {!collapsed && (
        <div className="outline-content">
          {headings.map((heading) => (
            <div
              key={heading.id}
              className={`outline-item ${activeId === heading.id ? 'active' : ''}`}
              style={{ paddingLeft: `${(heading.level - 1) * 16 + 12}px` }}
              onClick={() => handleClick(heading)}
            >
              <span className="outline-level">H{heading.level}</span>
              <span className="outline-text">{heading.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Outline;