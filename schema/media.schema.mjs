// Shared curated-media item shape for games / companies / people / teams (see docs/media.md).
import { z } from "zod";

export const COMPANY_MEDIA_KINDS = ["logo", "building", "product", "ad", "press", "other"];
export const PERSON_MEDIA_KINDS = ["portrait", "photo", "press", "other"];
export const TEAM_MEDIA_KINDS = ["logo", "photo", "ad", "press", "other"];

// mediaArray(kinds, { games }) → Zod array. `games: true` adds an optional
// `games: [cdg-…]` field, for an image (e.g. a 代理 ad) that features several
// titles and is stored once on the publisher but surfaced on each game page.
// `boxFaces` (game entries only) enables `box_faces`: one scan that shows several
// box faces (e.g. a back scan with both side strips), each face given as a
// [x, y, w, h] rectangle in fractions of the image. Used by the 3D box viewer.
const FRACTION = z.number().min(0).max(1);
const BOX_RECT = z.tuple([FRACTION, FRACTION, FRACTION, FRACTION]);

export function mediaArray(kinds, { games = false, boxFaces = false } = {}) {
  return z.array(z.object({
    src: z.string(),
    kind: z.enum(kinds),
    caption: z.string().optional(),
    source: z.string(),
    source_url: z.string().url().optional(),
    credit: z.string().optional(),
    cover: z.boolean().optional(),
    slot: z.enum(["hero"]).optional(),
    order: z.number().optional(),
    gallery: z.boolean().optional(),
    ...(games ? { games: z.array(z.string()).optional() } : {}),
    ...(boxFaces ? { box_faces: z.object({
      front: BOX_RECT, back: BOX_RECT, left: BOX_RECT, right: BOX_RECT, top: BOX_RECT, bottom: BOX_RECT,
    }).partial().strict().optional() } : {}),
  })).default([]);
}
