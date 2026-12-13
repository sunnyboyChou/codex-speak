#!/usr/bin/env node
'use strict'
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const {version} = require('../package.json')
const home = process.env.CODEX_HOME || path.join(require('node:os').homedir(), '.codex')
const file = path.join(home, 'AGENTS.md')
const hash = s => crypto.createHash('sha256').update(s).digest('hex')
const stat = f => fs.lstatSync(f, {throwIfNoEntry:false})
function read(f) {
  const st = stat(f)
  if (!st) return ''
  if (!st.isFile() || st.nlink !== 1) throw Error('仅支持普通文件 '+f)
  const bytes = fs.readFileSync(f)
  const str = bytes.toString()
  if (!Buffer.from(str).equals(bytes) || str.includes('\0')) throw Error('请先将文件转为 UTF-8')
  return str
}
function main() {
  const args = process.argv.slice(2)
  const dry = args.includes('--dry-run')
  if (dry) args.splice(args.indexOf('--dry-run'),1)
  const [cmd,flag,requested] = args
  if (!cmd || cmd==='--help') return console.log('codex-speak install [--profile standard|backend] | update | status | uninstall [--dry-run]')
  if (!['install','update','status','uninstall'].includes(cmd) ||
      (args.length>1 && !(cmd==='install' && args.length===3 && flag==='--profile' && ['standard','backend'].includes(requested)))) throw Error('参数错误，请查看 --help')
  const override = read(path.join(home,'AGENTS.override.md')).trim()
  if (override) console.warn('全局 AGENTS.override.md 会优先加载。')
  const before = stat(file)
  const old = read(file)
  const m = /<!-- codex-speak:start v([\d.]+) (standard|backend) ([0-9]) ([a-f0-9]{64}) -->\r?\n([\s\S]*?)\r?\n<!-- codex-speak:end -->/.exec(old)
  const start = m ? m.index-Number(m[3]) : old.length
  const gap = m ? old.slice(start,m.index) : ''
  if ((old.match(/codex-speak:/g)||[]).length !== (m?2:0) ||
      (m && (start<0 || !/^(\r?\n){0,2}$/.test(gap) || hash([m[1],m[2],gap,m[5]].join('|')) !== m[4]))) throw Error('标记或规则已被编辑，请手动检查 '+file)
  const outside = m ? old.slice(0,start)+old.slice(m.index+m[0].length) : old
  const manual = outside.includes('## 中文回答偏好 · V')
  console.log(file, m ? 'v'+m[1]+' '+m[2] : manual?'已有手动规则':'未安装')
  if (cmd==='status' || (cmd==='uninstall'&&!m)) return
  let next = outside
  if (cmd!=='uninstall') {
    if (manual || override) throw Error('已有手动规则或全局覆盖文件，请先检查冲突。')
    if (!m && cmd==='update') throw Error('请先 install')
    if (m && version.localeCompare(m[1],'en',{numeric:true})<0) throw Error('已安装更高版本')
    const profile = requested || m?.[2] || 'standard'
    const nl = old.includes('\r\n')?'\r\n':'\n'
    const body = read(path.join(__dirname,'../profiles',profile+'.md')).trim().replace(/\r?\n/g,nl)
    if (!body.startsWith('## 中文回答偏好')) throw Error('缺少规则文件')
    const sep = m ? gap : old.trim() ? nl+nl : ''
    const digest = hash([version,profile,sep,body].join('|'))
    const block = '<!-- codex-speak:start v'+version+' '+profile+' '+sep.length+' '+digest+' -->'+nl+body+nl+'<!-- codex-speak:end -->'
    next = outside.slice(0,start)+sep+block+outside.slice(start)
    console.log('目标 v'+version+' '+profile)
  }
  if (old===next) return console.log('已是目标状态')
  if (dry) return console.log('预览完成，未写入。预计文件大小 '+Buffer.byteLength(next)+' 字节')
  fs.mkdirSync(home,{recursive:true,mode:0o700})
  const temp = file+'.'+crypto.randomUUID()
  try {
    fs.writeFileSync(temp,next,{flag:'wx',mode:before ? before.mode & 0o777 : 0o600})
    if (!!before!==!!stat(file) || old!==read(file)) throw Error('文件已变化，请重试')
    if (before) {
      const backup = temp+'.bak'
      fs.writeFileSync(backup,old,{flag:'wx',mode:0o600})
      console.log('备份 '+backup)
    }
    fs.renameSync(temp,file)
  } finally { fs.rmSync(temp,{force:true}) }
  console.log('完成，请新开 Codex 对话。')
}
try { main() } catch(e) {console.error(e.message); process.exitCode=1}
