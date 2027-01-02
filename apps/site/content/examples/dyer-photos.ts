/* Portraits from Unsplash, free to use under the Unsplash License, cropped to the face. */
function unsplash(id: string): string {
  return `https://images.unsplash.com/photo-${id}?w=192&h=192&q=80&auto=format&fit=facearea&facepad=3`;
}

/** Portraits of the dyers in the Avatar, AvatarGroup, and Indicator examples. */
export const dyerPhotos = {
  adeola: unsplash("1531123897727-8f129e1688ce"),
  musa: unsplash("1506277886164-e25aa3f4ef7f"),
  amaka: unsplash("1523824921871-d6f1a15151f1"),
  dumisani: unsplash("1522529599102-193c0d76b5b6"),
  gbemi: unsplash("1507152832244-10d45c7eda57"),
};
