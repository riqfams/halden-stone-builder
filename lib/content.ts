export type Project = {
  num: string;
  name: string;
  place: string;
  city: string;
  year: string;
  tag?: string;
  image: string;
  alt: string;
};

export const PROJECTS: Project[] = [
  {
    num: "01",
    name: "Fenwick Lofts",
    place: "Rotterdam, NL",
    city: "Rotterdam",
    year: "2021",
    image: "/images/fenwick-lofts.jpg",
    alt: "Fenwick Lofts, a converted brick warehouse with tall steel-framed windows",
  },
  {
    num: "02",
    name: "Calder Pavilion",
    place: "Oslo, Norway",
    city: "Oslo",
    year: "2023",
    tag: "Civic",
    image: "/images/calder-pavilion.jpg",
    alt: "Calder Pavilion, a timber-and-glass civic pavilion beside the water",
  },
  {
    num: "03",
    name: "Ashgrove Residence",
    place: "Melbourne, AU",
    city: "Melbourne",
    year: "2022",
    image: "/images/ashgrove-residence.jpg",
    alt: "Ashgrove Residence, a board-formed concrete house in dappled shade",
  },
  {
    num: "04",
    name: "Quarry Hall",
    place: "Edinburgh, UK",
    city: "Edinburgh",
    year: "2024",
    image: "/images/quarry-hall.jpg",
    alt: "Quarry Hall, a stone-clad hall lit by low northern sun",
  },
];

export const STATEMENTS = [
  {
    word: "We plan.",
    step: "01 Plan",
    line: "Every project starts on paper. Budget, permits and structure are settled before we break ground.",
  },
  {
    word: "We build.",
    step: "02 Build",
    line: "Our own crews in concrete, steel and timber. One team from the first footing to the last roof tile.",
  },
  {
    word: "We deliver.",
    step: "03 Deliver",
    line: "We hand over on the date we agreed. Then we stay on call for the building we made.",
  },
] as const;

export const STAGE_NAMES = ["Ground", "Foundation", "Structure", "Glazing", "Complete"] as const;
