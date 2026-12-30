const { analyzeIssue } = require(".");

const bugs = [
  { title: "Login API fails", description: "Cannot sign in, MongoDB connection error" },
  { title: "Button misaligned", description: "Submit button overlaps on small screen" },
  { title: "App crashes on upload", description: "Steps: when I upload a large file it crashes" },
];

(async () => {
  for (const bug of bugs) console.log(bug.title, await analyzeIssue(bug));
})();
