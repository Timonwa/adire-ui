/* Photos of dyed cloth from Unsplash, free to use under the Unsplash License. Each has its own proportions, so the photo grid's rows show how they fit together. */
function unsplash(id: string): string {
  return `https://images.unsplash.com/photo-${id}?w=1200&q=80&auto=format&fit=crop`;
}

/** Photos of dyed cloth, each with its natural proportions at 1200 pixels wide, for the PhotoGrid and Lightbox examples. */
export const dyePhotos = [
  {
    src: unsplash("1778084356053-40103587d24f"),
    alt: "A wall of dyed cloth squares, each in a different pattern",
    width: 1200,
    height: 801,
  },
  {
    src: unsplash("1558703374-f9a51255e1cc"),
    alt: "Indigo cloth drying on lines in the sun",
    width: 1200,
    height: 1500,
  },
  {
    src: unsplash("1761808070289-595a9df13616"),
    alt: "Dyed cloth piled beside two wooden benches",
    width: 1200,
    height: 800,
  },
  {
    src: unsplash("1761808070515-bfb862a85011"),
    alt: "Dye tubs and sinks in a dye works",
    width: 1200,
    height: 1800,
  },
  {
    src: unsplash("1761808070450-438147124f9b"),
    alt: "A dyer at work between the dye tubs",
    width: 1200,
    height: 800,
  },
  {
    src: unsplash("1761808070278-dd73772be230"),
    alt: "Dyed cloths hanging from a line in the street",
    width: 1200,
    height: 1800,
  },
];
