const test = require('node:test')
const fs = require('node:fs')
const assert = require('node:assert/strict')
const path = require('node:path')
function setup(t,src) {
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'speak-'))
  t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
  const f = path.join(dir,'AGENTS.md')
  if(src!==undefined) fs.writeFileSync(f,src)
  const run = (s,expected=0) => {
    const r = require('node:child_process').spawnSync(process.execPath,[require.resolve('../bin/speak.cjs'),...s.split(' ')],{env:{...process.env,CODEX_HOME:dir},encoding:'utf8'})
    assert.equal(r.status,expected,r.stderr)
    return r.stdout
  }
  return {dir,run,f,get:()=>fs.readFileSync(f,'utf8')}
}
for(const src of [undefined,'','中文','\uFEFF# Other\r\nhello\r\n']) test('round trip '+JSON.stringify(src), t=>{
  const {dir,f,get,run} = setup(t,src)
  run('install --dry-run')
  assert.equal(fs.existsSync(f),src!==undefined)
  run('install')
  const first = get()
  assert.match(first,/standard/)
  run('install')
  assert.equal(get(),first)
  if(src!==undefined) assert.equal(fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(n=>n.endsWith('.bak'))),'utf8'),src)
  fs.appendFileSync(f,'\n新增')
  run('install --profile backend')
  run('update')
  assert.match(run('status'),/backend/)
  assert.match(get(),/我做后端研发/)
  run('uninstall')
  run('uninstall')
  assert.equal(get(),(src||'')+'\n新增')
})
test('preserve local changes',t=>{
  const {run,get,f}=setup(t,'old')
  run('install')
  for(const content of [get()+get(),get().replace('理解成本','阅读成本'),get().slice(0,-15),'## 中文回答偏好 · V1.1']) {
    fs.writeFileSync(f,content)
    run('install',1)
    assert.equal(get(),content)
  }
})
test('override and bad arguments',t=>{
  const {dir,run,get}=setup(t,'old')
  run('install --profile ../bad',1)
  run('update',1)
  fs.writeFileSync(path.join(dir,'AGENTS.override.md'),'x')
  run('install',1)
  assert.equal(get(),'old')
})
