declare module "pdfmake/build/pdfmake.min.js" {
  const pdfMake: {
    addVirtualFileSystem(files: Record<string, { data: Uint8Array }>): void;
    setFonts(fonts: Record<string, Record<string, string>>): void;
    createPdf(doc: object): { getBlob(): Promise<Blob> };
  };
  export default pdfMake;
}
