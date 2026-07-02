import { marked } from 'marked';
import mermaid from 'mermaid';

let mermaidInitialized = false;

// 代码高亮主题
export type CodeTheme = 'default' | 'monokai' | 'dracula' | 'nord' | 'solarized';

export function getCodeTheme(): CodeTheme {
  const saved = localStorage.getItem('code-theme');
  return (saved as CodeTheme) || 'default';
}

export function setCodeTheme(theme: CodeTheme) {
  localStorage.setItem('code-theme', theme);
}

export function initMermaid(isDark: boolean) {
  mermaid.initialize({
    startOnLoad: false,
    theme: isDark ? 'dark' : 'default',
    securityLevel: 'loose',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  });
  mermaidInitialized = true;
}

export async function renderMarkdown(content: string, isDark: boolean): Promise<string> {
  if (!mermaidInitialized) {
    initMermaid(isDark);
  }

  const codeTheme = getCodeTheme();
  const renderer = new marked.Renderer();
  
  // 自定义代码块渲染
  renderer.code = function(code: string, language: string | undefined) {
    if (language === 'mermaid') {
      return `<div class="mermaid">${code}</div>`;
    }
    return `<pre class="code-theme-${codeTheme}"><code class="language-${language || ''}">${escapeHtml(code)}</code></pre>`;
  };

  // 自定义图片渲染 - 允许 blob: 协议
  renderer.image = function(href: string, title: string, text: string) {
    const allowedProtocols = ['http:', 'https:', 'data:', 'blob:'];
    let safeHref = href || '';
    
    if (safeHref && !safeHref.startsWith('data:') && !safeHref.startsWith('blob:')) {
      try {
        const url = new URL(safeHref);
        if (!allowedProtocols.includes(url.protocol)) {
          safeHref = '';
        }
      } catch {
        // 相对路径，允许
      }
    }
    
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return `<img src="${safeHref}" alt="${escapeHtml(text || '')}"${titleAttr} style="max-width:100%;">`;
  };

  // 自定义链接渲染 - 在新窗口中打开
  renderer.link = function(href: string, title: string, text: string) {
    const allowedProtocols = ['http:', 'https:', 'mailto:'];
    let safeHref = href || '';
    
    if (safeHref) {
      try {
        const url = new URL(safeHref);
        if (!allowedProtocols.includes(url.protocol)) {
          safeHref = '#';
        }
      } catch {
        // 相对路径，允许
      }
    }
    
    const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
    return `<a href="${safeHref}"${titleAttr} target="_blank" rel="noopener noreferrer">${text}</a>`;
  };

  marked.setOptions({
    renderer,
    gfm: true,
    breaks: true
  });

  let html = marked.parse(content) as string;
  
  // 渲染Mermaid图表
  const mermaidDivs = html.match(/<div class="mermaid">[\s\S]*?<\/div>/g);
  if (mermaidDivs) {
    for (const div of mermaidDivs) {
      const code = div.replace(/<div class="mermaid">/, '').replace(/<\/div>/, '');
      try {
        const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
        const { svg } = await mermaid.render(id, code);
        html = html.replace(div, `<div class="mermaid">${svg}</div>`);
      } catch (e) {
        console.error('Mermaid render error:', e);
        html = html.replace(div, `<div class="mermaid-error" style="color:red;padding:16px;border:1px solid red;border-radius:8px;">图表渲染错误: ${escapeHtml(code)}</div>`);
      }
    }
  }

  return html;
}

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  };
  return text.replace(/[&<>"']/g, m => map[m]);
}