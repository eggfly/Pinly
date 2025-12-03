import { useState, useEffect } from 'react'
import { MCUType } from '@/types'
import { getMCUPins } from '@/utils/conflictChecker'

export const usePinData = (mcu: MCUType) => {
  const [pins, setPins] = useState(getMCUPins(mcu))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setLoading(true)
    // 模拟异步加载
    setTimeout(() => {
      setPins(getMCUPins(mcu))
      setLoading(false)
    }, 100)
  }, [mcu])

  return { pins, loading }
}
