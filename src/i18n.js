export const messages = {
  en: { title: 'Image to PDF', pick: 'Choose an image', hint: 'Drag on the image to select the crop area.', reset: 'Reset crop', convert: 'Download PDF', lang: 'Language' },
  fr: { title: 'Image vers PDF', pick: 'Choisir une image', hint: "Faites glisser sur l'image pour sélectionner la zone à recadrer.", reset: 'Réinitialiser', convert: 'Télécharger le PDF', lang: 'Langue' },
  es: { title: 'Imagen a PDF', pick: 'Elegir una imagen', hint: 'Arrastra sobre la imagen para seleccionar el área de recorte.', reset: 'Restablecer', convert: 'Descargar PDF', lang: 'Idioma' },
  zh: { title: '图片转 PDF', pick: '选择图片', hint: '在图片上拖动以选择裁剪区域。', reset: '重置裁剪', convert: '下载 PDF', lang: '语言' },
};

export function detectLang(nav = globalThis.navigator) {
  const l = ((nav && nav.language) || 'en').slice(0, 2).toLowerCase();
  return l in messages ? l : 'en';
}
