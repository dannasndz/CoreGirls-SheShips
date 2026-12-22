"use client";

import Image from "next/image";
import { SpeakButton } from "@/components/speak-button";
import { starPath } from "@/components/ds";
import type { Option } from "@/types/quiz";
import { cn } from "@/lib/utils";

export default function OptionCard({ option, name, imageSrc, selected, onSelect }: {
  option: Option; name: string; imageSrc: string; selected: boolean; onSelect: (type: Option["type"]) => void;
}) {
  return (
    <div className="relative">
      <label className={cn(
        "flex h-full cursor-pointer overflow-hidden rounded-[20px] bg-cream text-dark-purple outline-4 transition has-focus-visible:outline-light-pink sm:flex-col",
        selected ? "outline-hot-pink" : "outline-transparent hover:outline-girly-purple"
      )}>
        <input type="radio" name={name} checked={selected} onChange={() => onSelect(option.type)} className="sr-only" />
        <span className="relative w-32 shrink-0 bg-lilac sm:h-[min(38vh,340px)] sm:w-full">
          <Image src={imageSrc} alt="" fill sizes="(max-width: 640px) 128px, 560px" className="object-cover" priority />
        </span>
        <span className="flex min-h-32 flex-1 items-center p-4 pr-12 font-semibold leading-snug sm:min-h-24 sm:p-5 sm:pr-16 sm:text-lg">{option.text}</span>
      </label>
      {selected && (
        <svg viewBox="-20 -20 40 40" aria-hidden className="pointer-events-none absolute left-2 top-2 h-10 w-10 sm:left-4 sm:top-4 sm:h-12 sm:w-12">
          <circle r={19} className="fill-hot-pink" /><path d={starPath(0, 0, 13)} className="star-grow fill-cream" />
        </svg>
      )}
      <SpeakButton text={option.text} size="md" className="absolute bottom-3 right-3" />
    </div>
  );
}
