const adminItems = [
  { key: 'category', label: 'Category', to: '/dashboard/category', icon: 'category' },
  { key: 'subcategory', label: 'Sub Category', to: '/dashboard/subcategory', icon: 'subcategory' },
  { key: 'uploadProduct', label: 'Upload Product', to: '/dashboard/upload-product', icon: 'upload' },
  { key: 'product', label: 'Product', to: '/dashboard/product', icon: 'product' },
  { key: 'orders', label: 'Orders', to: '/dashboard/orders', icon: 'orders' },
]

export const getAccountMenuItems = (isAdministrator) => [
  ...(isAdministrator
    ? adminItems
    : [{ key: 'myOrders', label: 'My Orders', to: '/dashboard/myorders', icon: 'orders' }]),
  { key: 'address', label: 'Save Address', to: '/dashboard/address', icon: 'address' },
  ...(isAdministrator
    ? [{ key: 'dataImport', label: 'Data Import', to: '/dashboard/dataImport', icon: 'import' }]
    : []),
]
