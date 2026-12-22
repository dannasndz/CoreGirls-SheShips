import { describe, expect, it } from "vitest";
import { careers } from "@/data/careers";
import { careersEs } from "@/data/careers.es";
import { parseScore, pickCareer, resultUrl, scoreAnswers, topTypes } from "./quiz";

describe("quiz", () => {
  it("cuenta respuestas y detecta empates", () => {
    expect(topTypes(scoreAnswers({ 0: "S", 1: "M", 2: "M" }))).toEqual(["M"]);
    expect(topTypes(scoreAnswers({ 0: "T", 1: "M" }))).toEqual(["T", "M"]);
    expect(topTypes(scoreAnswers({}))).toEqual([]);
  });
  it("elige una carrera del área ganadora, igual en ambos idiomas", () => {
    const answers = { 0: "E", 1: "E", 2: "S" } as const;
    const career = pickCareer(answers, careers);
    expect(career.category).toBe("E");
    expect(pickCareer(answers, careersEs).id).toBe(career.id);
  });
  it("lee el puntaje de la URL que genera y rechaza valores inválidos", () => {
    const score = { S: 5, T: 4, E: 3, M: 3 };
    const params = new URL(resultUrl("biologist", score), "http://x").searchParams;
    expect(parseScore((s) => params.get(s))).toEqual(score);
    expect(parseScore(() => "abc")).toBeNull();
    expect(parseScore(() => null)).toBeNull();
    expect(parseScore(() => 0)).toBeNull();
  });
});
