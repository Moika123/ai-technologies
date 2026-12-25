const {spawnSync}=require("node:child_process");
const tests=["tests/site-links.mjs","tests/site-styles.cjs","tests/arcade-smoke.mjs",
 "tests/api-origin.cjs","tests/live-connection.cjs","tests/reminders-memory.cjs","tests/service-worker.cjs"];
let failed=false;
for(const test of tests){
 console.log("\n"+test);
 const result=spawnSync(process.execPath,[test],{stdio:"inherit"});
 if(result.status!==0)failed=true;
}
if(failed)process.exitCode=1;
