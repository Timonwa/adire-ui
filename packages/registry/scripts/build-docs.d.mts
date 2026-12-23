export declare const DOCS_BUILDS: { manifest: string; out: string }[];
export declare function buildDocs(): {
  output: Map<string, string>;
  unmatchedArgs: string[];
};
