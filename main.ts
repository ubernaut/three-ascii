export * from "./src/AcerolaAsciiNode.ts";
export * from "./src/glyphs.ts";
export * from "./src/loadAsciiLuts.ts";

if (import.meta.main) {
  console.log("Use `deno task demo:build` and `deno task demo:serve` to run the browser demo.");
}
