// Event categories — edit freely; the model, editor and filters read from here.
export const EVENT_CATEGORIES = [
  { value: "flagship", label: "Flagship", hi: "प्रमुख" },
  { value: "poetry", label: "Poetry", hi: "काव्य" },
  { value: "debate", label: "Debate", hi: "वाद-विवाद" },
  { value: "oratory", label: "Oratory", hi: "वक्तृत्व" },
  { value: "writing", label: "Writing", hi: "लेखन" },
  { value: "fun", label: "Fun & Culture", hi: "मनोरंजन" },
];

export const EVENT_CATEGORY_VALUES = EVENT_CATEGORIES.map((c) => c.value);
export const categoryInfo = (v) => EVENT_CATEGORIES.find((c) => c.value === v);
