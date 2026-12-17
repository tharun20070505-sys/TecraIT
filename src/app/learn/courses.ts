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
function scenario(title: string, sample: string, tasks: Task[]) {
  return {
    title: "Practical test · " + title,
    text: "Use the brief below to complete all three tasks.",
    sample,
    practice:
      "All three answers must be correct. Use the hints to retry if needed.",
    tasks,
    pass: 3,
  };
}
// Course positions are part of the progress key. Append new courses.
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
  {
    title: "Aptitude",
    tag: "Quantitative · Logical",
    summary:
      "Solve placement problems with percentages, work rates, patterns and data interpretation.",
    guide: "https://www.khanacademy.org/math/arithmetic",
    steps: [
      lesson(
        "Percentages and change",
        "A percentage compares a part with a base of 100. For growth, divide the change by the original value. A discount instead subtracts a fraction of the listed price.",
        "A fee falls from ₹800 to ₹680.\nReduction = 120 ÷ 800 × 100 = 15%.",
        "Calculate the percentage increase needed to return from ₹680 to ₹800. Notice how the base changes.",
        question(
          "A batch grows from 40 to 50 students. What is the percentage increase?",
          ["10%", "25%", "20%"],
          1,
          "Divide the increase of 10 by the original 40.",
        ),
      ),
      lesson(
        "Ratios and proportions",
        "Add the terms to find the total number of equal parts. Divide the total by that sum, then multiply each term by the value of one part.",
        "Split 60 seats in a 2 to 3 ratio.\nOne part = 60 ÷ 5 = 12. The groups get 24 and 36 seats.",
        "Split ₹840 in a 3 to 4 ratio. Check that your shares add up to ₹840.",
        question(
          "Divide 72 in the ratio 5 to 3. What is the smaller share?",
          ["27", "45", "24"],
          0,
          "The smaller share gets three of eight parts.",
        ),
      ),
      lesson(
        "Averages and missing values",
        "The arithmetic mean is the total divided by the count. Recover the total first when a value is missing. For unequal groups, add their totals before dividing by their combined size.",
        "Four tests average 75. Three scores total 210.\nMissing score = 4 × 75 − 210 = 90.",
        "Find the combined average for ten students averaging 60 and twenty averaging 75.",
        question(
          "Five numbers average 18. Four sum to 70. Find the fifth.",
          ["18", "22", "20"],
          2,
          "Subtract 70 from five times the mean.",
        ),
      ),
      lesson(
        "Time, speed and work",
        "Divide distance by time to find speed. For workers completing the same task independently at constant rates, add fractions of the job per hour, then invert the combined rate.",
        "A takes 4 hours and B takes 12.\nTogether they finish 1/4 + 1/12 = 1/3 per hour, so they need 3 hours.",
        "Find the average speed over 150 km in 2 hours and 30 minutes. Convert minutes to hours first.",
        question(
          "Two printers each take 8 minutes to print a batch. How long if they split it equally?",
          ["16 minutes", "4 minutes", "8 minutes"],
          1,
          "Twice the rate halves the time.",
        ),
      ),
      lesson(
        "Patterns and deductions",
        "Check differences and ratios before guessing a rule. For statements about groups, only draw conclusions supported by every possible case. All A are B does not mean all B are A.",
        "3, 7, 13, 21 → gaps of 4, 6, 8.\nIf the gaps keep increasing by 2, the next term is 31.",
        "Draw two nested circles for the claim that all coders are learners. Where can a learner who is not a coder sit?",
        question(
          "Every finalist passed the test. Mira is a finalist. What follows?",
          [
            "Mira passed",
            "Mira ranked first",
            "Every person who passed is a finalist",
          ],
          0,
          "Apply the stated condition in its original direction.",
        ),
      ),
      lesson(
        "Read tables accurately",
        "Check units, totals and denominators. The largest count may come from the largest group. Compare rates by dividing successes by attempts in each group.",
        "Team A passed 18 of 30 tests (60%).\nTeam B passed 16 of 20 tests (80%).",
        "Calculate the overall pass rate across both teams using total passes and total attempts.",
        question(
          "Which group has the highest selection rate?",
          ["30 of 60", "40 of 100", "18 of 24"],
          2,
          "Compare each fraction as a percentage.",
        ),
      ),
      exam([
        question(
          "What is 15% of ₹600?",
          ["₹60", "₹90", "₹120"],
          1,
          "Add 10% and 5%.",
        ),
        question(
          "Split 90 in the ratio 4 to 5. Find the larger share.",
          ["40", "45", "50"],
          2,
          "Each part is worth 10.",
        ),
        question(
          "Find the mean of 8, 12 and 16.",
          ["12", "14", "10"],
          0,
          "Divide the sum by three.",
        ),
        question(
          "A bus covers 180 km in 3 hours. Find its average speed.",
          ["90 km/h", "60 km/h", "45 km/h"],
          1,
          "Divide distance by hours.",
        ),
        question(
          "What follows 2, 6, 18, 54 if each term triples?",
          ["108", "72", "162"],
          2,
          "Multiply 54 by three.",
        ),
      ]),
      scenario(
        "Placement report",
        "Aptitude test attendance\nSection A · 80 attended, 60 qualified\nSection B · 120 attended, 72 qualified\nEnter numbers only, without percent signs.",
        [
          code(
            "How many students qualified in total?",
            "132",
            "Add both qualifying counts.",
          ),
          code(
            "What percentage qualified in Section A?",
            "75",
            "Divide 60 by 80 and multiply by 100.",
          ),
          code(
            "What percentage qualified across both sections?",
            "66",
            "Divide total qualifiers by total attendance.",
          ),
        ],
      ),
    ],
  },
  {
    title: "Communication Skills",
    tag: "Workplace · Interviews",
    summary:
      "Practise clear emails, listening, presentations and placement interviews.",
    guide:
      "https://owl.purdue.edu/owl/subject_specific_writing/professional_technical_writing/index.html",
    steps: [
      lesson(
        "Start with your audience",
        "Decide what your listener needs to do. Put that action first, then give enough context to act. Replace technical terms with the effect they have on the reader.",
        "Technical update — The API timed out.\nStudent update — Registration is temporarily unavailable. Please retry at 3 pm.",
        "Explain a slow website to a developer and then to a student in one sentence each.",
        question(
          "Which notice helps a visitor find a relocated workshop?",
          [
            "Venue updated",
            "Please take note",
            "The workshop has moved to Lab 2, first floor.",
          ],
          2,
          "Give the destination.",
        ),
      ),
      lesson(
        "Listen and confirm",
        "Listen for the task, owner and deadline. Restate the request in your own words and ask about any missing detail. Pause for confirmation before acting.",
        "I’ll prepare the slides by Thursday. Do you want the budget figures included?",
        "Ask a partner to give you a task. Repeat it back and ask them to correct anything you missed.",
        question(
          "Your mentor says ‘send it soon’. What clarifies the deadline?",
          [
            "Which day and time do you need it?",
            "I know what you mean.",
            "Why the hurry?",
          ],
          0,
          "Ask for the missing detail.",
        ),
      ),
      lesson(
        "Write a useful email",
        "Use a searchable subject, a short greeting and a specific request. Include a due date and any link or attachment the reader needs. Check permissions before sending.",
        "Subject — Review request for demo slides by Friday\nHi Priya, could you review slides 3–5 by noon on Friday? The draft is attached. Thank you, Arun.",
        "Draft an email asking your project mentor for a 15-minute meeting. Offer two times.",
        question(
          "Choose the most useful subject.",
          ["Urgent", "Approval needed for lab booking by 6 May", "Hello"],
          1,
          "Name the action and date.",
        ),
      ),
      lesson(
        "Present a recommendation",
        "State the decision you want, support it with one relevant fact and close with a next step. Pause after numbers so listeners can process them.",
        "Let’s add a second help desk. Yesterday 40 students waited over 20 minutes. Can we trial it on Monday?",
        "Deliver a 30-second proposal. Ask a listener what decision they understood.",
        question(
          "Which statement provides measurable evidence?",
          [
            "It felt slow.",
            "Everyone knows.",
            "Median wait time rose from 5 to 12 minutes.",
          ],
          2,
          "Look for a specific comparison.",
        ),
      ),
      lesson(
        "Give constructive feedback",
        "Describe a particular event and its impact. Ask for the other perspective before suggesting a specific change. Discuss conduct without labelling a person.",
        "The demo started before the test finished, so we missed an error. Could we add a test checkpoint?",
        "Rewrite ‘You never communicate’ using an observation and one request.",
        question(
          "Which response keeps the discussion constructive?",
          [
            "You always forget.",
            "The link was missing. Could you add it to the agenda?",
            "This is hopeless.",
          ],
          1,
          "Describe the problem and a fix.",
        ),
      ),
      lesson(
        "Answer behavioural questions",
        "Use the STAR structure. Give the situation and task briefly, describe your own action and finish with the result. Use numbers only when you can explain how you measured them.",
        "Our demo failed on mobile. I had to fix the layout. I tested three screen widths and adjusted the grid. All three passed the retest.",
        "Record a one-minute answer about a real challenge. Check that you explain your own contribution.",
        question(
          "Which STAR element explains what changed?",
          ["Result", "Situation", "Task"],
          0,
          "Finish with the outcome.",
        ),
      ),
      exam([
        question(
          "What should guide your choice of vocabulary?",
          ["Audience knowledge", "Message length alone", "Font size"],
          0,
          "Consider who is reading.",
        ),
        question(
          "How can you confirm a spoken instruction?",
          [
            "Interrupt",
            "Paraphrase and ask for confirmation",
            "Change the subject",
          ],
          1,
          "Check understanding.",
        ),
        question(
          "What makes an email request actionable?",
          ["A long greeting", "All capitals", "A task and deadline"],
          2,
          "Tell the reader what and when.",
        ),
        question(
          "Which phrase identifies a personal action?",
          [
            "I wrote the test script.",
            "The team was busy.",
            "We had a deadline.",
          ],
          0,
          "Look for an individual contribution.",
        ),
        question(
          "How should a proposal end?",
          ["An unrelated story", "A clear next step", "A second introduction"],
          1,
          "Ask for a decision or action.",
        ),
      ]),
      scenario(
        "Coordinate a project demo",
        "You lead a group demo on Friday at 2 pm in Lab 3. Sam must check the projector by noon on Thursday. A teammate missed the meeting.",
        [
          question(
            "Choose the most informative subject.",
            ["Update", "Friday demo in Lab 3 at 2 pm", "Important news"],
            1,
            "Include the event, place and time.",
          ),
          question(
            "Delegate the equipment check.",
            [
              "Someone should check it.",
              "Sam, check everything soon.",
              "Sam, could you test the projector by noon Thursday?",
            ],
            2,
            "State owner, task and deadline.",
          ),
          question(
            "Confirm the missed handover.",
            [
              "Could you confirm the demo time and flag any conflicts?",
              "You should have attended.",
              "No need to reply.",
            ],
            0,
            "Invite a response without blame.",
          ),
        ],
      ),
    ],
  },
  {
    title: "American English Communication",
    tag: "US English · Speaking",
    summary:
      "Practise American English listening, pronunciation, everyday conversation and professional calls.",
    guide: "https://learningenglish.voanews.com/",
    steps: [
      lesson(
        "Introductions and small talk",
        "In many US workplaces, a short greeting and a simple question open a conversation. Adjust the tone to the setting. Give your name, role and one relevant detail.",
        "Hi, I’m Maya. I’m the new software intern. What are you working on this week?",
        "Introduce yourself in twenty seconds. Follow up with a question about the other person’s work.",
        question(
          "A new colleague says ‘How’s it going?’ Choose a friendly reply.",
          [
            "Pretty well, thanks. How about you?",
            "At the office.",
            "It goes by bus.",
          ],
          0,
          "This is usually a greeting.",
        ),
      ),
      lesson(
        "Listen for stressed syllables",
        "Many American English speakers stress the first syllable of the noun REcord and the second syllable of the verb reCORD. A stressed syllable often sounds longer and clearer. Accents vary across regions.",
        "Please record the meeting and keep a record of the decisions.",
        "Say the sentence slowly, then naturally. Tap once on the strongest syllable in each use of record.",
        question(
          "In ‘record the call’, which syllable usually carries the main stress in record?",
          ["First", "Second", "Neither"],
          1,
          "Here record is a verb.",
        ),
      ),
      lesson(
        "Connected speech and contractions",
        "In casual speech, words can blend together. Listen for contractions such as I’ll and we’ve. In many US accents, the t in water can sound like a quick soft d. Focus on understanding and clarity rather than copying an accent.",
        "I’ll bring some water. We’ve got a long meeting today.",
        "Repeat the example with the contractions expanded, then compare the rhythm.",
        question(
          "What does ‘we’ve finished’ mean?",
          ["We will finish", "We are finishing", "We have finished"],
          2,
          "Expand the contracted auxiliary.",
        ),
      ),
      lesson(
        "US vocabulary and dates",
        "A US colleague may say elevator for lift, ZIP code for postal code and résumé for a job application summary. Numeric dates often use month before day. Spell out the month when coordinating across countries.",
        "Let’s meet by the elevator on July eighth at ten in the morning.",
        "Rewrite 09/12/2027 using the US convention and spell out the month.",
        question(
          "How is 04/07/2027 read in US month-day-year order?",
          ["April 7, 2027", "July 4, 2027", "April 7, 2007"],
          0,
          "Read the first number as the month.",
        ),
      ),
      lesson(
        "Polite requests and clarification",
        "Use could or would to soften a request. If audio drops, name what you missed and ask for a repeat. Read back dates, numbers and names to check accuracy.",
        "Could you repeat the last four digits? I heard five, seven, two, nine. Is that right?",
        "Ask a partner to read a number. Confirm it digit by digit and request a correction.",
        question(
          "Which phrase politely asks someone to slow down?",
          [
            "You talk too fast.",
            "Could you say that a little more slowly?",
            "What?",
          ],
          1,
          "Make a specific, courteous request.",
        ),
      ),
      lesson(
        "Meetings across time zones",
        "US time zones differ, and many observe daylight saving. Include the date and time zone, and send a calendar invitation. In a meeting, ‘circle back’ usually means return to an issue later.",
        "Let’s circle back on Tuesday at ten a.m. Eastern time. I’ll send a calendar invite.",
        "Practise closing a call with a decision, a named owner and a follow-up time.",
        question(
          "What does ‘circle back’ mean here?",
          ["Cancel the meeting", "Change seats", "Return to the topic later"],
          2,
          "Think of a follow-up.",
        ),
      ),
      exam([
        question(
          "Which US term means lift in a building?",
          ["Elevator", "Sidewalk", "Lobby"],
          0,
          "Think of moving between floors.",
        ),
        question(
          "What does ‘I’ll call’ mean?",
          ["I called", "I will call", "I am calling now"],
          1,
          "Expand the contraction.",
        ),
        question(
          "Which date is unambiguous internationally?",
          ["03/04/27", "04/03/27", "March 4, 2027"],
          2,
          "Spell out the month.",
        ),
        question(
          "Which word is a noun in ‘Keep a record’?",
          ["record", "keep", "a"],
          0,
          "Identify the thing being kept.",
        ),
        question(
          "Which meeting detail helps remote colleagues convert the time?",
          ["Job title", "Time zone", "Office floor"],
          1,
          "A clock time alone can mean different moments.",
        ),
      ]),
      scenario(
        "Handle a client call",
        "Hi, this is Alex from Boston. Could we move our review to May sixth at two p.m. Eastern time? Please send the updated résumé before the call.",
        [
          question(
            "What time should go in the invitation?",
            [
              "May 6 at 2 pm Pacific",
              "June 5 at 2 pm Eastern",
              "May 6 at 2 pm Eastern",
            ],
            2,
            "Match the month, day and zone.",
          ),
          question(
            "Choose a suitable response.",
            [
              "May 6 at 2 pm Eastern works. I’ll update the invite.",
              "Maybe next month.",
              "What review?",
            ],
            0,
            "Confirm the proposed change.",
          ),
          question(
            "Which action is still due?",
            [
              "Send a résumé after the call",
              "Send the updated résumé before the call",
              "Cancel the review",
            ],
            1,
            "Check the last sentence.",
          ),
        ],
      ),
    ],
  },
];
