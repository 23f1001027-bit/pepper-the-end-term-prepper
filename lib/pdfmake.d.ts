// Just enough of pdfmake's types for lib/notespdf.ts (its own package ships none).
export type Content = string | { [key: string]: unknown };
export type TDocumentDefinitions = {
  pageSize: string; pageMargins: number[]; info: Record<string, string>; defaultStyle: Record<string, unknown>; content: Content[];
  footer: (page: number, pages: number) => Content;
};
