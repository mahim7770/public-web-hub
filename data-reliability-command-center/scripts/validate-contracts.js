const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const contracts = JSON.parse(fs.readFileSync(path.join(root, "data", "data-contracts.json"), "utf8")).contracts;
const metrics = JSON.parse(fs.readFileSync(path.join(root, "data", "reliability-metrics.json"), "utf8"));

const byDataset = new Map(metrics.datasets.map((dataset) => [dataset.name, dataset]));
const failures = [];
const strict = process.argv.includes("--strict");

for (const contract of contracts) {
  const dataset = byDataset.get(contract.dataset);

  if (!dataset) {
    failures.push(`${contract.dataset}: missing reliability result`);
    continue;
  }

  if (dataset.reliabilityScore < contract.minimumReliabilityScore) {
    failures.push(
      `${contract.dataset}: score ${dataset.reliabilityScore}% below contract ${contract.minimumReliabilityScore}%`
    );
  }

  if (dataset.health === "critical") {
    failures.push(`${contract.dataset}: critical health status`);
  }
}

if (failures.length > 0) {
  console.log("Reliability contract report:");
  for (const failure of failures) {
    console.log(`- ${failure}`);
  }

  if (strict) {
    console.error("\nStrict CI mode failed.");
    process.exit(1);
  }

  console.log("\nReport mode completed with active incidents. Use --strict to fail CI on these findings.");
} else {
  console.log("Reliability contract gate passed.");
}
