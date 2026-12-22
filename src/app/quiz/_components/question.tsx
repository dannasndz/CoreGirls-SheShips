"use client";

import { useEffect, useRef } from "react";
import { SpeakButton } from "@/components/speak-button";
import type { Question as QuestionType, StemType } from "@/types/quiz";
import OptionCard from "./optionCard";

export default function Question({ data, moveFocus, selectedAnswer, onAnswer }: {
  data: QuestionType; moveFocus: boolean; selectedAnswer?: StemType; onAnswer: (type: StemType) => void;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  // Al cambiar de pregunta, el lector de pantalla la anuncia.
  useEffect(() => { if (moveFocus) title.current?.focus(); }, [moveFocus]);

  return (
    <div className="rise-in">
      <div className="flex items-start gap-3">
        <h1 id="pregunta" ref={title} tabIndex={-1} className="text-2xl font-bold leading-tight text-cream outline-none sm:text-3xl lg:text-4xl">{data.question}</h1>
        <SpeakButton text={data.question} size="md" className="mt-0.5 bg-cream/10 text-cream hover:bg-cream/20" />
      </div>
      <div role="radiogroup" aria-labelledby="pregunta" className="mt-5 grid gap-4 sm:mt-6 sm:grid-cols-2 sm:gap-6">
        {data.options.map((option, i) => (
          <OptionCard key={option.type} option={option} name={`q${data.id}`} imageSrc={`/quiz/Q${data.id}A${"ABCD"[i]}.png`}
            selected={selectedAnswer === option.type} onSelect={onAnswer} />
        ))}
      </div>
    </div>
  );
}
