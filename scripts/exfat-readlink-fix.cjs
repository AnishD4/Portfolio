/**
 * Workaround for running Next.js from an exFAT/FAT32 drive on Windows.
 * There, fs.readlink() on a regular file fails with EISDIR instead of EINVAL,
 * and Next/webpack treat that as fatal. We translate EISDIR -> EINVAL ("not a symlink").
 * Harmless elsewhere. Loaded via `node -r`; re-exported through NODE_OPTIONS so
 * Next's worker processes get it too.
 */
const fs = require('fs')
const path = require('path')

const self = path.resolve(__filename)
const flag = `--require "${self.split(path.sep).join('/')}"`
if (!(process.env.NODE_OPTIONS || '').includes('exfat-readlink-fix')) {
  process.env.NODE_OPTIONS = `${process.env.NODE_OPTIONS || ''} ${flag}`.trim()
}

const fix = (err) => {
  if (err && err.code === 'EISDIR' && err.syscall === 'readlink') {
    err.code = 'EINVAL'
    err.errno = -4071
  }
  return err
}

const readlinkSync = fs.readlinkSync
fs.readlinkSync = function (...args) {
  try {
    return readlinkSync.apply(this, args)
  } catch (e) {
    throw fix(e)
  }
}

const readlink = fs.readlink
fs.readlink = function (...args) {
  const cb = args[args.length - 1]
  if (typeof cb === 'function') args[args.length - 1] = (err, res) => cb(fix(err), res)
  return readlink.apply(this, args)
}

const pReadlink = fs.promises.readlink
fs.promises.readlink = function (...args) {
  return pReadlink.apply(this, args).catch((e) => {
    throw fix(e)
  })
}
