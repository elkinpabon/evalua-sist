// Original vector emblems, designed on the same 48-unit grid.
export const emblems = {
  buho: {
    name: "Búho",
    paper: "#f5dcce",
    ink: "#713652",
    path: "M7 9l9 5q8-5 16 0l9-5-2 19q-2 11-15 15Q11 39 9 28Zm5 13a5 5 0 1 0 10 0 5 5 0 1 0-10 0Zm14 0a5 5 0 1 0 10 0 5 5 0 1 0-10 0Zm-6 8 4 6 4-6Z",
  },
  zorro: {
    name: "Zorro",
    paper: "#f6d6ba",
    ink: "#984927",
    path: "M5 7l15 9h8l15-9-3 20-16 15L8 27Zm6 18 11 9-4-11Zm26 0-7-2-4 11Z",
  },
  orbita: {
    name: "Órbita",
    paper: "#e2dff4",
    ink: "#554581",
    path: "M24 10a14 14 0 1 0 14 14A14 14 0 0 0 24 10Zm-1 7 7 7-7 7-7-7Zm16-13a4 4 0 1 0 .1 0ZM5 39l7-3 2 3-7 3Z",
  },
  faro: {
    name: "Faro",
    paper: "#f4dfcc",
    ink: "#8a423b",
    path: "m24 4 10 9H14Zm-7 12h14v7H17Zm2 10h10l4 14H15ZM9 41h30v3H9Zm-5-24 9 1v4l-9 1Zm31 1 9-1v6l-9-1Z",
  },
  hoja: {
    name: "Brote",
    paper: "#dfebdd",
    ink: "#39675a",
    path: "M22 41V28Q7 29 6 12q18-2 19 13Q26 8 42 7q1 18-16 22v12Zm-8-22 7 6-4-8Zm22-5-7 7 3-8Z",
  },
  pez: {
    name: "Pez",
    paper: "#d9e8ed",
    ink: "#356179",
    path: "M5 24q11-17 26-9l5 5 8-6v20l-8-6-5 5Q16 40 5 24Zm11-4a3 3 0 1 0 .1 0Zm7 11 7-5-4-2Z",
  },
} as const;
export type Emblem = keyof typeof emblems;
export function isEmblem(value: unknown): value is Emblem {
  return typeof value === "string" && Object.hasOwn(emblems, value);
}
