const cds = require('@sap/cds')

module.exports = class SalesService extends cds.ApplicationService {

  async init() {
    const { SalesOrders } = this.entities
    const Attachments = this.entities['SalesOrders.attachments']

    // 1. Generacion de ID numerico
    this.before('CREATE', 'SalesOrders', async (req) => {
      const lastActive = await SELECT.one.from(SalesOrders).columns('ID').orderBy('ID desc')
      const lastDraft  = await SELECT.one.from(SalesOrders.drafts).columns('ID').orderBy('ID desc')
      const maxId = Math.max(lastActive?.ID || 0, lastDraft?.ID || 0)
      req.data.ID = maxId > 0 ? maxId + 1 : 1000
    })

    // 2. Validacion temprana de PDF por nombre de archivo
    const validatePdfByName = (req) => {
      const filename = req.data.filename
      if (filename && !filename.toLowerCase().endsWith('.pdf')) {
        return req.reject(400, `Solo se permiten archivos PDF. Recibido: ${filename}`)
      }
    }
    this.before(['CREATE', 'UPDATE'], 'SalesOrders.attachments', validatePdfByName)

    // 3. Validacion completa al guardar el SalesOrder
    this.before('SAVE', 'SalesOrders', async (req) => {
      const draftId = req.data.ID
      const attachments = await SELECT.from(Attachments.drafts).where({ up__ID: draftId })

      if (!attachments || attachments.length === 0) {
        return req.reject(400, 'Debe adjuntar al menos un archivo PDF antes de guardar.')
      }

      for (const att of attachments) {
        const isValidMime = att.mimeType === 'application/pdf'
        const isValidName = att.filename?.toLowerCase().endsWith('.pdf')
        if (!isValidMime || !isValidName) {
          return req.reject(400, `Archivo invalido: ${att.filename || '(sin nombre)'}. Solo se aceptan PDFs.`)
        }
      }
    })

    // 4. Simulacion de RFC + BAPI + GOS despues de guardar
    this.after('SAVE', 'SalesOrders', async (data, req) => {
      const orderId = data.ID
      const attachments = await SELECT.from(Attachments).where({ up__ID: orderId })
      const externalId  = String(1000000000 + orderId).slice(-10)

      await UPDATE(SalesOrders)
        .set({ status: 'SUBMITTED', externalSoId: externalId })
        .where({ ID: orderId })

      req.info(200, `SO ${externalId} creada con ${attachments.length} attachment(s) [SIMULADO - Trial]`)
    })

    // 5. Action para re-enviar una SO al backend
    this.on('submitToBackend', async (req) => {
      const orderId = req.params[0].ID
      const order   = await SELECT.one.from(SalesOrders).where({ ID: orderId })
      if (!order) return req.reject(404, `Sales Order ${orderId} no encontrada.`)

      const attachments = await SELECT.from(Attachments).where({ up__ID: orderId })
      const externalId  = String(1000000000 + orderId).slice(-10)

      await UPDATE(SalesOrders)
        .set({ status: 'SUBMITTED', externalSoId: externalId })
        .where({ ID: orderId })

      req.info(200, `SO ${externalId} re-enviada con ${attachments.length} attachment(s) [SIMULADO]`)
      return { ...order, status: 'SUBMITTED', externalSoId: externalId }
    })

    return super.init()
  }
}