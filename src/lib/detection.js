export const FOOD_CLASSES = new Set(['banana', 'apple', 'sandwich', 'orange', 'hot dog', 'pizza', 'donut', 'cake', 'broccoli', 'carrot']);
export const TV_CLASSES = new Set(['tv', 'remote']);

// Turns raw COCO-SSD predictions into the distraction signals the app acts on.
export function classifyPredictions(predictions) {
  const persons = predictions.filter(p => p.class === 'person' && p.score > 0.5);
  const hasPhone = predictions.some(p => (p.class === 'cell phone' || p.class === 'mobile phone') && p.score > 0.4);
  const hasFood = predictions.some(p => FOOD_CLASSES.has(p.class) && p.score > 0.5);
  const hasTV = predictions.some(p => TV_CLASSES.has(p.class) && p.score > 0.5);

  return { hasPhone, hasFood, hasTV, personCount: persons.length };
}
