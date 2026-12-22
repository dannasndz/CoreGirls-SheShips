import type { Career } from "@/data/careers";
import type { Score, StemType } from "@/types/quiz";

export const STEM_TYPES: StemType[] = ["S", "T", "E", "M"];
export type Answers = Record<number, StemType>;

export function scoreAnswers(answers: Answers): Score {
  const score: Score = { S: 0, T: 0, E: 0, M: 0 };
  for (const type of Object.values(answers)) score[type]++;
  return score;
}

/** Áreas con el puntaje más alto; más de una si hay empate. */
export function topTypes(score: Score): StemType[] {
  const max = Math.max(...STEM_TYPES.map((s) => score[s]));
  return max === 0 ? [] : STEM_TYPES.filter((s) => score[s] === max);
}

/** Las mismas respuestas siempre dan la misma carrera. */
export function pickCareer(answers: Answers, careers: Career[]): Career {
  const [top] = topTypes(scoreAnswers(answers));
  const inArea = careers.filter((c) => c.category === top);
  const growing = inArea.filter((c) => c.growth);
  const pool = growing.length ? growing : inArea;
  const hash = Object.values(answers).reduce((sum, s) => sum + s.charCodeAt(0), 0);
  return pool[hash % pool.length];
}

export function resultUrl(career: string, score: Score) {
  return `/quiz/result?${new URLSearchParams({ career, ...Object.fromEntries(STEM_TYPES.map((s) => [s, String(score[s])])) })}`;
}

/** Convierte a puntaje un objeto o parámetros de la URL; null si no es válido. */
export function parseScore(get: (type: StemType) => unknown): Score | null {
  const score: Score = { S: 0, T: 0, E: 0, M: 0 };
  for (const s of STEM_TYPES) {
    const n = Number(get(s) ?? NaN);
    if (!Number.isInteger(n) || n < 0 || n > 100) return null;
    score[s] = n;
  }
  return topTypes(score).length ? score : null;
}

export function careerImage(id: string) {
  // El archivo se subió con el nombre incompleto.
  return `/careers/${id === "database-administrator" ? "database-administrato" : id}.png`;
}

/** Resultado que falta guardar en la cuenta (se hizo sin sesión o acaba de terminar). */
export const PENDING_QUIZ = "quiz-pending";
