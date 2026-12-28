import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import * as vue from 'vue'

const source = readFileSync(new URL('../src/views/account/Coupons.vue', import.meta.url), 'utf8')
const script = source.match(/<script setup lang="ts">([\s\S]*?)<\/script>/)[1]
const { outputText } = ts.transpileModule(script, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 }
})
const editor = new Function('require', 'exports', 'window', outputText +
  '\nreturn {openCreate, openEdit, submitEdit, editForm, mobileExpiry, editDialogVisible, handleGenerateCode, handleEnable, handleDisable}')
const ok = data => ({ code: 0, data })
const coupon = { id: 7, couponCode: 'CODE7', description: 'Before', usedCount: 5,
  discountType: 'PERCENT', discountValue: 10, commissionRate: 12, maxUse: 1000,
  status: 0, expireAt: '2030-03-18T03:15:00.000Z' }

function setup(overrides = {}) {
  const writes = []
  const modules = {
    vue: { ...vue, onMounted() {}, onBeforeUnmount() {} },
    'element-plus': { ElMessage: { warning() {}, success() {}, error() {} } },
    '@/i18n': { t: (_, english) => english },
    '@/api/promoter-coupons': {
      fetchPromoterCouponPage: async () => ok({ list: [], total: 0 }),
      createPromoterCoupon: async dto => { writes.push(dto); return ok({}) },
      updatePromoterCoupon: async dto => { writes.push(dto); return ok({}) },
      ...overrides
    }
  }
  const state = editor(name => modules[name], {}, { matchMedia: () => ({ matches: true }) })
  return { ...state, writes }
}

test('creating once uses percentage points and serializes device time as UTC', async () => {
  const app = setup()
  app.openCreate()
  app.editForm.value.couponCode = ' NEW7 '
  app.mobileExpiry.value = '2030-04-01T10:45'
  await Promise.all([app.submitEdit(), app.submitEdit()])
  assert.equal(app.writes.length, 1)
  const [dto] = app.writes
  assert.equal(dto.couponCode, 'NEW7')
  assert.equal(dto.commissionRate, 30)
  assert.equal(dto.discountValue, 10)
  assert.equal(dto.expireAt, new Date(2030, 3, 1, 10, 45, 0).toISOString())
})

test('missing code is not submitted', async () => {
  const app = setup()
  app.openCreate()
  app.editForm.value.couponCode = '    '
  await app.submitEdit()
  assert.equal(app.writes.length, 0)
  assert.equal(app.editDialogVisible.value, true)
})

test('mobile and desktop edit the same instant and save only modified fields', async () => {
  const app = setup()
  app.openEdit(coupon)
  assert.equal(new Date(app.mobileExpiry.value).toISOString(), coupon.expireAt)
  app.editForm.value.description = 'Now'
  await app.submitEdit()
  assert.deepEqual(JSON.parse(JSON.stringify(app.writes)), [{ id: 7, description: 'Now' }])
  app.openEdit(coupon)
  app.mobileExpiry.value = ''
  await app.submitEdit()
  assert.deepEqual(JSON.parse(JSON.stringify(app.writes[1])), { id: 7, clearExpireAt: true })
})

test('generation from an old draft never edits the selected record', async () => {
  const pending = Promise.withResolvers()
  const app = setup({generatePromoterCouponCode: () => pending.promise})
  app.openCreate()
  const generating = app.handleGenerateCode()
  app.openEdit(coupon)
  pending.resolve(ok('OLD'))
  await generating
  assert.equal(app.editForm.value.couponCode, 'CODE7')
})

test('an earlier save cannot close the next draft', async () => {
  const pending = Promise.withResolvers()
  const app = setup({createPromoterCoupon: () => pending.promise})
  app.openCreate()
  app.editForm.value.couponCode = 'NEW7'
  const saving = app.submitEdit()
  app.openEdit(coupon)
  pending.resolve(ok({}))
  await saving
  assert.equal(app.editDialogVisible.value, true)
})

test('repeat clicks cannot enqueue multiple status writes for one coupon', async () => {
  let calls = 0
  const app = setup({enablePromoterCoupon: async () => { calls++; return ok({}) }})
  await Promise.all([app.handleEnable(coupon), app.handleEnable(coupon)])
  assert.equal(calls, 1)
})
