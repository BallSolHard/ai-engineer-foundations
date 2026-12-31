// Talks to the cluster that's running in your other terminal.
const [what, value] = process.argv.slice(2);
const paths: Record<string, string> = { status: "/status", stop: `/stop?copy=${value}`, release: `/release?to=${value}` };
if (what !== "status" && !value) {
  console.log(what === "stop" ? "Which copy? Try: npm run stop-copy 1" : "Which release? Try: npm run release 1");
} else {
  try {
    console.log((await (await fetch(`http://127.0.0.1:3999${paths[what]}`)).text()).trim());
  } catch {
    console.log("The cluster isn't running. Start it in another terminal: npm run cluster, or npm run incident");
  }
}
