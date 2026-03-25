/**
 * Returns a CSS linear-gradient string based on temperature, WMO code, and time of day.
 */
export function getHeroGradient(temperatureCelsius, wmoCode, isNight) {
  // Snow codes — always override regardless of temperature
  const snowCodes = [71, 73, 75, 77, 85, 86];
  if (snowCodes.includes(wmoCode)) {
    return 'linear-gradient(135deg, #e8f4f8 0%, #b8d4e8 50%, #8ab4d0 100%)';
  }

  // Clear night
  if ((wmoCode === 0 || wmoCode === 1) && isNight) {
    return 'linear-gradient(135deg, #0a0a1a 0%, #0d1b2a 50%, #1a1a2e 100%)';
  }

  // Temperature base gradient
  let base;
  if (temperatureCelsius < 0) {
    base = 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)';
  } else if (temperatureCelsius <= 10) {
    base = 'linear-gradient(135deg, #a1c4fd 0%, #c2e9fb 100%)';
  } else if (temperatureCelsius <= 18) {
    base = 'linear-gradient(135deg, #84fab0 0%, #8fd3f4 100%)';
  } else if (temperatureCelsius <= 25) {
    base = 'linear-gradient(135deg, #fccb90 0%, #d57eeb 100%)';
  } else if (temperatureCelsius <= 32) {
    base = 'linear-gradient(135deg, #f6d365 0%, #fda085 100%)';
  } else {
    base = 'linear-gradient(135deg, #ff0844 0%, #ffb199 100%)';
  }

  // Condition overlays
  const rainCodes = [51, 53, 55, 61, 63, 65, 80, 81, 82];
  const stormCodes = [95, 96, 99];
  const fogCodes = [45, 48];

  if (stormCodes.includes(wmoCode)) {
    return `${base}, linear-gradient(135deg, rgba(10,10,30,0.5) 0%, rgba(10,10,30,0.5) 100%)`;
  }
  if (rainCodes.includes(wmoCode)) {
    return `${base}, linear-gradient(135deg, rgba(20,40,80,0.35) 0%, rgba(20,40,80,0.35) 100%)`;
  }
  if (fogCodes.includes(wmoCode)) {
    return `${base}, linear-gradient(135deg, rgba(150,150,150,0.3) 0%, rgba(150,150,150,0.3) 100%)`;
  }

  // Sunny warm tint
  if ((wmoCode === 0 || wmoCode === 1) && !isNight && temperatureCelsius > 25) {
    return `${base}, linear-gradient(135deg, rgba(255,140,0,0.15) 0%, rgba(255,140,0,0.15) 100%)`;
  }

  return base;
}
