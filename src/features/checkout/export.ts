export async function renderPng(node: HTMLElement) {
  await document.fonts?.ready;
  const { toPng } = await import('html-to-image');
  return toPng(node, { pixelRatio: 2, backgroundColor: '#ffffff', cacheBust: true });
}

export async function pngBlob(node: HTMLElement) {
  const res = await fetch(await renderPng(node));
  return res.blob();
}

export function download(href: string, filename: string) {
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
}

export async function savePdf(node: HTMLElement, filename: string) {
  const [{ jsPDF }, dataUrl] = await Promise.all([import('jspdf'), renderPng(node)]);
  const w = node.offsetWidth, h = node.offsetHeight;
  const pdf = new jsPDF({ unit: 'px', format: [w, h], orientation: h >= w ? 'p' : 'l', hotfixes: ['px_scaling'], compress: true });
  pdf.addImage(dataUrl, 'PNG', 0, 0, w, h);
  pdf.save(filename);
}
