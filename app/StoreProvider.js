'use client'
import { useRef, useEffect } from 'react'
import { Provider, useDispatch, useSelector } from 'react-redux'
import { makeStore } from '../lib/store'
import { setProduct } from '@/lib/features/product/productSlice'
import { setCart } from '@/lib/features/cart/cartSlice'

function StoreInitializer({ children }) {
  const dispatch = useDispatch()
  const cartItems = useSelector(state => state.cart.cartItems)
  const isMounted = useRef(false)

  // Load products & cart from DB on mount
  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products')
        const data = await res.json()
        if (data.success) {
          dispatch(setProduct(data.products))
        }
      } catch (error) {
        console.error("Failed to load products:", error)
      }
    }

    async function loadCart() {
      try {
        const res = await fetch('/api/cart')
        const data = await res.json()
        if (data.success && data.cart) {
          const total = Object.values(data.cart).reduce((a, b) => Number(a) + Number(b), 0)
          dispatch(setCart({ cartItems: data.cart, total }))
        }
      } catch (error) {
        console.error("Failed to load cart:", error)
      }
    }

    fetchProducts()
    loadCart()
  }, [dispatch])

  // Sync cart to DB when cartItems change
  useEffect(() => {
    if (!isMounted.current) {
      isMounted.current = true
      return
    }
    async function saveCart() {
      try {
        await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cart: cartItems })
        })
      } catch (error) {
        console.error("Failed to sync cart:", error)
      }
    }
    saveCart()
  }, [cartItems])

  return children
}

export default function StoreProvider({ children }) {
  const storeRef = useRef(undefined)
  if (!storeRef.current) {
    storeRef.current = makeStore()
  }

  return (
    <Provider store={storeRef.current}>
      <StoreInitializer>
        {children}
      </StoreInitializer>
    </Provider>
  )
}