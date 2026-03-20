import { assertEquals } from "@std/assert";

import {
  bucketAsciiLuminance,
  classifyEdgeDirection,
  glyphForTile,
  pickDominantEdgeDirection,
} from "./main.ts";

Deno.test("classifyEdgeDirection matches Acerola buckets", () => {
  assertEquals(classifyEdgeDirection(0, true), 0);
  assertEquals(classifyEdgeDirection(Math.PI / 2, true), 1);
  assertEquals(classifyEdgeDirection(-Math.PI / 4, true), 2);
  assertEquals(classifyEdgeDirection(Math.PI / 4, true), 3);
  assertEquals(classifyEdgeDirection(0, false), -1);
});

Deno.test("bucketAsciiLuminance quantizes into 10 fill glyph bands", () => {
  assertEquals(bucketAsciiLuminance(0), 0);
  assertEquals(bucketAsciiLuminance(0.25), 1);
  assertEquals(bucketAsciiLuminance(0.65), 5);
  assertEquals(bucketAsciiLuminance(1), 9);
  assertEquals(bucketAsciiLuminance(0.2, 1, 1, true), 7);
});

Deno.test("pickDominantEdgeDirection ignores empty samples", () => {
  assertEquals(pickDominantEdgeDirection([-1, -1, 0, 0, 0, 1], 3), 0);
  assertEquals(pickDominantEdgeDirection([-1, -1, 0, 1], 3), -1);
});

Deno.test("glyphForTile prioritizes edges over fill", () => {
  assertEquals(glyphForTile(0, 4), "|");
  assertEquals(glyphForTile(-1, 4), "O");
  assertEquals(glyphForTile(-1, 4, false, false), " ");
});
