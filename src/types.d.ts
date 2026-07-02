declare global {
  interface Window {
    electronAPI: {
      readFile: (filePath: string) => Promise<{ success: boolean; content?: string; error?: string }>;
      writeFile: (filePath: string, content: string) => Promise<{ success: boolean; error?: string }>;
      readDirectory: (dirPath: string) => Promise<{ success: boolean; items?: FileItem[]; error?: string }>;
      saveFileDialog: (content: string) => Promise<{ success: boolean; filePath?: string; error?: string }>;
      createNewFile: () => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
      openFileDialog: () => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
      openFolderDialog: () => Promise<{ success: boolean; folderPath?: string; error?: string }>;
      checkIsDirectory: (filePath: string) => Promise<{ success: boolean; isDirectory?: boolean; error?: string }>;
      deleteFile: (filePath: string) => Promise<{ success: boolean; error?: string }>;
      renameFile: (oldPath: string, newPath: string) => Promise<{ success: boolean; error?: string }>;
      createFileInFolder: (folderPath: string, fileName: string) => Promise<{ success: boolean; filePath?: string; content?: string; error?: string }>;
      
      // GitHub相关
      loadGithubConfig: () => Promise<GithubConfig>;
      saveGithubConfig: (config: GithubConfig) => Promise<{ success: boolean }>;
      publishToGithub: (data: PublishData) => Promise<{ success: boolean; url?: string; message?: string; error?: string }>;
      testGithubConnection: () => Promise<{ success: boolean; message?: string; error?: string }>;
      
      exportPDF: (htmlContent: string) => Promise<{ success: boolean; error?: string }>;
      exportHTML: (htmlContent: string) => Promise<{ success: boolean; error?: string }>;
      onFileOpened: (callback: (data: { filePath: string; content: string }) => void) => void;
      onFolderOpened: (callback: (path: string) => void) => void;
      onSaveFile: (callback: () => void) => void;
      removeAllListeners: (channel: string) => void;
    };
  }
}

export interface FileItem {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: FileItem[];
}

export interface GithubConfig {
  token: string;
  owner: string;
  repo: string;
  branch: string;
}

export interface PublishData {
  title: string;
  description: string;
  tags: string[];
  category: string;
  slug: string;
  content: string;
}