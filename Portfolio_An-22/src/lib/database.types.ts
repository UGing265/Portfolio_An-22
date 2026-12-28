// Written by hand to match supabase/migrations: change them together.

type Table<Row, Required extends keyof Row> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Omit<Row, Required>>;
  Update: Partial<Row>;
  Relationships: [];
};

type Visibility = "private" | "public";

type Topic = { id: string; slug: string; name: string };

type Post = {
  id: string;
  topic_id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: { [key: string]: unknown };
  /** The database would also take "video", which the site no longer uses. */
          kind: "article" | "diary";
  tags: string[];
  status: "draft" | "published";
  visibility: Visibility;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

type Media = {
  id: string;
  post_id: string | null;
  kind: "image" | "youtube";
  storage_path: string | null;
  youtube_id: string | null;
  caption: string | null;
  is_cover: boolean;
  visibility: Visibility;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      topics: Table<Topic, "slug" | "name">;
      posts: Table<Post, "topic_id" | "slug" | "title" | "kind">;
      media: Table<Media, "kind">;
      admins: Table<{ user_id: string }, "user_id">;
    };
    Views: Record<never, never>;
    Functions: Record<never, never>;
  };
};
