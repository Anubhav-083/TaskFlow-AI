export function aiFailureMessage(error?: string) {
  switch (error) {
    case "rate_limited": return "The AI service is busy. Please try again in a minute.";
    case "timeout": return "The AI service took too long to respond. Please try again.";
    case "daily-limit": return "You have used your 20 AI requests today. Try again after midnight UTC.";
    default: return "AI is unavailable right now. Try again or enter the details manually.";
  }
}
