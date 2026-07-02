import React, { useState, useEffect } from 'react';
import { FaPalette, FaCheck, FaUndo, FaClock, FaSave, FaCode, FaGithub, FaKey, FaSpinner } from 'react-icons/fa';
import { CodeTheme, getCodeTheme, setCodeTheme } from '../utils/markdown';

interface ThemeColors {
  accent: string;
  bg: string;
  sidebar: string;
  text: string;
  border: string;
}

interface ThemePreset {
  name: string;
  colors: ThemeColors;
  dark: ThemeColors;
}

const presets: ThemePreset[] = [
  {
    name: '靛蓝紫',
    colors: { accent: '#6366f1', bg: '#f8fafc', sidebar: '#f1f5f9', text: '#1e293b', border: '#e2e8f0' },
    dark: { accent: '#818cf8', bg: '#0f172a', sidebar: '#1e293b', text: '#e2e8f0', border: '#334155' }
  },
  {
    name: '翡翠绿',
    colors: { accent: '#10b981', bg: '#f0fdf4', sidebar: '#ecfdf5', text: '#14532d', border: '#bbf7d0' },
    dark: { accent: '#34d399', bg: '#0a1f12', sidebar: '#14291c', text: '#d1fae5', border: '#1f4b30' }
  },
  {
    name: '玫瑰红',
    colors: { accent: '#f43f5e', bg: '#fff1f2', sidebar: '#ffe4e6', text: '#881337', border: '#fecdd3' },
    dark: { accent: '#fb7185', bg: '#1c0a0e', sidebar: '#2d1118', text: '#fecdd3', border: '#4c1520' }
  },
  {
    name: '琥珀橙',
    colors: { accent: '#f59e0b', bg: '#fffbeb', sidebar: '#fef3c7', text: '#78350f', border: '#fde68a' },
    dark: { accent: '#fbbf24', bg: '#1a1207', sidebar: '#2d200d', text: '#fef3c7', border: '#4a3518' }
  },
  {
    name: '天蓝色',
    colors: { accent: '#0ea5e9', bg: '#f0f9ff', sidebar: '#e0f2fe', text: '#0c4a6e', border: '#bae6fd' },
    dark: { accent: '#38bdf8', bg: '#0a1628', sidebar: '#12243d', text: '#e0f2fe', border: '#1e3a5f' }
  },
  {
    name: '深空灰',
    colors: { accent: '#64748b', bg: '#f8fafc', sidebar: '#f1f5f9', text: '#0f172a', border: '#e2e8f0' },
    dark: { accent: '#94a3b8', bg: '#0f1117', sidebar: '#1a1d27', text: '#e2e8f0', border: '#2a2d3a' }
  },
  {
    name: '樱花粉',
    colors: { accent: '#ec4899', bg: '#fdf2f8', sidebar: '#fce7f3', text: '#831843', border: '#fbcfe8' },
    dark: { accent: '#f472b6', bg: '#1a0d14', sidebar: '#2d1524', text: '#fce7f3', border: '#4a1d33' }
  },
  {
    name: '原木色',
    colors: { accent: '#a16207', bg: '#fefce8', sidebar: '#fef9c3', text: '#422006', border: '#fef08a' },
    dark: { accent: '#ca8a04', bg: '#141208', sidebar: '#242010', text: '#fef9c3', border: '#3d3518' }
  }
];

const codeThemes: { id: CodeTheme; name: string; bg: string; text: string }[] = [
  { id: 'default', name: '默认', bg: '#f6f8fa', text: '#24292e' },
  { id: 'monokai', name: 'Monokai', bg: '#272822', text: '#f8f8f2' },
  { id: 'dracula', name: 'Dracula', bg: '#282a36', text: '#f8f8f2' },
  { id: 'nord', name: 'Nord', bg: '#2e3440', text: '#eceff4' },
  { id: 'solarized', name: 'Solarized', bg: '#002b36', text: '#839496' }
];

interface ThemeSettingsProps {
  isDarkMode: boolean;
  autoSaveEnabled: boolean;
  autoSaveInterval: number;
  onThemeChange: (colors: ThemeColors) => void;
  onAutoSaveChange: (enabled: boolean, interval: number) => void;
  onClose: () => void;
}

