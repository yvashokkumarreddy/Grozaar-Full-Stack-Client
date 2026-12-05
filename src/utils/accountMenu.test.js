import assert from 'node:assert/strict'
import test from 'node:test'
import { getAccountMenuItems } from './accountMenu.js'

test('admin account menu exposes catalog management, orders, address, and import routes', () => {
  const items = getAccountMenuItems(true)

  assert.deepEqual(
    items.map(({ label, to }) => [label, to]),
    [
      ['Category', '/dashboard/category'],
      ['Sub Category', '/dashboard/subcategory'],
      ['Upload Product', '/dashboard/upload-product'],
      ['Product', '/dashboard/product'],
      ['Orders', '/dashboard/orders'],
      ['Save Address', '/dashboard/address'],
      ['Data Import', '/dashboard/dataImport'],
    ]
  )
})

test('customer account menu exposes only personal orders and address routes', () => {
  const items = getAccountMenuItems(false)

  assert.deepEqual(
    items.map(({ label, to }) => [label, to]),
    [
      ['My Orders', '/dashboard/myorders'],
      ['Save Address', '/dashboard/address'],
    ]
  )
})
