export const en = {
  common: {
    appName: "MindFlow AI",
    loading: "Loading...",
    error: "An error occurred",
    logout: "Log Out",
  },
  auth: {
    login: "Log In",
    register: "Register",
    email: "Email Address",
    password: "Password",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    submitLogin: "Sign In",
    submitRegister: "Create Account",
  },
  journal: {
    title: "How was your day?",
    placeholder: "Write down your thoughts, feelings, and events of the day...",
    analyze: "Analyze with AI",
    saving: "Analyzing and saving...",
    moodScore: "Mood Score",
    recommendation: "AI Reflection",
    detectedEmotions: "Detected Emotions",
    keyThemes: "Key Themes",
  },
  dashboard: {
    history: "History",
    stats: "Analytics",
    noEntries: "No entries yet. Write your first thought!",
  },
};

export type Translation = typeof en;
