import type { BlogCategory } from "@/lib/constants";
import type { Heading } from "./docs.type";

/** A blog author, from content/blog/authors.json, named in a post by `id`. */
export interface BlogAuthor {
  id: string;
  name: string;
  /** Their X handle, without the @. */
  x: string;
  image: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  /** The day it was published, as `YYYY-MM-DD`. */
  date: string;
  author: BlogAuthor;
  readingMinutes: number;
  headings: Heading[];
  category: BlogCategory;
  /** A release's version, such as "0.2.0"; only a release has one. */
  version?: string;
  body: string;
}
