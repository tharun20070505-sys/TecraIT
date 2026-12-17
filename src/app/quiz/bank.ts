import { modes, type Question } from "./questions";
type Item = Question & { answer: string; why: string };
function q(
  prompt: string,
  choices: string[],
  index: number,
  why: string,
  code?: string,
): Item {
  return { prompt, choices, answer: choices[index], why, code };
}
function fill(prompt: string, code: string, answer: string, why: string): Item {
  return { prompt, code, answer, why, choices: [] };
}
const python = [
  q(
    "What does this slice return?",
    ["[2, 4]", "[4, 6]", "[4, 6, 8]"],
    1,
    "The start is inclusive and the stop is exclusive.",
    "[2, 4, 6, 8][1:3]",
  ),
  q(
    "What does this print?",
    ["2", "3", "4"],
    0,
    "Sets keep only distinct values.",
    "print(len({1, 1, 2}))",
  ),
  q(
    "Which type cannot be modified in place?",
    ["List", "Dictionary", "Tuple"],
    2,
    "Tuple elements cannot be reassigned.",
  ),
  q(
    "What value is printed?",
    ["4", "6", "10"],
    1,
    "The loop adds 0, 1, 2 and 3.",
    "n = 0\nfor i in range(4):\n    n += i\nprint(n)",
  ),
  q(
    "Which method adds one item to the end of a list?",
    ["append", "extend", "push"],
    0,
    "append adds the item itself, while extend iterates over it.",
  ),
];
const js = [
  q(
    "What is the result?",
    ["true", "false", "undefined"],
    1,
    "Strict equality checks types as well as values.",
    '3 === "3"',
  ),
  q(
    "What does map return?",
    ["6", "[1, 2, 3]", "[2, 4, 6]"],
    2,
    "map returns a new array with one transformed element per input.",
    "[1, 2, 3].map(x => x * 2)",
  ),
  q(
    "Which declaration creates a reassignable block-scoped variable?",
    ["let", "var", "const"],
    0,
    "let is block scoped and allows reassignment.",
  ),
  q(
    "What is logged first?",
    ["A", "B", "Neither"],
    1,
    "The timer callback runs after the current script finishes.",
    'setTimeout(() => console.log("A"), 0);\nconsole.log("B");',
  ),
  q(
    "Which method converts a JSON string to a JavaScript value?",
    ["JSON.stringify", "JSON.read", "JSON.parse"],
    2,
    "JSON.parse reads JSON text and returns its value.",
  ),
];
const assessment = [
  q(
    "Which structure processes requests in arrival order?",
    ["Stack", "Queue", "Heap"],
    1,
    "A queue is first in, first out.",
  ),
  q(
    "Which SQL clause filters groups after aggregation?",
    ["HAVING", "WHERE", "ORDER BY"],
    0,
    "HAVING evaluates groups. WHERE filters individual rows.",
  ),
  q(
    "What is the worst-case search time for binary search in a sorted array?",
    ["O(1)", "O(n)", "O(log n)"],
    2,
    "Each comparison halves the remaining search space.",
  ),
  q(
    "Which protocol resolves domain names to IP addresses?",
    ["SSH", "DNS", "SMTP"],
    1,
    "DNS provides address records for domain names.",
  ),
  q(
    "Which HTTP status indicates that a resource was created?",
    ["201", "204", "301"],
    0,
    "201 Created confirms a new resource.",
  ),
  q(
    "Which condition describes a deadlock?",
    [
      "A cache miss",
      "A completed task",
      "Tasks waiting indefinitely on each other",
    ],
    2,
    "Each task needs a resource held by another waiting task.",
  ),
  q(
    "What does a database primary key identify?",
    ["A unique row", "A server", "An entire schema"],
    0,
    "Primary keys uniquely identify records and cannot be null.",
  ),
  q(
    "Which metric measures the fraction of actual positives correctly identified?",
    ["Precision", "Recall", "Accuracy"],
    1,
    "Recall divides true positives by all actual positives.",
  ),
];
export function dayIST() {
  return Math.floor((Date.now() + 19800000) / 86400000);
}
export function tests(day: number) {
  const n = (day % 13) + 3;
  const daily = [
    fill(
      "Fill the missing operator to square any integer x.",
      "def square(x):\n    return x ___ 2",
      "**",
      "Python uses ** for exponentiation.",
    ),
    fill(
      "Use a negative index to return the last item.",
      "def last(items):\n    return items[___]",
      "-1",
      "Negative indices count backwards from the end.",
    ),
    fill(
      "Complete the built-in function that counts items.",
      "def count(items):\n    return ___(items)",
      "len",
      "len returns the number of items.",
    ),
    fill(
      "Insert the operator that gives the remainder.",
      "def remainder(x, y):\n    return x ___ y",
      "%",
      "The modulo operator returns the remainder.",
    ),
    fill(
      "Use a slice step to reverse a string.",
      "def reverse(s):\n    return s[::___]",
      "-1",
      "A step of -1 reads from right to left.",
    ),
    fill(
      "Return the largest value using one built-in function.",
      "def highest(values):\n    return ___(values)",
      "max",
      "max selects the largest element.",
    ),
    fill(
      "Fill in the floor division operator.",
      "def full_pairs(n):\n    return n ___ 2",
      "//",
      "Floor division rounds the quotient down.",
    ),
  ];
  const puzzles = [
    fill(
      "Enter the integer stop value so the loop ends at " + n + ".",
      "for i in range(1, ___):\n    print(i)",
      String(n + 1),
      "range excludes the stop value.",
    ),
    fill(
      "Fill the missing positive step to print the first five multiples of " +
        n +
        ".",
      "for i in range(" + n + ", " + 6 * n + ", ___):\n    print(i)",
      String(n),
      "The step is the difference between consecutive multiples.",
    ),
    fill(
      "Fill the integer slice index to keep the first " + n + " items.",
      "def prefix(items):\n    return items[:___]",
      String(n),
      "The stop index is excluded.",
    ),
    fill(
      "Complete the integer multiplier to convert groups of " +
        n +
        " into individual items.",
      "def units(groups):\n    return groups * ___",
      String(n),
      "Multiply the group count by the size of one group.",
    ),
  ];
  const sets = [
    [daily[day % 7], puzzles[day % puzzles.length]],
    python,
    js,
    assessment,
  ];
  return sets.map((items, i) => ({ title: modes[i], items }));
}
