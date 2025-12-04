import { IconSize } from '../types';

/**
 * Resizes an image to a specific dimension with optional rounded corners and returns the PNG blob.
 */
const resizeImage = (img: HTMLImageElement, size: number, borderRadiusPercent: number = 0): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    if (!ctx) {
      reject(new Error('Canvas context not available'));
      return;
    }

    // High quality resizing configuration
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.clearRect(0, 0, size, size);

    // Apply rounded corners if needed
    if (borderRadiusPercent > 0) {
      const radius = (size * borderRadiusPercent) / 100;
      ctx.beginPath();
      // Using arcTo for broad compatibility
      ctx.moveTo(radius, 0);
      ctx.arcTo(size, 0, size, size, radius);
      ctx.arcTo(size, size, 0, size, radius);
      ctx.arcTo(0, size, 0, 0, radius);
      ctx.arcTo(0, 0, size, 0, radius);
      ctx.closePath();
      ctx.clip();
    }

    ctx.drawImage(img, 0, 0, size, size);

    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to create blob'));
      }
    }, 'image/png');
  });
};

/**
 * Constructs a binary .ico file from an array of PNG blobs.
 */
export const generateIco = async (
  img: HTMLImageElement, 
  sizes: IconSize[], 
  borderRadiusPercent: number = 0
): Promise<Blob> => {
  // 1. Generate PNG Blobs for all requested sizes
  const processedImages = await Promise.all(
    sizes.map(async (size) => {
      const blob = await resizeImage(img, size, borderRadiusPercent);
      const buffer = await blob.arrayBuffer();
      return { size, buffer, blob };
    })
  );

  const numImages = processedImages.length;
  const headerSize = 6;
  const entrySize = 16;
  const directorySize = numImages * entrySize;
  
  // Calculate total size + offsets
  let currentOffset = headerSize + directorySize;
  let totalSize = headerSize + directorySize;
  
  processedImages.forEach(img => {
    totalSize += img.buffer.byteLength;
  });

  const buffer = new ArrayBuffer(totalSize);
  const dataView = new DataView(buffer);

  // --- Write ICONDIR Header ---
  dataView.setUint16(0, 0, true); // Reserved
  dataView.setUint16(2, 1, true); // Type (1 = ICO)
  dataView.setUint16(4, numImages, true); // Count

  // --- Write Directory Entries & Image Data ---
  let directoryOffset = 6;

  for (const image of processedImages) {
    const { size, buffer: imgBuffer } = image;
    const byteLength = imgBuffer.byteLength;

    // Width & Height (0 means 256px in ICO spec)
    const dim = size === 256 ? 0 : size;
    
    dataView.setUint8(directoryOffset + 0, dim); // Width
    dataView.setUint8(directoryOffset + 1, dim); // Height
    dataView.setUint8(directoryOffset + 2, 0);   // Palette count (0 = >=256 colors)
    dataView.setUint8(directoryOffset + 3, 0);   // Reserved
    dataView.setUint16(directoryOffset + 4, 1, true);  // Color planes
    dataView.setUint16(directoryOffset + 6, 32, true); // Bits per pixel
    dataView.setUint32(directoryOffset + 8, byteLength, true); // Size of data
    dataView.setUint32(directoryOffset + 12, currentOffset, true); // Offset of data

    // Write the actual PNG data at currentOffset
    const uint8Buffer = new Uint8Array(buffer);
    uint8Buffer.set(new Uint8Array(imgBuffer), currentOffset);

    // Update cursors
    directoryOffset += entrySize;
    currentOffset += byteLength;
  }

  return new Blob([buffer], { type: 'image/x-icon' });
};