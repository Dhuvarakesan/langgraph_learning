// Graph state definition
export interface RAGState {
  query: string;
  rewrittenQuery?: string;
  retrievedDocs?: any[];
  rerankedDocs?: any[];
  answer?: string;
  sharepointFiles?: any[];
}
