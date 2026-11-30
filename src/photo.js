/* ==========================================================================
   Photo · turn a picked image file into a small square avatar.
   Center-crops to a square and redraws it on a canvas at 224px, so the
   result is light enough for localStorage and carries no photo metadata
   (camera, location). Everything happens in the browser; nothing uploads.
   ========================================================================== */
export const AVATAR_PX = 224;   /* 4x the 56px profile avatar */

export function squarePhoto(file){
  return new Promise(function(resolve, reject){
    if (!file || !/^image\//.test(file.type)){ reject(new Error('not an image')); return; }
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = function(){
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
      const canvas = document.createElement('canvas');
      canvas.width = canvas.height = AVATAR_PX;
      canvas.getContext('2d').drawImage(img, sx, sy, side, side, 0, 0, AVATAR_PX, AVATAR_PX);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = function(){ URL.revokeObjectURL(url); reject(new Error('unreadable image')); };
    img.src = url;
  });
}
