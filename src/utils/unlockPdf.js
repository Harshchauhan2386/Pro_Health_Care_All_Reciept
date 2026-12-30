import { PDFDocument } from 'pdf-lib'
import createQpdf from '@neslinesli93/qpdf-wasm'
import qpdfWasmUrl from '@neslinesli93/qpdf-wasm/dist/qpdf.wasm?url'

export async function unlockPdf(bytes) {
  try {
    await PDFDocument.load(bytes)
    return bytes // normal file, nothing to do
  } catch (err) {
    if (!/encrypted/i.test(err?.message || '')) throw err
  }

  const qpdf = await createQpdf({ locateFile: () => qpdfWasmUrl, noInitialRun: true })
  qpdf.FS.writeFile('/in.pdf', bytes)

  try {
    qpdf.callMain(['--decrypt', '/in.pdf', '/out.pdf'])
    return qpdf.FS.readFile('/out.pdf')
  } catch {
    throw new Error('This PDF needs a password.')
  }
}