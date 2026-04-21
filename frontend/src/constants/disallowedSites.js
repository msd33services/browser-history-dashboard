// Disallowed domains in school/lab setting
// matching is done by checking if the site domain INCLUDES any of these keywords
// UNLESS it's in the allowed list below.

export const ALLOWED_EXCEPTIONS = [
  "youtube.com",
  "mail.google.com",
  "accounts.youtube.com"
];

export const DISALLOWED_KEYWORDS = [
  // Social Media
  "facebook", "instagram", "tiktok", "snapchat", "twitter", "x.com",
  "pinterest", "tumblr", "reddit", "discord", "telegram", "whatsapp",
  "linkedin", "wechat", "vk.com", "twitch", "bereal",

  // Video / Entertainment
  "netflix", "hulu", "disneyplus", "primevideo", "hbomax",
  "dailymotion", "vimeo", "crunchyroll", "9gag",

  // Gaming
  "roblox", "minecraft", "steam", "epicgames", "chess.com", "gamebanana",
  "friv", "poki", "miniclip", "coolmathgames", "y8.com", "silvergames",

  // Messaging (mail.google.com handled by exceptions)
  "yahoo.com/mail", "outlook",

  // Other distractions
  "buzzfeed", "boredpanda", "sportsbet", "bet365",
];

export function isFlagged(domain) {
  if (!domain) return false;
  const d = domain.toLowerCase();

  // Check for allowed exceptions first
  if (ALLOWED_EXCEPTIONS.some(allowed => d.includes(allowed))) {
    return false;
  }

  // Check against disallowed keywords
  return DISALLOWED_KEYWORDS.some(kw => d.includes(kw));
}
