import test from "node:test";
import assert from "node:assert/strict";
import { Conversation, hasPhoto, sessionMiddleware } from "../routes/conversation.mjs";

const photo = i => ({role:"user", content:[{type:"image", i}]});
test("six photos including current image and six follow-ups", () => {
  const session = new Conversation();
  for (let i=0; i<12; i++) {
    const request = session.withPhoto(photo(i));
    assert.equal(request.filter(hasPhoto).length, Math.min(i+1, 6));
    session.append(photo(i), String(i));
    session.append({role:"user",content:"chat "+i}, "reply");
  }
  assert.equal(session.history.length,24);
  assert.deepEqual(session.history.filter(hasPhoto).map(m=>m.content[0].i),[6,7,8,9,10,11]);
});

test("reset isolates late completions, expiry applies even without another SOLVE", () => {
  const middleware = sessionMiddleware();
  function get(path) {
    const req = {path, method:"GET", get: () => "a".repeat(32)};
    middleware(req,{set(){},send(){}},()=>{});
    return req.sessionState;
  }
  const old = get("/solve");
  old.start("SOLVE");
  get("/reset");
  old.finish("SOLVE", "late");
  old.append(photo(0),"late");
  const fresh = get("/latest");
  assert.notEqual(fresh,old);
  assert.equal(fresh.latest,null);
  assert.equal(old.history.length,0);
  fresh.expires = Date.now()-1;
  assert.notEqual(get("/latest"),fresh);
});

test("active session permits status checks, blocks a second solve and accepts reset", () => {
  const middleware = sessionMiddleware();
  function get(path,method="GET") {
    let status=200;
    const req = {path,method,get:()=>"c".repeat(32)};
    const res = {set(){},send(){},status(code){status=code;return this;}};
    middleware(req,res,()=>{});
    return {status,session:req.sessionState};
  }
  const {session} = get("/solve","POST");
  session.start("SOLVE");
  session.result = {id:"fake-job",status:202,body:"BUSY"};
  assert.equal(get("/result").session.result.status,202);
  assert.equal(get("/solve","POST").status,409);
  assert.match(get("/latest").session.report(),/STILL WORKING/);
  get("/reset");
  assert.equal(get("/result").session.result,null);
});
