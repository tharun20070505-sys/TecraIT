import "server-only";

function question(
  prompt: string,
  choices: string[],
  answer: number,
  hint: string,
) {
  return { prompt, choices, solution: choices[answer], hint };
}
function code(prompt: string, solution: string, hint: string) {
  return { prompt, choices: [] as string[], solution, hint };
}
type Task = ReturnType<typeof question>;
function lesson(
  title: string,
  text: string,
  sample: string,
  practice: string,
  check: Task,
) {
  return { title, text, sample, practice, tasks: [check], pass: 1 };
}
function exam(tasks: Task[]) {
  return {
    title: "Final knowledge test",
    text: "Apply the ideas from all six lessons. You need four correct answers out of five. You can review lessons and retry.",
    sample: "",
    practice: "",
    tasks,
    pass: 4,
  };
}
function lab(title: string, text: string, sample: string, tasks: Task[]) {
  return {
    title: "Practical test · " + title,
    text,
    sample,
    practice:
      "Enter the missing code for A, B and C. All three must pass. Your answers are checked as text and are never executed.",
    tasks,
    pass: 3,
  };
}
export const courses = [
  {
    title: "Python with Machine Learning",
    tag: "Python · scikit-learn",
    summary: "Train and evaluate a classifier using real flower measurements.",
    guide: "https://scikit-learn.org/stable/getting_started.html",
    steps: [
      lesson(
        "Python fundamentals",
        "Install Python 3 and save this example as scores.py. Run python scores.py in a terminal. A list keeps values in order. A function takes inputs and returns a reusable result. Here sum adds the scores and len counts them.",
        "def mean(scores):\n    return sum(scores) / len(scores)\n\nprint(mean([6, 8, 10]))  # 8.0",
        "Try a single score. Then add an if guard to handle an empty list before dividing.",
        question(
          "What does mean([2, 6]) return?",
          ["8", "4.0", "2"],
          1,
          "Divide the sum by the number of scores.",
        ),
      ),
      lesson(
        "Loops and data cleaning",
        "An absent measurement can be represented by None. Filtering by truthiness would also remove valid zeroes. A comprehension builds a new list without changing the original.",
        "raw = [0, None, 6, 9]\nclean = [x for x in raw if x is not None]\nprint(clean)  # [0, 6, 9]",
        "Replace the comprehension with a for loop and append. Compare both lists.",
        question(
          "Which condition keeps zero and removes None?",
          ["if x", "if x > 0", "if x is not None"],
          2,
          "Test explicitly for the missing marker.",
        ),
      ),
      lesson(
        "Features and labels",
        "Run python -m pip install scikit-learn. Start a new file and keep adding the next examples to it. Each row of X represents a flower and each column a measurement. The matching value in y is the species label. Classification predicts a category.",
        "from sklearn.datasets import load_iris\nX, y = load_iris(return_X_y=True)\nprint(X.shape)  # (150, 4)",
        "Print X[0] and y[0]. Identify the four measurements using load_iris().feature_names.",
        question(
          "How many input features describe one flower?",
          ["4", "150", "1"],
          0,
          "The second dimension counts columns.",
        ),
      ),
      lesson(
        "Separate training and test data",
        "Reserve unseen examples before fitting anything. A fixed random seed makes the split repeatable. Stratification keeps class proportions similar. Never fit preprocessing on the test rows.",
        "from sklearn.model_selection import train_test_split\nXtr, Xte, ytr, yte = train_test_split(\n    X, y, test_size=0.2, stratify=y, random_state=42\n)",
        "Check len(Xtr) and len(Xte). Confirm both partitions together contain 150 examples.",
        question(
          "How many examples are held out?",
          ["120", "20", "30"],
          2,
          "Multiply 150 by 0.2.",
        ),
      ),
      lesson(
        "Train a nearest-neighbour classifier",
        "Nearest neighbours vote on the class of a new example. Large numeric scales can dominate distances. A pipeline learns scaling from training data and applies the same transformation at prediction time.",
        "from sklearn.pipeline import make_pipeline\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.neighbors import KNeighborsClassifier\nmodel = make_pipeline(StandardScaler(), KNeighborsClassifier(3))\nmodel.fit(Xtr, ytr)\npred = model.predict(Xte)",
        "Print the first five predictions. Explain what three neighbours means for a vote.",
        question(
          "Which method learns from training examples?",
          ["predict", "fit", "score"],
          1,
          "Fit learns the pipeline before prediction.",
        ),
      ),
      lesson(
        "Evaluate predictions",
        "Accuracy is the fraction of correct predictions. A confusion matrix separates the true classes by row and the predicted classes by column. For rare classes, inspect recall as well. Use validation data to choose settings and reserve the test set for final evaluation.",
        "from sklearn.metrics import accuracy_score, confusion_matrix\nprint(accuracy_score(yte, pred))\nprint(confusion_matrix(yte, pred))",
        "Report your test size and accuracy. Identify the pair of species confused most often, if any.",
        question(
          "Where are correct predictions in a confusion matrix?",
          ["Main diagonal", "Last row", "First column"],
          0,
          "Correct predictions have matching class indices.",
        ),
      ),
      exam([
        question(
          "What does [x * 2 for x in [1, 3]] produce?",
          ["[1, 3, 1, 3]", "[2, 6]", "8"],
          1,
          "The expression runs once per element.",
        ),
        question(
          "Which task is classification?",
          ["Predict distance", "Predict temperature", "Predict flower species"],
          2,
          "Look for a discrete category.",
        ),
        question(
          "What prevents scaling leakage?",
          [
            "Fit the scaler on training rows",
            "Scale the full dataset first",
            "Train on test rows",
          ],
          0,
          "Keep holdout information separate.",
        ),
        question(
          "Which data should guide the choice of k?",
          ["Final test set", "Validation data", "Unlabelled predictions"],
          1,
          "Keep a separate set for model selection.",
        ),
        question(
          "What is accuracy for 18 correct predictions out of 20?",
          ["18%", "80%", "90%"],
          2,
          "Divide correct by total.",
        ),
      ]),
      lab(
        "Evaluate a classifier",
        "Complete the evaluation pipeline. Assume the model, split arrays and accuracy_score are already defined.",
        "model.A(Xtr, ytr)\nlabels = model.B(Xte)\nprint(accuracy_score(C, labels))",
        [
          code(
            "A · Training method",
            "fit",
            "Learn from the labelled training set.",
          ),
          code(
            "B · Method that returns class labels",
            "predict",
            "Use the fitted classifier.",
          ),
          code(
            "C · Variable containing true test labels",
            "yte",
            "Compare predictions to held-out labels.",
          ),
        ],
      ),
    ],
  },
  {
    title: "JavaScript",
    tag: "ES modules · Browser APIs",
    summary: "Build a searchable project list and handle asynchronous data.",
    guide:
      "https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting",
    steps: [
      lesson(
        "Values and variables",
        "Open the browser developer console on a blank page. Use const when a binding stays fixed and let for a value that changes. Text input arrives as a string. Convert it before arithmetic.",
        'const input = "12";\nlet total = Number(input) + 3;\nconsole.log(total); // 15',
        "Remove Number and compare the result. Check Number.isNaN for invalid input.",
        question(
          'What is "5" + 1?',
          ["6", "The string 51", "An error"],
          1,
          "The plus operator can concatenate strings.",
        ),
      ),
      lesson(
        "Functions and decisions",
        "An arrow function can return an expression directly. Comparisons produce booleans. Use strict equality to avoid automatic type conversion.",
        "const passed = score => score >= 60;\nconsole.log(passed(60)); // true",
        "Write a function that accepts only scores from 0 to 100. Test both boundaries.",
        question(
          "Which operator compares without type conversion?",
          ["===", "=", "=="],
          0,
          "Use strict equality.",
        ),
      ),
      lesson(
        "Arrays and objects",
        "Objects group named fields. filter keeps items that satisfy a condition. map transforms each retained item. Neither requires changing the source array.",
        'const projects = [{name:"Bot", live:true}, {name:"Map", live:false}];\nconst names = projects.filter(p => p.live).map(p => p.name);\nconsole.log(names);',
        "Add a third project and print only the live names in uppercase.",
        question(
          "What is in names before adding the third project?",
          ["Both objects", "The string Bot", "An array containing Bot"],
          2,
          "map returns an array.",
        ),
      ),
      lesson(
        "The document and events",
        "Save an HTML file with an input and a paragraph. Place a script after them. The input event fires on edits. textContent displays text without interpreting it as markup.",
        '<input id="search"><p id="out"></p>\n<script>\nconst box = document.querySelector("#search");\nconst out = document.querySelector("#out");\nbox.addEventListener("input", () => { out.textContent = box.value; });\n</script>',
        "Use trim() to ignore surrounding whitespace. Show a prompt when the input is empty.",
        question(
          "Which property displays user input as plain text?",
          ["innerHTML", "textContent", "style"],
          1,
          "Avoid parsing the input as HTML.",
        ),
      ),
      lesson(
        "Promises and requests",
        "An async function returns a promise. await pauses that function until the promise settles. HTTP errors like 404 still return a response, so check ok before reading JSON.",
        'async function load(url) {\n  const response = await fetch(url);\n  if (!response.ok) throw new Error("Load failed");\n  return response.json();\n}',
        "Serve a local projects.json file through a development server. Call load and use catch to show a friendly error.",
        question(
          "What should you check for HTTP success?",
          ["response.ok", "response.name", "response.length"],
          0,
          "Check the status before parsing the body.",
        ),
      ),
      lesson(
        "Build a search feature",
        "Keep the full dataset separate from the filtered view. Normalize the query and the project name in the same way. Render a new result on every input event.",
        'const matches = (list, term) => list.filter(p =>\n  p.name.toLowerCase().includes(term.trim().toLowerCase())\n);\nconsole.log(matches(projects, " BOT "));',
        "Connect matches to the input handler. Display matching names using join and show a message for zero results.",
        question(
          "Which method checks for a substring?",
          ["push", "map", "includes"],
          2,
          "Search within a string.",
        ),
      ),
      exam([
        question(
          "Which binding permits reassignment?",
          ["const", "let", "import"],
          1,
          "Use a mutable binding.",
        ),
        question(
          "Which method transforms every array element?",
          ["map", "find", "some"],
          0,
          "The output array has one result per input.",
        ),
        question(
          "Which event tracks typed edits?",
          ["load", "submit", "input"],
          2,
          "Listen for changes as the user types.",
        ),
        question(
          "What does an async function return?",
          ["A DOM node", "A promise", "Always a number"],
          1,
          "Even a plain return value is wrapped.",
        ),
        question(
          "How should a rejected request be handled?",
          ["catch", "filter", "join"],
          0,
          "Handle the rejection explicitly.",
        ),
      ]),
      lab(
        "Render live projects",
        "Complete the pipeline using array methods and a safe DOM property.",
        'const live = projects.A(p => p.live);\nconst names = live.B(p => p.name);\nout.C = names.join(", ");',
        [
          code("A · Keep matching objects", "filter", "Use a predicate."),
          code("B · Transform objects to names", "map", "Project each field."),
          code(
            "C · Plain text property",
            "textContent",
            "Display text without HTML parsing.",
          ),
        ],
      ),
    ],
  },
  {
    title: "Java",
    tag: "Java 17 · Collections",
    summary: "Model student records and build a command-line score tracker.",
    guide: "https://dev.java/learn/",
    steps: [
      lesson(
        "Compile your first class",
        "Install JDK 17 or newer. Save this as Main.java. Run javac Main.java followed by java Main. Execution begins in main. int stores whole numbers and double supports fractional values.",
        "public class Main {\n  public static void main(String[] args) {\n    int points = 7;\n    System.out.println(points / 2.0);\n  }\n}",
        "Replace 2.0 with 2 and compare the result of integer division.",
        question(
          "What does 7 / 2 return in Java?",
          ["3", "3.5", "4"],
          0,
          "Integer division truncates toward zero.",
        ),
      ),
      lesson(
        "Methods and control flow",
        "Place static helper methods inside Main but outside main. The return type describes the result. Logical AND requires both conditions to be true.",
        "static boolean valid(int score) {\n  return score >= 0 && score <= 100;\n}",
        "Call valid from main with -1, 0, 100 and 101. Print each result.",
        question(
          "Which input fails validation?",
          ["0", "100", "101"],
          2,
          "Check the upper limit.",
        ),
      ),
      lesson(
        "Arrays and iteration",
        "An array has a fixed length. An enhanced for loop visits each element without a manual index. Use a double cast before division to retain fractions.",
        "int[] scores = {70, 81};\nint sum = 0;\nfor (int score : scores) sum += score;\nSystem.out.println((double) sum / scores.length);",
        "Put this in main. Add a length check before computing the mean of an empty array.",
        question(
          "What mean is printed?",
          ["75", "75.5", "151"],
          1,
          "Convert the sum before division.",
        ),
      ),
      lesson(
        "Classes and encapsulation",
        "A class combines state and behaviour. Private fields limit direct access. A constructor sets up each object. Save this class in Student.java.",
        "class Student {\n  private final int score;\n  Student(int score) { this.score = score; }\n  boolean passed() { return score >= 60; }\n}",
        "Create new Student(60) inside main and call passed(). Add constructor validation for invalid scores.",
        question(
          "What prevents direct access from an unrelated class?",
          ["private", "new", "boolean"],
          0,
          "Choose the access modifier.",
        ),
      ),
      lesson(
        "Generic collections",
        "Import java.util.ArrayList above the class declaration. A list grows as records arrive. The generic type tells the compiler which objects can be stored. Integer wraps an int for use in collections.",
        "ArrayList<Integer> scores = new ArrayList<>();\nscores.add(74);\nscores.add(90);\nSystem.out.println(scores.get(1));",
        "Use a loop to count the scores that are at least 60. Compare the count with scores.size().",
        question(
          "What does get(1) return here?",
          ["74", "1", "90"],
          2,
          "Indexes start at zero.",
        ),
      ),
      lesson(
        "Input and exceptions",
        "Command-line arguments are strings. Check that an argument exists before reading it. Catch NumberFormatException when parsing fails and handle out-of-range integers with valid().",
        'if (args.length == 0) return;\ntry {\n  int score = Integer.parseInt(args[0]);\n  System.out.println(valid(score));\n} catch (NumberFormatException e) {\n  System.out.println("Enter an integer");\n}',
        "Run java Main 88 and java Main abc. Extend the tracker to loop over all arguments and keep only valid scores.",
        question(
          "What happens for the argument abc?",
          ["It becomes zero", "The catch block runs", "It becomes null"],
          1,
          "Parsing non-numeric text throws an exception.",
        ),
      ),
      exam([
        question(
          "Which tool compiles Main.java?",
          ["java", "javac", "jar"],
          1,
          "Use the JDK compiler.",
        ),
        question(
          "Which type represents true or false?",
          ["boolean", "int", "char"],
          0,
          "Use the logical primitive.",
        ),
        question(
          "Which expression preserves a fractional mean for integer inputs?",
          ["sum / n", "(double)(sum / n)", "(double) sum / n"],
          2,
          "Cast before dividing.",
        ),
        question(
          "Which keyword constructs a Student object?",
          ["class", "new", "static"],
          1,
          "Invoke the constructor.",
        ),
        question(
          "Which method returns an ArrayList element count?",
          ["size()", "length()", "count()"],
          0,
          "Arrays and lists expose length differently.",
        ),
      ]),
      lab(
        "Store a score",
        "Assume args contains one valid integer string and ArrayList is imported.",
        "ArrayList<Integer> scores = new ArrayList<>();\nint value = Integer.A(args[0]);\nscores.B(value);\nSystem.out.println(scores.C());",
        [
          code(
            "A · Parse a decimal integer to int",
            "parseInt",
            "Use the primitive conversion method.",
          ),
          code(
            "B · Append one element",
            "add",
            "Use the list insertion method.",
          ),
          code(
            "C · Return the list count",
            "size",
            "Use the number of stored entries.",
          ),
        ],
      ),
    ],
  },
];
