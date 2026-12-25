// Shapes of the content that comes from the database (via lib/queries.js and the API).

export type EventItem = {
  id: string;
  name: string;
  nameHindi: string;
  slug: string;
  tagline: string;
  description: string;
  category: string;
  /** Free text, e.g. "Annual · March" */
  when: string;
  highlights: string[];
  cover: string;
  order: number;
  featured: boolean;
  published: boolean;
};

export type AlbumSummary = {
  id: string;
  title: string;
  slug: string;
  description: string;
  date: string | null;
  event: { id: string; name?: string; slug?: string } | null;
  cover: string;
  /** Up to three photo URLs, the cover first — drawn as a stack of prints. */
  previews: string[];
  photoCount: number;
  published?: boolean;
};

export type Photo = {
  id: string;
  url: string;
  width: number | null;
  height: number | null;
  caption?: string;
  /** Album title, when photos from several albums are shown together. */
  album?: string;
};

export type AlbumFull = AlbumSummary & { coverPhotoId: string | null; photos: Photo[] };

/** A member as returned by GET /api/team and lib/queries getTeam() (no phone, no email). */
export type PublicMember = {
  id: string;
  name: string;
  role: "user" | "member" | "admin" | "owner";
  batch: number | null;
  branch: string;
  teams: string[];
  bio: string;
  nameHindi: string;
  position: string;
  positionHindi: string;
  verse: { text: string };
  photo: string;
  social: { linkedin: string; instagram: string };
};
