/**
 * Mock AI tutor responses. UI-only build — no network calls.
 */

const openers = [
  "Great question!",
  "Let's understand this together.",
  "You're doing great — let's break this down.",
  "Awesome curiosity! Here's how I'd think about it.",
  "Nice one! Let's explore this step by step.",
];

const followUps = [
  "\n\n**Quick recap:**\n- Start from the fundamentals.\n- Build intuition with a small example.\n- Practice with a related problem to lock it in.",
  "\n\n**Try this next:** rewrite the idea in your own words — teaching it back is the fastest way to remember.",
  "\n\n**Tip:** if a step feels shaky, tap _Explain Simpler_ and I'll re-teach it in a friendlier way.",
];

export function generateTutorReply(
  userMessage: string,
  callingName: string,
): string {
  const opener = openers[Math.floor(Math.random() * openers.length)];
  const follow = followUps[Math.floor(Math.random() * followUps.length)];

  const topic = userMessage.trim().slice(0, 140) || "your question";

  return [
    `${opener} ${callingName ? `${callingName}, ` : ""}here's a friendly walkthrough on **${topic}**.`,
    "",
    "### The core idea",
    "Every strong answer starts with a clear mental model. Think of the concept as a small machine: **inputs → transformation → outputs**. Once we can name each part, the rest follows.",
    "",
    "### Step-by-step",
    "1. Identify what's actually being asked.",
    "2. Write down what you already know.",
    "3. Find the smallest useful example.",
    "4. Generalize once the example clicks.",
    "",
    "### A tiny example",
    "```js",
    "// If x doubles every step, after n steps it grows 2^n times",
    "const growth = (n) => 2 ** n;",
    "console.log(growth(5)); // 32",
    "```",
    "",
    "Math friendly too — for example the compound growth formula:",
    "",
    "> **A = P · (1 + r)^t**",
    "",
    "Where *P* is what you start with, *r* is the rate, and *t* is time.",
    follow,
  ].join("\n");
}

export const quickActionPrompts: Record<string, (msg: string) => string> = {
  "Explain Simpler": (m) => `Explain in simpler words: ${m}`,
  "Explain in Detail": (m) => `Give a detailed explanation of: ${m}`,
  "Real-Life Example": (m) => `Give a real-life example of: ${m}`,
  "Generate Quiz": (m) => `Create 5 quiz questions about: ${m}`,
  "Generate Flashcards": (m) => `Make flashcards for: ${m}`,
  Summarize: (m) => `Summarize in 3 bullets: ${m}`,
  "Related Questions": (m) => `Suggest related questions about: ${m}`,
  Translate: (m) => `Translate the previous explanation into another language: ${m}`,
};
