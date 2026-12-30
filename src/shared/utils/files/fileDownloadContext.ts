import { createContext, useContext } from 'react';
import { downloadBlob } from './downloadBlob';

type FileDownload = (blob: Blob, filename: string) => void | Promise<void>;

export const FileDownloadContext = createContext<FileDownload>(downloadBlob);
export const useFileDownload = () => useContext(FileDownloadContext);
