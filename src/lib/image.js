// Client-side compression so the base64 payload stays <= 3MB (API contract)
const MAX_BASE64_BYTES = 3 * 1024 * 1024;
const MAX_DIMENSION = 1800;

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image file.')); };
    img.src = url;
  });
}

const toBlob = (canvas, quality) =>
  new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality));

const blobToBase64 = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1]);
    reader.onerror = () => reject(new Error('Could not encode the image.'));
    reader.readAsDataURL(blob);
  });

/** @returns {Promise<{ base64: string, mimeType: 'image/jpeg', previewUrl: string }>} */
export async function compressImage(file) {
  if (!file?.type?.startsWith('image/')) {
    throw new Error('Please choose an image file (JPG, PNG or WebP).');
  }
  const img = await loadImage(file);
  let scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.85, 0.7, 0.55]) {
      const blob = await toBlob(canvas, quality);
      if (blob && Math.ceil((blob.size * 4) / 3) <= MAX_BASE64_BYTES) {
        const base64 = await blobToBase64(blob);
        return { base64, mimeType: 'image/jpeg', previewUrl: `data:image/jpeg;base64,${base64}` };
      }
    }
    scale *= 0.75;
  }
  throw new Error('Image is too large even after compression. Try a smaller photo.');
}
