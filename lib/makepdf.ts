import pdfMake from "pdfmake/build/pdfmake.min.js";
import { fontsIn, notesPdf, PDF_FONTS } from "./notespdf";

const fetched = new Map<string, Promise<Uint8Array>>();
const load = (file: string) => {
  let p = fetched.get(file);
  if (!p) {
    p = fetch(`/fonts/${file}`).then(async (r) => {
      if (!r.ok) throw new Error(`Font ${file}: ${r.status}`);
      return new Uint8Array(await r.arrayBuffer());
    });
    p.catch(() => fetched.delete(file)); // so the next click tries again
    fetched.set(file, p);
  }
  return p;
};

export async function makeNotesPdf(input: Parameters<typeof notesPdf>[0]): Promise<Blob> {
  const doc = notesPdf(input);
  const used = fontsIn(doc);
  const files = [...new Set(used.flatMap((f) => Object.values(PDF_FONTS[f])))];
  const data = await Promise.all(files.map(load));
  pdfMake.addVirtualFileSystem(Object.fromEntries(files.map((f, i) => [f, { data: data[i] }])));
  pdfMake.setFonts(Object.fromEntries(used.map((f) => {
    const { normal, bold = normal, italics = normal, bolditalics = normal } = PDF_FONTS[f];
    return [f, { normal, bold, italics, bolditalics }];
  })));
  return pdfMake.createPdf(doc).getBlob();
}
