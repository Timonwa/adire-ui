import {
  ComponentCard,
  type ComponentCardProps,
} from "@/ui/blocks/ComponentCard";

export interface CardGridProps {
  cards: ComponentCardProps[];
}

/** Cards with their drawings in a responsive grid, whatever list they come from. */
export function CardGrid({ cards }: CardGridProps) {
  return (
    <ul
      role="list"
      className="not-prose mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4"
    >
      {cards.map((card) => (
        <li key={card.href} className="flex">
          <ComponentCard {...card} />
        </li>
      ))}
    </ul>
  );
}
