import type { ExamQuestion } from "../types/exam";

export const MOCK_QUESTIONS_BY_EXAM: Record<string, ExamQuestion[]> = {
  "exam-cs-204": [
    {
      id: "q1",
      prompt:
        "What is the worst-case time complexity of searching in a balanced Binary Search Tree (AVL)?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
      correctIndex: 1,
      explanation:
        "A balanced BST keeps height proportional to log n, so search takes O(log n).",
    },
    {
      id: "q2",
      prompt:
        "Which traversal of a Binary Search Tree outputs node values in sorted ascending order?",
      options: ["Pre-order", "Post-order", "In-order", "Level-order"],
      correctIndex: 2,
      explanation:
        "In-order traversal visits Left -> Root -> Right, yielding sorted values.",
    },
    {
      id: "q3",
      prompt:
        "Which data structure is used internally to manage recursive function calls?",
      options: ["Queue", "Call Stack", "Hash Table", "Min Heap"],
      correctIndex: 1,
      explanation:
        "Recursive frames are pushed and popped in LIFO order on the Call Stack.",
    },
    {
      id: "q4",
      prompt:
        "What is the time complexity of inserting an element at the beginning of a singly linked list?",
      options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
      correctIndex: 0,
      explanation: "Updating the head pointer takes constant O(1) time.",
    },
  ],
  "exam-ec-201": [
    {
      id: "q1",
      prompt:
        "In the IS-LM model, an increase in government spending shifts which curve and in what direction?",
      options: [
        "IS shifts right",
        "IS shifts left",
        "LM shifts right",
        "LM shifts left",
      ],
      correctIndex: 0,
      explanation:
        "Higher government spending increases aggregate demand, shifting IS to the right.",
    },
    {
      id: "q2",
      prompt:
        "Which policy tool does the Central Bank use directly to contract money supply?",
      options: [
        "Lowering reserve requirements",
        "Selling government securities (Open Market Operations)",
        "Cutting corporate taxes",
        "Increasing transfer payments",
      ],
      correctIndex: 1,
      explanation:
        "Selling bonds pulls reserves out of commercial banks, reducing money supply.",
    },
    {
      id: "q3",
      prompt:
        "If nominal GDP rises by 8% and inflation is 3%, real GDP growth is approximately:",
      options: ["11%", "5%", "2.6%", "3%"],
      correctIndex: 1,
      explanation:
        "Real GDP growth ≈ Nominal GDP growth − Inflation rate (8% − 3% = 5%).",
    },
  ],
  "exam-ac-110": [
    {
      id: "q1",
      prompt:
        "Under which cash flow section are dividends paid to shareholders typically classified under IAS 7?",
      options: [
        "Operating activities only",
        "Investing activities",
        "Financing activities (or Operating)",
        "Not reported on Cash Flow Statement",
      ],
      correctIndex: 2,
      explanation:
        "Dividends paid are a cost of obtaining financial resources, usually Financing.",
    },
    {
      id: "q2",
      prompt:
        "During periods of rising prices, which inventory method yields the highest ending inventory value?",
      options: ["LIFO", "FIFO", "Specific Identification", "Weighted Average"],
      correctIndex: 1,
      explanation:
        "FIFO leaves the newest (most expensive) items in ending inventory.",
    },
  ],
  "exam-cs-305": [
    {
      id: "q1",
      prompt:
        "A table is in Third Normal Form (3NF) if it is in 2NF and has no:",
      options: [
        "Composite primary keys",
        "Foreign keys",
        "Transitive dependencies",
        "Null values",
      ],
      correctIndex: 2,
      explanation:
        "3NF removes transitive dependencies where non-key attributes depend on other non-key attributes.",
    },
    {
      id: "q2",
      prompt:
        "Which SQL JOIN returns all rows from the left table and matching rows from the right table?",
      options: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "SELF JOIN"],
      correctIndex: 1,
      explanation:
        "LEFT JOIN preserves every row from the left table even if there is no match on the right.",
    },
  ],
};

export const FALLBACK_QUESTIONS: ExamQuestion[] = [
  {
    id: "fq-1",
    prompt:
      "Which statement best describes the purpose of consistent weekly practice?",
    options: [
      "Cramming only before finals",
      "Building long-term recall through spaced testing",
      "Ignoring weak topics",
      "Memorizing without understanding",
    ],
    correctIndex: 1,
    explanation:
      "Spaced weekly testing strengthens long-term memory and exposes weak spots early.",
  },
  {
    id: "fq-2",
    prompt:
      "What happens on Daily_grill if you score 75% or above cleanly?",
    options: [
      "Your score is deleted",
      "You unlock a verified Subject Expert badge",
      "Everyone sees your missed questions",
      "Your account locks",
    ],
    correctIndex: 1,
    explanation:
      "Passing the threshold unlocks an Expert badge while keeping low scores private.",
  },
];