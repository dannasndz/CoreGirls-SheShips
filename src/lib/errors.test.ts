import { describe, expect, it } from "vitest";
import es from "@/lib/i18n/locales/site.es";
import en from "@/lib/i18n/locales/site.en";
import { canRetry, ERROR_KINDS, errorKind } from "@/lib/errors";
import { JOIN_BLOCK_MESSAGES } from "@/lib/projects-validation";

describe("errorKind", () => {
  it.each([
    [0, "network", "offline"], [401, "Unauthorized", "session"], [403, "Forbidden", "forbidden"], [404, "Post not found", "gone"],
    [409, "Event is full", "full"], [400, "Project is full", "full"], [400, JOIN_BLOCK_MESSAGES.lleno, "full"],
    [409, "Event is not open", "closed"], [400, JOIN_BLOCK_MESSAGES.cerrado, "closed"], [400, JOIN_BLOCK_MESSAGES.fecha_fin, "closed"],
    [409, JOIN_BLOCK_MESSAGES.pendiente, "conflict"], [400, "Title and content are required", "invalid"],
    [500, "Internal server error", "server"], [503, null, "server"],
  ])("%s %s es %s", (status, error, kind) => {
    expect(errorKind({ status, error })).toBe(kind);
  });

  it("solo ofrece reintentar cuando puede servir", () => {
    expect(ERROR_KINDS.filter(canRetry)).toEqual(["offline", "server"]);
  });

  it("cada tipo tiene título y texto en los dos idiomas", () => {
    for (const site of [es, en]) {
      const copy = site.error as unknown as Record<string, { title: string; text: string }>;
      for (const kind of ERROR_KINDS) expect(copy[kind].title && copy[kind].text, kind).toBeTruthy();
    }
  });
});
