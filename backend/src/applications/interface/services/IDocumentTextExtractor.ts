export interface IDocumentTextExtractor {
  readonly engineName: string;
  extractText(file: Buffer, contentType: string): Promise<string>;
}
