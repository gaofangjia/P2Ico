export type IconSize = 16 | 32 | 48 | 64 | 128 | 256;

export interface IcoConfig {
  sizes: IconSize[];
}

export interface ProcessedImage {
  size: IconSize;
  blob: Blob;
  url: string;
}

export interface IconFile {
  originalName: string;
  url: string;
  imgElement: HTMLImageElement;
}