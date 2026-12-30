// Mock is the default; set USE_MOCK_NEBIUS=false to use real Nebius.
const provider = process.env.USE_MOCK_NEBIUS === "false"
  ? require("./realNebius")
  : require("./mockNebius");

module.exports = { analyzeIssue: provider.analyzeIssue };
