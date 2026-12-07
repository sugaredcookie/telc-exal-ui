export declare function fileToBase64(file: File): Promise<string>;
export declare function isImageFile(fileOrUrl: File | string): boolean;
export declare function isPdfFile(fileOrUrl: File | string): boolean;
export declare function getFilePreviewUrl(filePath: string, apiBaseUrl?: string): string;
export declare function getFileDownloadUrl(filePath: string, apiBaseUrl?: string): string;
export declare function getFileSizeReadable(bytes: number): string;
