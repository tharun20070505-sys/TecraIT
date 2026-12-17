export type Reference = { publisher: string; title: string; url: string };
export const references: Record<string, Reference> = {
  "Python fundamentals": {
    publisher: "Python Software Foundation",
    title: "Defining functions",
    url: "https://docs.python.org/3/tutorial/controlflow.html",
  },
  "Loops and data cleaning": {
    publisher: "Python Software Foundation",
    title: "List comprehensions",
    url: "https://docs.python.org/3/tutorial/datastructures.html",
  },
  "Features and labels": {
    publisher: "scikit-learn",
    title: "Iris dataset",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.datasets.load_iris.html",
  },
  "Separate training and test data": {
    publisher: "scikit-learn",
    title: "Training and test splits",
    url: "https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.train_test_split.html",
  },
  "Train a nearest-neighbour classifier": {
    publisher: "scikit-learn",
    title: "Nearest neighbours",
    url: "https://scikit-learn.org/stable/modules/neighbors.html",
  },
  "Evaluate predictions": {
    publisher: "scikit-learn",
    title: "Model evaluation",
    url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
  },
  "Values and variables": {
    publisher: "MDN Web Docs",
    title: "Grammar and types",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Grammar_and_types",
  },
  "Functions and decisions": {
    publisher: "MDN Web Docs",
    title: "Functions",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Functions",
  },
  "Arrays and objects": {
    publisher: "MDN Web Docs",
    title: "Array methods",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array",
  },
  "The document and events": {
    publisher: "MDN Web Docs",
    title: "Event listeners",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener",
  },
  "Promises and requests": {
    publisher: "MDN Web Docs",
    title: "Using Fetch",
    url: "https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch",
  },
  "Build a search feature": {
    publisher: "MDN Web Docs",
    title: "String search with includes",
    url: "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/String/includes",
  },
  "Compile your first class": {
    publisher: "Oracle · Dev.java",
    title: "Getting started",
    url: "https://dev.java/learn/first-steps/first-java-code/getting-started/",
  },
  "Methods and control flow": {
    publisher: "Oracle · Dev.java",
    title: "Language basics",
    url: "https://dev.java/learn/language/constructs/basics/",
  },
  "Arrays and iteration": {
    publisher: "Oracle Java Tutorials",
    title: "Arrays",
    url: "https://docs.oracle.com/javase/tutorial/java/nutsandbolts/arrays.html",
  },
  "Classes and encapsulation": {
    publisher: "Oracle · Dev.java",
    title: "Classes and objects",
    url: "https://dev.java/learn/language/oop/classes-objects/",
  },
  "Generic collections": {
    publisher: "Oracle · Dev.java",
    title: "Collections framework",
    url: "https://dev.java/learn/api/collections-and-streams/collections-framework/",
  },
  "Input and exceptions": {
    publisher: "Oracle · Dev.java",
    title: "Exceptions",
    url: "https://dev.java/learn/language/annotations-exceptions/exceptions/",
  },
  "Percentages and change": {
    publisher: "The Open University",
    title: "Ratio, proportion and percentages",
    url: "https://www.open.edu/openlearn/science-maths-technology/mathematics-statistics/ratio-proportion-and-percentages/content-section-0",
  },
  "Ratios and proportions": {
    publisher: "ETS",
    title: "Math Review §1.6 · Ratio (PDF)",
    url: "https://www.ets.org/pdfs/gre/gre-math-review.pdf#page=20",
  },
  "Averages and missing values": {
    publisher: "NIST",
    title: "Measures of location",
    url: "https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm",
  },
  "Time, speed and work": {
    publisher: "ETS",
    title: "Math Review §2.7 · Applications (PDF)",
    url: "https://www.ets.org/pdfs/gre/gre-math-review.pdf#page=54",
  },
  "Patterns and deductions": {
    publisher: "ETS",
    title: "Quantitative reasoning",
    url: "https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html",
  },
  "Read tables accurately": {
    publisher: "ETS",
    title: "Math Review §4.1 · Presenting data (PDF)",
    url: "https://www.ets.org/pdfs/gre/gre-math-review.pdf#page=125",
  },
  "Start with your audience": {
    publisher: "Digital.gov",
    title: "Plain language guides",
    url: "https://digital.gov/guides/plain-language/",
  },
  "Listen and confirm": {
    publisher: "Center for Creative Leadership",
    title: "Active listening",
    url: "https://www.ccl.org/articles/leading-effectively-articles/coaching-others-use-active-listening-skills/",
  },
  "Write a useful email": {
    publisher: "Purdue OWL",
    title: "Email etiquette",
    url: "https://owl.purdue.edu/owl/general_writing/academic_writing/email_etiquette.html",
  },
  "Present a recommendation": {
    publisher: "CDC",
    title: "Clear Communication Index",
    url: "https://www.cdc.gov/ccindex/",
  },
  "Give constructive feedback": {
    publisher: "Center for Creative Leadership",
    title: "Situation, behaviour and impact",
    url: "https://www.ccl.org/articles/leading-effectively-articles/closing-the-gap-between-intent-vs-impact-sbii/",
  },
  "Answer behavioural questions": {
    publisher: "National Careers Service",
    title: "The STAR method",
    url: "https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method",
  },
  "Introductions and small talk": {
    publisher: "VOA Learning English",
    title: "Let’s Learn English",
    url: "https://learningenglish.voanews.com/p/5644.html",
  },
  "Listen for stressed syllables": {
    publisher: "Merriam-Webster",
    title: "Listen to record as a noun and verb",
    url: "https://www.merriam-webster.com/dictionary/record",
  },
  "Connected speech and contractions": {
    publisher: "VOA Learning English",
    title: "How to Pronounce",
    url: "https://learningenglish.voanews.com/z/6042",
  },
  "US vocabulary and dates": {
    publisher: "Merriam-Webster",
    title: "US vocabulary · elevator",
    url: "https://www.merriam-webster.com/dictionary/elevator",
  },
  "Polite requests and clarification": {
    publisher: "VOA Learning English",
    title: "Everyday Grammar",
    url: "https://learningenglish.voanews.com/z/4456",
  },
  "Meetings across time zones": {
    publisher: "NIST",
    title: "US daylight saving rules",
    url: "https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst",
  },
};
