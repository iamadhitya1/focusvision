import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import crypto from 'crypto'
import handler from './verify-payment.js'

function mockRes() {
  const res = {}
  res.status = vi.fn(() => res)
  res.json = vi.fn(() => res)
  res.end = vi.fn(() => res)
  return res
}

describe('verify-payment handler (FocusVision)', () => {
  const SECRET = 'test_secret_key'
  beforeEach(() => { process.env.RAZORPAY_KEY_SECRET = SECRET })
  afterEach(() => { delete process.env.RAZORPAY_KEY_SECRET })

  it('rejects non-POST methods', () => {
    const res = mockRes()
    handler({ method: 'GET', body: {} }, res)
    expect(res.status).toHaveBeenCalledWith(405)
  })

  it('rejects missing fields', () => {
    const res = mockRes()
    handler({ method: 'POST', body: {} }, res)
    expect(res.status).toHaveBeenCalledWith(400)
  })

  it('verifies a correctly signed payment', () => {
    const paymentId = 'pay_1', subId = 'sub_1'
    const signature = crypto.createHmac('sha256', SECRET).update(`${paymentId}|${subId}`).digest('hex')
    const res = mockRes()
    handler({
      method: 'POST',
      body: { razorpay_payment_id: paymentId, razorpay_subscription_id: subId, razorpay_signature: signature },
    }, res)
    expect(res.json).toHaveBeenCalledWith({ verified: true, subscriptionId: subId })
  })

  it('rejects a tampered signature', () => {
    const res = mockRes()
    handler({
      method: 'POST',
      body: { razorpay_payment_id: 'pay_1', razorpay_subscription_id: 'sub_1', razorpay_signature: 'bad' },
    }, res)
    expect(res.json).toHaveBeenCalledWith({ verified: false })
  })
})
