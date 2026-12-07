// Utility functions for file handling

export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // Return full data URL (e.g., data:application/pdf;base64,....)
      resolve(result);
    };
    reader.onerror = (err) => reject(err);
  });
};

export const isImageFile = (fileOrUrl: File | string): boolean => {
  if (fileOrUrl instanceof File) return fileOrUrl.type.startsWith('image/');
  const url = (fileOrUrl || '').toString().toLowerCase();
  return url.endsWith('.jpg') || url.endsWith('.jpeg') || url.endsWith('.png') || url.endsWith('.gif') || url.endsWith('.webp') || url.includes('image/');
};

export const isPdfFile = (fileOrUrl: File | string): boolean => {
  if (fileOrUrl instanceof File) return fileOrUrl.type === 'application/pdf';
  const url = (fileOrUrl || '').toString().toLowerCase();
  return url.endsWith('.pdf') || url.includes('application/pdf');
};

export const getFilePreviewUrl = (filePath: string, apiBaseUrl = ''): string => {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
  const base = apiBaseUrl || window.location.origin;
  const encoded = encodeURIComponent(filePath);
  return `${base}/api/file/view/${encoded}`;
};

export const getFileDownloadUrl = (filePath: string, apiBaseUrl = ''): string => {
  if (!filePath) return '';
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) return filePath;
  const base = apiBaseUrl || window.location.origin;
  const encoded = encodeURIComponent(filePath);
  return `${base}/api/file/download/${encoded}`;
};

export const getFileSizeReadable = (bytes: number): string => {
  if (!bytes) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};