const ThemeSettings: React.FC<ThemeSettingsProps> = ({ 
  isDarkMode, 
  autoSaveEnabled, 
  autoSaveInterval, 
  onThemeChange, 
  onAutoSaveChange, 
  onClose 
}) => {
  const [customColors, setCustomColors] = useState<ThemeColors>(
    isDarkMode 
      ? { accent: '#818cf8', bg: '#0f172a', sidebar: '#1e293b', text: '#e2e8f0', border: '#334155' }
      : { accent: '#6366f1', bg: '#f8fafc', sidebar: '#f1f5f9', text: '#1e293b', border: '#e2e8f0' }
  );
  const [selectedPreset, setSelectedPreset] = useState<string>('靛蓝紫');
  const [localAutoSaveEnabled, setLocalAutoSaveEnabled] = useState(autoSaveEnabled);
  const [localAutoSaveInterval, setLocalAutoSaveInterval] = useState(autoSaveInterval);
  const [selectedCodeTheme, setSelectedCodeTheme] = useState<CodeTheme>(getCodeTheme());
  
  // GitHub配置
  const [githubToken, setGithubToken] = useState('');
  const [githubOwner, setGithubOwner] = useState('jing-ddd');
  const [githubRepo, setGithubRepo] = useState('blog');
  const [githubBranch, setGithubBranch] = useState('main');
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{ success: boolean; message: string } | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('custom-theme');
    const savedPreset = localStorage.getItem('selected-preset');
    if (savedTheme) {
      setCustomColors(JSON.parse(savedTheme));
    }
    if (savedPreset) {
      setSelectedPreset(savedPreset);
    }
    
    // 加载GitHub配置
    loadGithubConfig();
  }, []);

  const loadGithubConfig = async () => {
    if (window.electronAPI) {
      const config = await window.electronAPI.loadGithubConfig();
      if (config.token) setGithubToken(config.token);
      if (config.owner) setGithubOwner(config.owner);
      if (config.repo) setGithubRepo(config.repo);
      if (config.branch) setGithubBranch(config.branch);
    }
  };

  const saveGithubConfig = async () => {
    if (window.electronAPI) {
      await window.electronAPI.saveGithubConfig({
        token: githubToken,
        owner: githubOwner,
        repo: githubRepo,
        branch: githubBranch
      });
    }
  };

  const testConnection = async () => {
    setTestingConnection(true);
    setConnectionResult(null);
    
    // 先保存配置
    await saveGithubConfig();
    
    if (window.electronAPI) {
      const result = await window.electronAPI.testGithubConnection();
      setConnectionResult({
        success: result.success,
        message: result.success ? result.message || '连接成功' : result.error || '连接失败'
      });
    }
    
    setTestingConnection(false);
  };

  const handlePresetClick = (preset: ThemePreset) => {
    setSelectedPreset(preset.name);
    const colors = isDarkMode ? preset.dark : preset.colors;
    setCustomColors(colors);
    applyTheme(colors);
    localStorage.setItem('selected-preset', preset.name);
  };

  const handleCustomColorChange = (key: keyof ThemeColors, value: string) => {
    const newColors = { ...customColors, [key]: value };
    setCustomColors(newColors);
    applyTheme(newColors);
    setSelectedPreset('自定义');
    localStorage.setItem('selected-preset', '自定义');
  };

  const applyTheme = (colors: ThemeColors) => {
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
    
    localStorage.setItem('custom-theme', JSON.stringify(colors));
    onThemeChange(colors);
  };

  const resetTheme = () => {
    const defaultPreset = presets[0];
    const colors = isDarkMode ? defaultPreset.dark : defaultPreset.colors;
    setCustomColors(colors);
    setSelectedPreset(defaultPreset.name);
    applyTheme(colors);
    localStorage.setItem('selected-preset', defaultPreset.name);
    localStorage.removeItem('custom-theme');
  };

  const handleAutoSaveSave = () => {
    onAutoSaveChange(localAutoSaveEnabled, localAutoSaveInterval);
  };

  const handleCodeThemeChange = (theme: CodeTheme) => {
    setSelectedCodeTheme(theme);
    setCodeTheme(theme);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div 
        className="w-[520px] max-h-[80vh] overflow-auto rounded-2xl shadow-2xl"
        style={{ background: 'var(--bg-color)', border: '1px solid var(--border-color)' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center">
              <FaPalette size={20} className="text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-lg" style={{ color: 'var(--text-color)' }}>设置</h3>
              <p className="text-xs opacity-60">主题、自动保存和发布配置</p>
            </div>
          </div>
          <button
            onClick={resetTheme}
            className="flex items-center gap-2 px-3 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            style={{ color: 'var(--text-color)' }}
            title="恢复默认"
          >
            <FaUndo size={12} />
            <span>重置主题</span>
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* GitHub配置 */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--sidebar-bg)' }}>
            <div className="flex items-center gap-2 mb-4">
              <FaGithub size={16} style={{ color: 'var(--accent-color)' }} />
              <h4 className="font-medium" style={{ color: 'var(--text-color)' }}>GitHub 发布配置</h4>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="flex items-center gap-2 text-sm mb-1" style={{ color: 'var(--text-color)' }}>
                  <FaKey size={12} />
                  Personal Access Token
                </label>
                <input
                  type="password"
                  value={githubToken}
                  onChange={(e) => setGithubToken(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm font-mono"
                  style={{ 
                    background: 'var(--bg-color)', 
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-color)'
                  }}
                  placeholder="ghp_xxxxxxxxxxxx"
                />
                <p className="text-xs mt-1 opacity-50" style={{ color: 'var(--text-color)' }}>
                  在 GitHub Settings → Developer settings → Personal access tokens 创建
                </p>
              </div>
              
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm mb-1 block" style={{ color: 'var(--text-color)' }}>用户名</label>
                  <input
                    type="text"
                    value={githubOwner}
                    onChange={(e) => setGithubOwner(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm"
                    style={{ 
                      background: 'var(--bg-color)', 
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-color)'
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block" style={{ color: 'var(--text-color)' }}>仓库名</label>
                  <input
                    type="text"
                    value={githubRepo}
                    onChange={(e) => setGithubRepo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm"
                    style={{ 
                      background: 'var(--bg-color)', 
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-color)'
                    }}
                  />
                </div>
                <div>
                  <label className="text-sm mb-1 block" style={{ color: 'var(--text-color)' }}>分支</label>
                  <input
                    type="text"
                    value={githubBranch}
                    onChange={(e) => setGithubBranch(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm"
                    style={{ 
                      background: 'var(--bg-color)', 
                      border: '1px solid var(--border-color)',
                      color: 'var(--text-color)'
                    }}
                  />
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={saveGithubConfig}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                  style={{ 
                    background: 'var(--accent-color)', 
                    color: 'white'
                  }}
                >
                  <FaSave size={12} />
                  <span>保存配置</span>
                </button>
                
                <button
                  onClick={testConnection}
                  disabled={testingConnection || !githubToken}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
                  style={{ 
                    background: 'var(--bg-color)', 
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-color)',
                    opacity: testingConnection || !githubToken ? 0.5 : 1
                  }}
                >
                  {testingConnection ? (
                    <FaSpinner className="animate-spin" size={12} />
                  ) : (
                    <FaGithub size={12} />
                  )}
                  <span>测试连接</span>
                </button>
              </div>
              
              {connectionResult && (
                <div 
                  className="p-3 rounded-lg text-sm"
                  style={{ 
                    background: connectionResult.success ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: connectionResult.success ? '#10b981' : '#ef4444'
                  }}
                >
                  {connectionResult.message}
                </div>
              )}
            </div>
          </div>

          {/* 自动保存设置 */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--sidebar-bg)' }}>
            <div className="flex items-center gap-2 mb-4">
              <FaClock size={16} style={{ color: 'var(--accent-color)' }} />
              <h4 className="font-medium" style={{ color: 'var(--text-color)' }}>自动保存</h4>
            </div>
            
            <div className="flex items-center gap-4 mb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localAutoSaveEnabled}
                  onChange={(e) => setLocalAutoSaveEnabled(e.target.checked)}
                  style={{ accentColor: 'var(--accent-color)' }}
                />
                <span className="text-sm" style={{ color: 'var(--text-color)' }}>启用自动保存</span>
              </label>
            </div>
            
            {localAutoSaveEnabled && (
              <div className="flex items-center gap-3">
                <span className="text-sm" style={{ color: 'var(--text-color)' }}>保存间隔：</span>
                <select
                  value={localAutoSaveInterval}
                  onChange={(e) => setLocalAutoSaveInterval(Number(e.target.value))}
                  className="px-3 py-1.5 rounded-lg text-sm"
                  style={{ 
                    background: 'var(--bg-color)', 
                    border: '1px solid var(--border-color)',
                    color: 'var(--text-color)'
                  }}
                >
                  <option value={1}>1 分钟</option>
                  <option value={2}>2 分钟</option>
                  <option value={5}>5 分钟</option>
                  <option value={10}>10 分钟</option>
                  <option value={15}>15 分钟</option>
                  <option value={30}>30 分钟</option>
                </select>
                <button
                  onClick={handleAutoSaveSave}
                  className="px-3 py-1.5 rounded-lg text-sm flex items-center gap-1"
                  style={{ 
                    background: 'var(--accent-color)', 
                    color: 'white'
                  }}
                >
                  <FaSave size={12} />
                  <span>保存设置</span>
                </button>
              </div>
            )}
          </div>

          {/* 代码高亮主题 */}
          <div className="p-4 rounded-xl" style={{ background: 'var(--sidebar-bg)' }}>
            <div className="flex items-center gap-2 mb-4">
              <FaCode size={16} style={{ color: 'var(--accent-color)' }} />
              <h4 className="font-medium" style={{ color: 'var(--text-color)' }}>代码高亮主题</h4>
            </div>
            
            <div className="grid grid-cols-5 gap-3">
              {codeThemes.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => handleCodeThemeChange(theme.id)}
                  className="relative rounded-xl p-3 transition-all duration-200 hover:scale-105"
                  style={{ 
                    background: theme.bg,
                    border: selectedCodeTheme === theme.id ? `2px solid var(--accent-color)` : '2px solid transparent',
                    boxShadow: selectedCodeTheme === theme.id ? `0 0 0 4px var(--accent-color)20` : 'none'
                  }}
                >
                  {selectedCodeTheme === theme.id && (
                    <div className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center" style={{ background: 'var(--accent-color)' }}>
                      <FaCheck size={8} className="text-white" />
                    </div>
                  )}
                  <div className="text-xs font-mono mb-1" style={{ color: theme.text }}>Aa</div>
                  <div className="text-xs font-medium" style={{ color: theme.text }}>{theme.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 主题设置 */}
          <div>
            <h4 className="text-sm font-medium mb-3" style={{ color: 'var(--text-color)' }}>预设主题</h4>
            <div className="grid grid-cols-4 gap-3">
              {presets.map((preset) => {
                const colors = isDarkMode ? preset.dark : preset.colors;
                const isSelected = selectedPreset === preset.name;
                return (
                  <button
                    key={preset.name}
                    onClick={() => handlePresetClick(preset)}
                    className="relative group rounded-xl p-3 transition-all duration-200 hover:scale-105"
                    style={{ 
                      background: colors.bg,
                      border: isSelected ? `2px solid ${colors.accent}` : '2px solid transparent',
                      boxShadow: isSelected ? `0 0 0 4px ${colors.accent}20` : 'none'
                    }}
                  >
                    {isSelected && (
                      <div className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center" style={{ background: colors.accent }}>
                        <FaCheck size={10} className="text-white" />
                      </div>
                    )}
                    <div className="flex gap-1.5 mb-2">
                      <div className="w-4 h-4 rounded-full" style={{ background: colors.accent }} />
                      <div className="w-4 h-4 rounded-full" style={{ background: colors.sidebar }} />
                      <div className="w-4 h-4 rounded-full" style={{ background: colors.text }} />
                    </div>
                    <p className="text-xs font-medium text-left" style={{ color: colors.text }}>{preset.name}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium mb-3" style={{ color: 'var(--text-color)' }}>自定义颜色</h4>
            <div className="space-y-3">
              {Object.entries(customColors).map(([key, value]) => (
                <div key={key} className="flex items-center gap-3">
                  <label className="w-16 text-sm" style={{ color: 'var(--text-color)' }}>
                    {key === 'accent' ? '强调色' : 
                     key === 'bg' ? '背景色' :
                     key === 'sidebar' ? '侧边栏' :
                     key === 'text' ? '文字色' : '边框色'}
                  </label>
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="color"
                      value={value}
                      onChange={(e) => handleCustomColorChange(key as keyof ThemeColors, e.target.value)}
                      className="w-8 h-8 rounded-lg cursor-pointer border-0"
                      style={{ background: value }}
                    />
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => handleCustomColorChange(key as keyof ThemeColors, e.target.value)}
                      className="flex-1 px-3 py-1.5 text-sm rounded-lg font-mono"
                      style={{ 
                        background: 'var(--sidebar-bg)',
                        border: '1px solid var(--border-color)',
                        color: 'var(--text-color)'
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 px-6 py-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            style={{ color: 'var(--text-color)' }}
          >
            关闭
          </button>
        </div>
      </div>
    </div>
  );
};

export default ThemeSettings;