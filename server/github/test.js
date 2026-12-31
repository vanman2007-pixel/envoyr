import { mapCode } from "./index.js";

const issue = {
  title: "Login authentication error",
  description: "Login fails when checking user credentials",
  repoUrl: "https://github.com/expressjs/express"
};

try {
  const result = await mapCode(issue);
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error("Test failed:", error.message);
}