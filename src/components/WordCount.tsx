import React, { useMemo } from 'react';
import { FaFont, FaClock, FaFileWord } from 'react-icons/fa';

interface WordCountProps {
  content: string;
}

const WordCount: React.FC<WordCountProps> = ({ content }) => {
  const stats = useMemo(() => {
    if (!content) {
      return {
        characters: 0,
        words: 0,
        lines: 0,
        readTime: 0
      };
    }

    // 字符数（不含空格）
    const characters = content.replace(/\s/g, '').length;
    
    // 中文字符数
    const chineseChars = (content.match(/[\u4e00-\u9fa5]/g) || []).length;
    
    // 英文单词数
    const englishWords = content
      .replace(/[\u4e00-\u9fa5]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 0).length;
    
    // 总字数（中文字符 + 英文单词）
    const words = chineseChars + englishWords;
    
    // 行数
    const lines = content.split('\n').length;
    
    // 阅读时间（中文按300字/分钟，英文按200词/分钟）
    const readTime = Math.ceil(words / 250);
    
    return {
      characters,
      words,
      lines,
      readTime
    };
  }, [content]);

  return (
    <div className="word-count">
      <div className="word-count-item">
        <FaFont size={10} />
        <span>{stats.characters} 字符</span>
      </div>
      <div className="word-count-item">
        <FaFileWord size={10} />
        <span>{stats.words} 字</span>
      </div>
      <div className="word-count-item">
        <span>{stats.lines} 行</span>
      </div>
      <div className="word-count-item">
        <FaClock size={10} />
        <span>约 {stats.readTime} 分钟</span>
      </div>
    </div>
  );
};

export default WordCount;