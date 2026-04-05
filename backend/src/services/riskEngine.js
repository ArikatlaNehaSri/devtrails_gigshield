const CITY_RISK = {
  Delhi: 18, Mumbai: 15, Chennai: 22, Bangalore: 10,
  Ahmedabad: 14, Kolkata: 19, Hyderabad: 12,
};
const PLATFORM_RISK = {
  Zomato: 5, Swiggy: 5, Zepto: 8, Amazon: 3,
  Dunzo: 7, Blinkit: 8, BigBasket: 6,
};
const ZONE_RISK = {
  'High-risk Zone': 15, 'Medium Zone': 8, 'Low-risk Zone': 3,
};
const HOURS_RISK = {
  '4-6 hrs': 2, '6-8 hrs': 5, '8-10 hrs': 8, '10+ hrs': 12,
};

const WEEKLY_PLANS = {
  basic: { weeklyPremium: 49, maxWeeklyPayout: 1500, triggers: ['rain','flood','aqi','heat'] },
  plus:  { weeklyPremium: 89, maxWeeklyPayout: 3000, triggers: ['rain','flood','aqi','heat','strike','curfew','zone'] },
  pro:   { weeklyPremium: 149, maxWeeklyPayout: 5000, triggers: ['rain','flood','aqi','heat','strike','curfew','zone','cyclone','hail'] },
};

exports.calculateRiskScore = ({ city, platform, zone, hoursPerDay, weeklyEarning }) => {
  const base   = 30;
  const cityR  = CITY_RISK[city]         || 12;
  const platR  = PLATFORM_RISK[platform] || 5;
  const zoneR  = ZONE_RISK[zone]         || 8;
  const hoursR = HOURS_RISK[hoursPerDay] || 5;
  const earnR  = weeklyEarning > 5000 ? 6 : weeklyEarning > 3000 ? 3 : 1;
  return Math.min(98, base + cityR + platR + zoneR + hoursR + earnR);
};

exports.recommendPlan = (riskScore) => {
  if (riskScore >= 68) return 'pro';
  if (riskScore >= 48) return 'plus';
  return 'basic';
};

exports.calculatePayout = ({ weeklyEarning, hoursLost, plan }) => {
  const planData = WEEKLY_PLANS[plan];
  if (!planData) return 0;
  const dailyRate  = weeklyEarning / 6;
  const hourlyRate = dailyRate / 10;
  const estimated  = Math.round(hourlyRate * hoursLost);
  return Math.min(estimated, planData.maxWeeklyPayout);
};

exports.WEEKLY_PLANS = WEEKLY_PLANS;

exports.isPlanEligible = (plan, disruptionType) => {
  return WEEKLY_PLANS[plan]?.triggers.includes(disruptionType) || false;
};
