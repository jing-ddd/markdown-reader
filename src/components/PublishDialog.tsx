import React, { useState, useEffect } from 'react';
import { FaGithub, FaUpload, FaTimes, FaTag, FaFolder, FaCalendar, FaFileAlt, FaSpinner } from 'react-icons/fa';

interface PublishDialogProps {
  isOpen: boolean;
  content: string;
  currentFile: string | null;
  onClose: () => void;
  onPublish: (data: PublishData) => Promise<void>;
}

interface PublishData {
  title: string;
  description: string;
  tags: string[];
  category: string;
  slug: string;
  content: string;
}

const PublishDialog: React.FC<PublishDialogProps> = ({ isOpen, content, currentFile, onClose, onPublish }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [category, setCategory] = useState('Front-end');
  const [slug, setSlug] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      // 从文件名或内容提取标题
      if (currentFile) {
        const fileName = currentFile.split(/[/\\]/).pop()?.replace(/\.md$/, '') || '';
        setTitle(fileName);
      }
      
      // 生成slug
      const today = new Date().toISOString().split('T')[0];
      setSlug(`${today}-${title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}`);
      
      // 从内容提取描述（第一段文字）
      const lines = content.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('---') && !trimmed.startsWith('```')) {
          setDescription(trimmed.substring(0, 150));
          break;
        }
      }
      
      setError('');
    }
  }, [isOpen, currentFile, content]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim()) {
      setError('请输入标题');
      return;
    }
    
    setPublishing(true);
    setError('');
    
    try {
      await onPublish({
        title: title.trim(),
        description: description.trim(),
        tags: tags.split(',').map(t => t.trim()).filter(Boolean),
        category,
        slug,
        content
      });
    } catch (err: any) {
      setError(err.message || '发布失败');
    }
    
    setPublishing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="confirm-overlay" onClick={onClose}>
      <div 
        className="w-[500px] max-h-[85vh] overflow-auto rounded-2xl shadow-2xl"
        style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-800 to-gray-600 flex items-center justify-center">
              <FaGithub size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg" style={{ color: 'var(--text-color)' }}>发布到博客</h3>
              <p className="text-xs opacity-60">推送到 GitHub 仓库</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <FaTimes size={16} style={{ color: 'var(--text-color)' }} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          {/* 标题 */}
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-color)' }}>
              <FaFileAlt size={12} />
              标题
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm"
              style={{ 
                background: 'var(--sidebar-bg)', 
                border: '1px solid var(--border-color)',
                color: 'var(--text-color)'
              }}
              placeholder="文章标题"
              required
            />
          </div>

          {/* 描述 */}
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-color)' }}>
              描述
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm resize-none"
              style={{ 
                background: 'var(--sidebar-bg)', 
                border: '1px solid var(--border-color)',
                color: 'var(--text-color)'
              }}
              placeholder="文章描述（可选）"
              rows={2}
            />
          </div>

          {/* Slug */}
          <div className="mb-4">
            <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-color)' }}>
              Slug（文件名）
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm font-mono"
              style={{ 
                background: 'var(--sidebar-bg)', 
                border: '1px solid var(--border-color)',
                color: 'var(--text-color)'
              }}
              placeholder="my-post-slug"
            />
          </div>

          {/* 标签和分类 */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-color)' }}>
                <FaTag size={12} />
                标签
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg text-sm"
                style={{ 
                  background: 'var(--sidebar-bg)', 
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-color)'
                }}
                placeholder="标签1, 标签2"
              />
            </div>
            <div>
              <label className="flex items-center gap-2 text-sm font-medium mb-2" style={{ color: 'var(--text-color)' }}>
                <FaFolder size={12} />
                分类
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg text-sm"
                style={{ 
                  background: 'var(--sidebar-bg)', 
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-color)'
                }}
              >
                <option value="Front-end">Front-end</option>
                <option value="Back-end">Back-end</option>
                <option value="DevOps">DevOps</option>
                <option value="Database">Database</option>
                <option value="Mobile">Mobile</option>
                <option value="AI">AI</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* 预览Front Matter */}
          <div className="mb-4 p-4 rounded-lg" style={{ background: 'var(--sidebar-bg)' }}>
            <p className="text-xs font-medium mb-2" style={{ color: 'var(--text-color)', opacity: 0.6 }}>Front Matter 预览</p>
            <pre className="text-xs font-mono" style={{ color: 'var(--text-color)' }}>
{`---
title: ${title || '...'}
published: ${new Date().toISOString().split('T')[0]}
description: ${description || '...'}
tags: [${tags || '...'}]
category: ${category}
draft: false
---`}
            </pre>
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="mb-4 p-3 rounded-lg text-sm" style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }}>
              {error}
            </div>
          )}

          {/* 按钮 */}
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg text-sm"
              style={{ color: 'var(--text-color)' }}
            >
              取消
            </button>
            <button
              type="submit"
              disabled={publishing}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white"
              style={{ background: publishing ? '#6b7280' : '#1f2937' }}
            >
              {publishing ? (
                <>
                  <FaSpinner className="animate-spin" size={14} />
                  <span>发布中...</span>
                </>
              ) : (
                <>
                  <FaUpload size={14} />
                  <span>发布</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PublishDialog;