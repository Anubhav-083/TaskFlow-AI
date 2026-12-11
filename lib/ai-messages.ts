export function aiFailureMessage(error?: string) {
  switch (error) {
    case "rate_limited": return "The AI service is busy. Please try again in a minute.";
    case "invalid-plan": return "The AI couldn't create a plan that fits your goal and dates. Please try again.";
    case "invalid-deadline": return "Enter a current or future deadline, using a date (YYYY-MM-DD) or a duration such as 6 weeks, and try again.";
    case "timeout": return "The AI service took too long to respond. Please try again.";
    case "daily-limit": return "You have used your 20 AI requests today. Try again after midnight UTC.";
    default: return "AI is unavailable right now. Try again or enter the details manually.";
  }
}
