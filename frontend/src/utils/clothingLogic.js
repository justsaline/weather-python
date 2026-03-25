/** Returns clothing suggestions as an array of { emoji, label } based on weather conditions */
export function getClothingSuggestions(tempC, precipProb = 0, uvIndex = 0, windSpeed = 0) {
  const suggestions = [];

  // Temperature-based base outfit
  if (tempC < 0) {
    suggestions.push({ emoji: '🧣', label: 'Heavy parka' });
    suggestions.push({ emoji: '🧤', label: 'Gloves & scarf' });
    suggestions.push({ emoji: '🎩', label: 'Thermal layers' });
  } else if (tempC <= 10) {
    suggestions.push({ emoji: '🧥', label: 'Heavy coat' });
    suggestions.push({ emoji: '🧤', label: 'Gloves' });
    suggestions.push({ emoji: '👕', label: 'Warm layers' });
  } else if (tempC <= 18) {
    suggestions.push({ emoji: '🧥', label: 'Jacket & jeans' });
    suggestions.push({ emoji: '👟', label: 'Closed-toe shoes' });
  } else if (tempC <= 25) {
    suggestions.push({ emoji: '🧢', label: 'Light hoodie' });
    suggestions.push({ emoji: '👖', label: 'Comfortable outfit' });
  } else {
    suggestions.push({ emoji: '👕', label: 'T-shirt & shorts' });
    suggestions.push({ emoji: '👟', label: 'Breathable shoes' });
  }

  // Rain modifier
  if (precipProb > 40) {
    suggestions.push({ emoji: '☂️', label: 'Umbrella' });
    suggestions.push({ emoji: '🧥', label: 'Waterproof jacket' });
  }

  // UV modifier
  if (uvIndex > 6) {
    suggestions.push({ emoji: '🕶️', label: 'Sunglasses' });
    suggestions.push({ emoji: '🧴', label: 'Sunscreen SPF 50' });
  }

  // Wind modifier
  if (windSpeed > 40) {
    suggestions.push({ emoji: '🌬️', label: 'Windbreaker' });
  }

  return suggestions;
}
