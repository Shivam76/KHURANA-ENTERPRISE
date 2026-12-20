
import { getApiUrl } from '../config/api'

const BASE_URL = '/customers'

const handleResponse = async (response) => {
  const contentType = response.headers.get('content-type') || ''
  let data = null

  if (contentType.includes('application/json')) {
    data = await response.json().catch(() => null)
  } else {
    data = await response.text().catch(() => null)
  }

  if (!response.ok) {
    const message =
      data?.message ||
      data?.error ||
      (typeof data === 'string' && data.trim()) ||
      `HTTP error! Status: ${response.status}`

    throw new Error(message)
  }

  return data
}

export const getAllCustomers = async () => {
  const response = await fetch(getApiUrl(BASE_URL))
  return handleResponse(response)
}

export const searchCustomersByShopName = async (shopName) => {
  const response = await fetch(
    getApiUrl(`${BASE_URL}/search?shopName=${encodeURIComponent(shopName)}`)
  )
  return handleResponse(response)
}

export const getCustomerById = async (id) => {
  const response = await fetch(getApiUrl(`${BASE_URL}/${id}`))
  return handleResponse(response)
}

export const addCustomer = async (customerData) => {
  const response = await fetch(getApiUrl(`${BASE_URL}/add`), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      shopName: customerData.shopName,
      customerName: customerData.customerName,
      mobileNumber: customerData.mobileNumber,
      address: customerData.address,
      gstNumber: customerData.gstNumber
    })
  })

  return handleResponse(response)
}

export const updateCustomer = async (id, customerData) => {
  const response = await fetch(getApiUrl(`${BASE_URL}/${id}`), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      shopName: customerData.shopName,
      customerName: customerData.customerName,
      mobileNumber: customerData.mobileNumber,
      address: customerData.address,
      gstNumber: customerData.gstNumber
    })
  })

  return handleResponse(response)
}
