export interface NotebookFolder {
  readonly id: string;
  readonly title: string;
}

export interface Notebook {
  readonly folders?: readonly NotebookFolder[];
  readonly id: string;
  readonly title: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export type PageRotation = 0 | 90 | 180 | 270;

export interface VectorisationProvenance {
  readonly engine: string;
  readonly engineVersion: string;
  readonly preset: string;
  readonly presetVersion: number;
}

interface PageIdentity {
  readonly folderId?: string;
  readonly id: string;
  readonly notebookId: string;
  readonly order: number;
  readonly createdAt: number;
  readonly updatedAt: number;
}

export interface InkPage extends PageIdentity {
  readonly kind: 'ink';
  readonly guide: 'off' | 'ruled' | 'grid';
  readonly sourceAssetId?: never;
  readonly thumbnailAssetId?: never;
  readonly vectorAssetId?: never;
  readonly rotation?: never;
  readonly vectorisation?: never;
}

export interface PhotoPage extends PageIdentity {
  readonly kind?: 'photo';
  readonly sourceAssetId: string;
  readonly thumbnailAssetId: string;
  readonly vectorAssetId?: string;
  readonly width: number;
  readonly height: number;
  readonly rotation: PageRotation;
  readonly vectorisation?: VectorisationProvenance;
}

export type NotebookPage = PhotoPage | InkPage;
export type NotebookAssetKind = 'source' | 'thumbnail' | 'vector' | 'ink';

export interface NotebookAsset {
  readonly id: string;
  readonly notebookId: string;
  readonly pageId: string;
  readonly kind: NotebookAssetKind;
  readonly strokeId?: string;
  readonly mime: string;
  readonly size: number;
  readonly blob: Blob;
  readonly createdAt: number;
}

export interface NotebookAssetInput {
  readonly mime: string;
  readonly blob: Blob;
}

export interface AddPageInput {
  readonly folderId?: string;
  readonly notebookId: string;
  readonly source: NotebookAssetInput;
  readonly thumbnail: NotebookAssetInput;
  readonly width: number;
  readonly height: number;
}

export interface AttachVectorInput {
  readonly pageId: string;
  readonly vector: NotebookAssetInput;
  readonly vectorisation: VectorisationProvenance;
}
