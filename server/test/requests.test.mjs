import {test} from "node:test";
import assert from "node:assert/strict";
import express from "express";
import sharp from "sharp";
import {once} from "node:events";

test("paused server handles isolated jobs, follow-ups, diagnostics, and clear", async t => {
  Object.assign(process.env, {AI_PAUSED:"1", USE_OPENAI:"0", USE_OPENAI_FOR_SOLVE:"0",
    DRIVE_BACKUP:"0", IMAGE_ROTATE:"0", STUDY_TOPIC:""});
  const {chatgpt} = await import("../routes/chatgpt.mjs");
  const app = express();
  app.use(express.raw({type:"image/jpeg"}));
  app.use("/gpt",await chatgpt());
  const server = app.listen(0, "127.0.0.1");
  t.after(()=>server.close());
  await once(server, "listening");
  const url = "http://127.0.0.1:"+server.address().port+"/gpt";
  const one="1".repeat(32), two="2".repeat(32);
  const jpeg = await sharp({create:{width:8,height:8,channels:3,background:"white"}}).jpeg().toBuffer();
  function call(key,path,extra={},body) {
    const headers = {...extra};
    if(key) headers["X-TI32-Session"]=key;
    if(body) headers["Content-Type"]="image/jpeg";
    return fetch(url+path,{headers,method:body?"POST":"GET",body});
  }
  const text = async (key,path) => (await call(key,path)).text();
  assert.equal((await call("bad","/latest")).status,400);
  const accepted = await call(one,"/solve?n=1000",{"X-TI32-Async":"1"},jpeg);
  assert.equal(accepted.status,202);
  const job={"X-TI32-Job":await accepted.text()};
  assert.match(job["X-TI32-Job"],/^[0-9a-f]{32}$/);
  assert.equal((await call(two,"/result",job)).status,404);
  let response;
  for (let i=0;i<50;i++) {
    response=await call(one,"/result",job);
    if(response.status!==202) break;
    await new Promise(r=>setTimeout(r,10));
  }
  assert.equal(response.status,200);
  const answer=await response.text();
  assert.match(answer,/KIMI/);
  assert.equal(answer.length%16,0);
  assert.equal(await (await call(one,"/result",job)).text(),answer);
  assert.match(await text(two,"/latest"),/NO ANSWER/);
  assert.match(await text(null,"/latest"),/NO ANSWER/);
  const sync=await call(two,"/solve",{},jpeg);
  assert.equal(sync.status,200);
  assert.doesNotMatch(await sync.text(),/KIMI/);
  assert.match(await text(one,"/chat?question=detail"),/KIMI/);
  assert.match(await text(one,"/explain"),/KIMI/);
  assert.match(await text(one,"/mistake?level=2"),/ERROR KEY/);
  assert.equal((await call(one,"/last")).status,200);
  assert.equal(await text(one,"/reset"),"CONTEXT CLEARED");
  assert.match(await text(one,"/chat?question=LATEST"),/NO ANSWER/);
  assert.match(await text(one,"/explain"),/Solve a problem first/i);
  assert.equal((await call(one,"/result",job)).status,404);
  assert.equal((await call(one,"/last")).status,404);
  assert.equal((await call(two,"/last")).status,200);
  assert.match(await text(two,"/latest"),/LATEST SOLVE/);
  assert.equal((await call(null,"/solve",{},jpeg)).status,200);
  assert.match(await text(null,"/latest"),/LATEST SOLVE/);
});
